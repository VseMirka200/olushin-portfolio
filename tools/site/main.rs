mod markdown;

use std::collections::{BTreeMap, HashSet};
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

const SITE_URL: &str = "https://vsemirka200.github.io/olushin-portfolio/";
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

fn copy_assets(docs: &Path, output: &Path, pages: &HashSet<&Path>) -> Result<()> {
    fs::create_dir_all(output)?;
    for entry in fs::read_dir(docs)? {
        let entry = entry?;
        let asset = entry.path();
        let target = output.join(entry.file_name());
        if entry.file_type()?.is_dir() {
            copy_assets(&asset, &target, pages)?;
        } else if asset.is_file() {
            if asset.extension().is_some_and(|extension| extension == "md") {
                if !pages.contains(asset.as_path()) {
                    bail!("Страница отсутствует в навигации: {}", asset.display());
                }
            } else {
                fs::copy(&asset, target)
                    .with_context(|| format!("Не удалось скопировать {}", asset.display()))?;
            }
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
) -> Result<()> {
    let not_found = source.is_empty();
    let path = if not_found {
        String::new()
    } else {
        route(source)
    };
    let prefix = if not_found {
        SITE_URL.into()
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
        canonical => (!not_found).then(|| format!("{SITE_URL}{path}")),
        repository => REPOSITORY,
        title,
        home => source == "index.md",
        prefix,
        navigation,
        headings,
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

fn build(docs: &Path, output: &Path) -> Result<()> {
    let mut pages = BTreeMap::new();
    for &(source, title) in NAVIGATION.iter().flat_map(|(_, entries)| entries.iter()) {
        let file = docs.join(source);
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

    let sources: Vec<_> = pages.keys().map(|source| docs.join(source)).collect();
    copy_assets(
        docs,
        output,
        &sources.iter().map(PathBuf::as_path).collect(),
    )?;
    let mut environment = Environment::new();
    environment.add_template("page.html", include_str!("page.html"))?;
    let mut sitemap = String::from("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n");
    let mut search = Vec::new();
    for (source, (title, page)) in &pages {
        write_page(&environment, output, source, title, page)?;
        let location = route(source);
        let title = page
            .headings
            .first()
            .map_or(*title, |heading| heading.title.as_str());
        writeln!(
            sitemap,
            "  <url><loc>{SITE_URL}{}</loc></url>",
            escape(&location)
        )
        .unwrap();
        let mut main_text = page.text.clone();
        for heading in &page.headings {
            if heading.level == HeadingLevel::H1 {
                main_text.push_str(&heading.text);
            } else {
                search.push(SearchEntry {
                    location: format!("{location}#{}", heading.id),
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
            location,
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
    fs::write(output.join("search/search_index.json"), &index)?;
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

fn main() -> Result<()> {
    let tools = Path::new(env!("CARGO_MANIFEST_DIR"));
    let root = tools.parent().context("Не найден корень репозитория")?;
    let target = tools.join("target");
    fs::create_dir_all(&target)?;
    let stamp = SystemTime::now().duration_since(UNIX_EPOCH)?.as_nanos();
    let package = target.join(format!("site-{}-{stamp}", std::process::id()));
    fs::create_dir(&package)?;
    let staged = package.join("new");
    let backup = package.join("previous");
    if let Err(error) = build(&root.join("portfolio"), &staged) {
        let _ = fs::remove_dir_all(&package);
        return Err(error);
    }
    let site = root.join("site");
    publish(&staged, &site, &backup)?;
    fs::remove_dir_all(package)?;
    println!("Сайт собран в {}", site.display());
    Ok(())
}
