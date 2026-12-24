mod markdown;

use std::collections::{BTreeMap, HashSet};
use std::ffi::OsStr;
use std::fmt::Write as _;
use std::fs;
use std::io::{ErrorKind, Write as _};
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

use anyhow::{bail, Context, Result};
use flate2::{write::GzEncoder, Compression};
use minijinja::{context, Environment};
use pulldown_cmark::HeadingLevel;
use serde::Serialize;

use markdown::{escape, route, Page};

const DEFAULT_SITE_URL: &str = "https://vsemirka200.github.io/olushin-portfolio/";
const SITE_NAME: &str = "Портфолио · Олюшин Владислав Викторович";
const REPOSITORY: &str = "https://github.com/VseMirka200/olushin-portfolio";
const DESCRIPTION: &str = "Персональное педагогическое портфолио Олюшина Владислава Викторовича";

const NAVIGATION: &[(&str, &[(&str, &str)])] = &[
    ("Главная", &[("index.md", "Главная")]),
    ("Образование", &[("education.md", "Образование")]),
    ("Опыт работы", &[("work-experience.md", "Опыт работы")]),
    (
        "Достижения",
        &[
            ("achievements/teacher.md", "Преподавателя"),
            ("achievements/students.md", "Студентов"),
        ],
    ),
    (
        "Работы студентов",
        &[("student-works.md", "Работы студентов")],
    ),
    (
        "Материалы",
        &[
            ("materials/teacher.md", "Преподавателя"),
            ("materials/students.md", "Студентов"),
        ],
    ),
];

#[derive(Serialize)]
struct NavigationItem<'a> {
    title: &'a str,
    href: String,
    active: bool,
    children: Vec<NavigationItem<'a>>,
}

#[derive(Serialize)]
struct SearchEntry<'a> {
    location: String,
    page: &'a str,
    title: &'a str,
    text: String,
}

pub fn site_url(value: Option<&OsStr>) -> Result<String> {
    let Some(value) = value.filter(|value| !value.is_empty()) else {
        return Ok(DEFAULT_SITE_URL.into());
    };
    let address = value.to_str().context("Адрес сайта должен быть в UTF-8")?;
    let (scheme, rest) = address
        .split_once("://")
        .context("Укажите полный адрес сайта с http:// или https://")?;
    let authority = rest.split('/').next().unwrap_or_default();
    if !matches!(scheme, "http" | "https")
        || authority.is_empty()
        || authority.contains('@')
        || address.contains(['\\', '?', '#', '"', '<', '>'])
        || address.chars().any(|c| c.is_whitespace() || c.is_control())
    {
        bail!(
            "Укажите адрес сайта с http:// или https:// без имени пользователя, параметров и якоря"
        );
    }
    Ok(format!("{}/", address.trim_end_matches('/')))
}

fn navigation(active: &str, prefix: &str) -> Vec<NavigationItem<'static>> {
    NAVIGATION
        .iter()
        .map(|&(title, items)| {
            let children: Vec<_> = items
                .iter()
                .map(|&(source, title)| NavigationItem {
                    title,
                    href: format!("{prefix}{}index.html", route(source)),
                    active: source == active,
                    children: Vec::new(),
                })
                .collect();
            NavigationItem {
                title,
                href: children[0].href.clone(),
                active: children.iter().any(|child| child.active),
                children: if children.len() > 1 {
                    children
                } else {
                    Vec::new()
                },
            }
        })
        .collect()
}

fn validate_navigation(directory: &Path, pages: &HashSet<PathBuf>) -> Result<()> {
    for entry in fs::read_dir(directory)
        .with_context(|| format!("Не удалось прочитать {}", directory.display()))?
    {
        let entry = entry?;
        let path = entry.path();
        if entry.file_type()?.is_dir() {
            validate_navigation(&path, pages)?;
        } else if path.is_file()
            && path.extension().is_some_and(|extension| extension == "md")
            && !pages.contains(&path)
        {
            bail!("Страница отсутствует в навигации: {}", path.display());
        }
    }
    Ok(())
}

fn copy_assets(docs: &Path, output: &Path) -> Result<()> {
    fs::create_dir_all(output)?;
    for entry in fs::read_dir(docs)? {
        let entry = entry?;
        let asset = entry.path();
        let target = output.join(entry.file_name());
        if entry.file_type()?.is_dir() {
            copy_assets(&asset, &target)?;
        } else if asset.is_file() {
            fs::copy(&asset, target)
                .with_context(|| format!("Не удалось скопировать {}", asset.display()))?;
        }
    }
    Ok(())
}

fn write_page(
    environment: &Environment<'_>,
    output: &Path,
    source: &str,
    title: &str,
    page: &Page,
    site_url: &str,
) -> Result<()> {
    let not_found = source.is_empty();
    let path = if not_found {
        String::new()
    } else {
        route(source)
    };
    let prefix = if not_found {
        site_url.into()
    } else {
        "../".repeat(path.matches('/').count())
    };
    let navigation = navigation(source, &prefix);
    let headings: Vec<_> = page
        .headings
        .iter()
        .filter(|heading| heading.level != HeadingLevel::H1)
        .map(|heading| context! { id => &heading.id, title => &heading.title })
        .collect();
    let html = environment.get_template("page.html")?.render(context! {
        site_name => SITE_NAME,
        description => DESCRIPTION,
        canonical => (!not_found).then(|| format!("{site_url}{path}")),
        repository => REPOSITORY,
        title,
        home => source == "index.md",
        prefix,
        navigation,
        headings,
        gallery => page.html.contains("portfolio-gallery"),
        body => &page.html,
    })?;
    let file = if not_found {
        output.join("404.html")
    } else {
        output.join(path).join("index.html")
    };
    fs::create_dir_all(file.parent().unwrap())?;
    fs::write(&file, html).with_context(|| format!("Не удалось записать {}", file.display()))
}

fn build(docs: &Path, output: &Path, site_url: &str) -> Result<()> {
    let pages_dir = docs.join("pages");
    let mut pages = BTreeMap::new();
    for &(source, title) in NAVIGATION.iter().flat_map(|(_, entries)| entries.iter()) {
        let file = pages_dir.join(source);
        let markdown = fs::read_to_string(&file)
            .with_context(|| format!("Не удалось прочитать {}", file.display()))?;
        let page = markdown::render(&markdown, source, docs)
            .with_context(|| format!("Ошибка разметки {source}"))?;
        pages.insert(source, (title, page));
    }
    for (source, (_, page)) in &pages {
        for (target, anchor) in &page.anchors {
            if !pages
                .get(target.as_str())
                .is_some_and(|(_, page)| page.headings.iter().any(|heading| heading.id == *anchor))
            {
                bail!("В {source} указана ссылка на отсутствующий раздел {target}#{anchor}");
            }
        }
    }

    validate_navigation(
        &pages_dir,
        &pages.keys().map(|source| pages_dir.join(source)).collect(),
    )?;
    for directory in ["assets", "content"] {
        copy_assets(&docs.join(directory), &output.join(directory))?;
    }
    let mut environment = Environment::new();
    environment.add_template("page.html", include_str!("../../templates/page.html"))?;
    let mut sitemap = String::from("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n");
    let sitemap_base = escape(site_url);
    let mut search = Vec::new();
    for (source, (title, page)) in &pages {
        write_page(&environment, output, source, title, page, site_url)?;
        let location = route(source);
        let title = page
            .headings
            .first()
            .map_or(*title, |heading| heading.title.as_str());
        writeln!(
            sitemap,
            "  <url><loc>{sitemap_base}{}</loc></url>",
            escape(&location)
        )
        .unwrap();
        let mut main_text = page.text.clone();
        for heading in &page.headings {
            if heading.level == HeadingLevel::H1 {
                main_text.push_str(&heading.text);
            } else {
                search.push(SearchEntry {
                    location: format!("{location}index.html#{}", heading.id),
                    page: title,
                    title: &heading.title,
                    text: heading
                        .text
                        .split_whitespace()
                        .collect::<Vec<_>>()
                        .join(" "),
                });
            }
        }
        search.push(SearchEntry {
            location: format!("{location}index.html"),
            page: title,
            title,
            text: main_text.split_whitespace().collect::<Vec<_>>().join(" "),
        });
    }
    sitemap.push_str("</urlset>\n");
    fs::write(output.join("sitemap.xml"), &sitemap)?;
    let mut gzip = GzEncoder::new(
        fs::File::create(output.join("sitemap.xml.gz"))?,
        Compression::default(),
    );
    gzip.write_all(sitemap.as_bytes())?;
    gzip.finish()?;
    fs::create_dir_all(output.join("search"))?;
    let index = serde_json::to_string(&search)?;
    fs::write(
        output.join("search/search_index.js"),
        format!("window.portfolioSearchIndex = {index};\n"),
    )?;
    write_page(
        &environment,
        output,
        "",
        "Страница не найдена",
        &Page {
            html: "<h1>Страница не найдена</h1><p>Выберите нужный раздел в меню.</p>".into(),
            ..Page::default()
        },
        site_url,
    )?;
    Ok(())
}

fn publish(staged: &Path, site: &Path, backup: &Path) -> Result<()> {
    let had_site = match fs::rename(site, backup) {
        Ok(()) => true,
        Err(error) if error.kind() == ErrorKind::NotFound => false,
        Err(error) => return Err(error).context("Не удалось переместить предыдущую сборку сайта"),
    };
    if let Err(error) = fs::rename(staged, site) {
        if had_site {
            fs::rename(backup, site).with_context(|| {
                format!(
                    "Не удалось восстановить предыдущую сборку из {}",
                    backup.display()
                )
            })?;
        }
        return Err(error).context("Не удалось опубликовать новую сборку сайта");
    }
    Ok(())
}

pub fn build_and_publish(root: &Path, site_url: &str) -> Result<()> {
    let target = root.join("tools/target");
    fs::create_dir_all(&target)?;
    let stamp = SystemTime::now().duration_since(UNIX_EPOCH)?.as_nanos();
    let package = target.join(format!("site-{}-{stamp}", std::process::id()));
    fs::create_dir(&package)?;
    let staged = package.join("new");
    let backup = package.join("previous");
    let portfolio = root.join("portfolio");
    // Предыдущая сборка остаётся на месте, пока новая не пройдёт проверку файлов.
    let prepared = build(&portfolio, &staged, site_url).and_then(|()| {
        crate::verify::verify_directory(&portfolio.join("content"), &staged.join("content"))
    });
    if let Err(error) = prepared {
        let _ = fs::remove_dir_all(&package);
        return Err(error);
    }
    let site = root.join("site");
    publish(&staged, &site, &backup)?;
    fs::remove_dir_all(package)?;
    println!("Сайт собран в {}", site.display());
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_a_deployment_subdirectory_and_rejects_non_site_urls() {
        assert_eq!(site_url(None).unwrap(), DEFAULT_SITE_URL);
        assert_eq!(site_url(Some(OsStr::new(""))).unwrap(), DEFAULT_SITE_URL);
        assert_eq!(
            site_url(Some(OsStr::new("https://example.org/portfolio/demo"))).unwrap(),
            "https://example.org/portfolio/demo/"
        );
        for value in [
            "file:///portfolio",
            "https:///portfolio",
            "https://example.org/?test",
            "https://user@example.org/",
        ] {
            assert!(
                site_url(Some(OsStr::new(value))).is_err(),
                "Недопустимый адрес сайта: {value}"
            );
        }
    }
}
