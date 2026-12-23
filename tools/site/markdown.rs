use std::collections::{HashMap, HashSet};
use std::fmt::Write as _;
use std::path::Path;

use anyhow::{bail, Context, Result};
use percent_encoding::{percent_decode_str, utf8_percent_encode, AsciiSet, NON_ALPHANUMERIC};
use pulldown_cmark::{html, Event, HeadingLevel, Options, Parser, Tag, TagEnd};

const URL_PATH: &AsciiSet = &NON_ALPHANUMERIC
    .remove(b'/')
    .remove(b'-')
    .remove(b'_')
    .remove(b'.')
    .remove(b'~');

pub struct Heading {
    pub id: String,
    pub title: String,
    pub level: HeadingLevel,
    pub text: String,
}

#[derive(Default)]
pub struct Page {
    pub html: String,
    pub text: String,
    pub headings: Vec<Heading>,
    pub anchors: Vec<(String, String)>,
}

pub fn escape(text: &str) -> String {
    text.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
}

pub fn route(source: &str) -> String {
    if source == "index.md" {
        String::new()
    } else if let Some(parent) = source.strip_suffix("/index.md") {
        format!("{parent}/")
    } else {
        format!("{}/", source.trim_end_matches(".md"))
    }
}

fn resolve_url(url: &str, source: &str, docs: &Path, page: &mut Page) -> Result<String> {
    if url.starts_with("//")
        || url.starts_with('/')
        || url
            .split(['/', '#', '?'])
            .next()
            .unwrap_or_default()
            .contains(':')
    {
        return Ok(url.to_owned());
    }
    let (path, suffix) = url.split_at(url.find(['?', '#']).unwrap_or(url.len()));
    let decoded = percent_decode_str(path).decode_utf8()?;
    let mut parts: Vec<_> = source.split('/').collect();
    if !path.is_empty() {
        parts.pop();
        for part in decoded.split('/') {
            match part {
                "" | "." => (),
                ".." if parts.pop().is_some() => (),
                ".." => bail!("Ссылка выходит за пределы портфолио: {url}"),
                _ => parts.push(part),
            }
        }
    }
    let target = parts.join("/");
    if !docs.join(&target).is_file() {
        bail!("Файл по ссылке отсутствует: {url}");
    }
    let is_page = target.ends_with(".md");
    if is_page {
        if let Some((_, anchor)) = suffix.split_once('#') {
            if !anchor.is_empty() {
                page.anchors.push((
                    target.clone(),
                    percent_decode_str(anchor).decode_utf8()?.into_owned(),
                ));
            }
        }
    }
    if path.is_empty() {
        return Ok(suffix.to_owned());
    }
    let prefix = "../".repeat(route(source).matches('/').count());
    let published = if is_page {
        format!("{}index.html", route(&target))
    } else {
        target
    };
    Ok(format!(
        "{prefix}{}{suffix}",
        utf8_percent_encode(&published, URL_PATH)
    ))
}

fn link_attributes(block: &str) -> Result<String> {
    let mut attributes = String::new();
    let mut classes = Vec::new();
    for token in block.split_whitespace() {
        if let Some(class) = token.strip_prefix('.') {
            classes.push(class);
        } else {
            let (name, value) = token.split_once('=').context("Ожидался атрибут ссылки")?;
            if !name.starts_with("data-")
                || !name.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-')
            {
                bail!("Недопустимый атрибут ссылки: {name}");
            }
            let value = value
                .strip_prefix('"')
                .and_then(|value| value.strip_suffix('"'))
                .context("Ожидалось значение атрибута в кавычках")?;
            write!(attributes, " {name}=\"{}\"", escape(value)).unwrap();
        }
    }
    if !classes.is_empty() {
        write!(attributes, " class=\"{}\"", escape(&classes.join(" "))).unwrap();
    }
    Ok(attributes)
}

fn extract_attributes(
    markdown: &str,
    options: Options,
) -> Result<(String, HashMap<usize, String>)> {
    let mut source = String::new();
    let mut attributes = HashMap::new();
    let mut copied = 0;
    for (event, range) in Parser::new_ext(markdown, options).into_offset_iter() {
        if !matches!(event, Event::Start(Tag::Link { .. })) {
            continue;
        }
        let Some(block) = markdown[range.end..].strip_prefix("{ ") else {
            continue;
        };
        let (block, _) = block
            .split_once(" }")
            .context("Незакрытый блок атрибутов ссылки")?;
        let start = source.len() + range.start - copied;
        source.push_str(&markdown[copied..range.end]);
        copied = range.end + block.len() + 4;
        attributes.insert(start, link_attributes(block)?);
    }
    source.push_str(&markdown[copied..]);
    Ok((source, attributes))
}

fn heading_id(title: &str, ids: &mut HashSet<String>) -> String {
    let slug: String = title
        .to_lowercase()
        .chars()
        .filter(|c| c.is_alphanumeric() || c.is_whitespace() || matches!(c, '_' | '-'))
        .collect::<String>()
        .split(|c: char| c.is_whitespace() || c == '-')
        .filter(|part| !part.is_empty())
        .collect::<Vec<_>>()
        .join("-");
    let mut id = slug.clone();
    let mut suffix = 1;
    while id.is_empty() || !ids.insert(id.clone()) {
        id = format!("{slug}_{suffix}");
        suffix += 1;
    }
    id
}

fn render_section(
    markdown: &str,
    source: &str,
    docs: &Path,
    page: &mut Page,
    ids: &mut HashSet<String>,
) -> Result<()> {
    let options = Options::ENABLE_TABLES;
    let (markdown, attributes) = extract_attributes(markdown, options)?;
    let events: Vec<_> = Parser::new_ext(&markdown, options)
        .into_offset_iter()
        .collect();
    let mut rendered = Vec::with_capacity(events.len());
    let mut heading = false;
    let mut annotated_link = false;
    for (index, (event, range)) in events.iter().enumerate() {
        let event = match event.clone() {
            Event::Start(Tag::Heading { level, .. }) => {
                let title: String = events[index + 1..]
                    .iter()
                    .take_while(|(event, _)| !matches!(event, Event::End(TagEnd::Heading(_))))
                    .filter_map(|(event, _)| match event {
                        Event::Text(text) | Event::Code(text) => Some(text.as_ref()),
                        Event::SoftBreak | Event::HardBreak => Some(" "),
                        _ => None,
                    })
                    .collect();
                let id = heading_id(&title, ids);
                let opening = format!("<{level} id=\"{}\">", escape(&id));
                page.headings.push(Heading {
                    id,
                    title,
                    level,
                    text: String::new(),
                });
                heading = true;
                Event::Html(opening.into())
            }
            Event::End(TagEnd::Heading(level)) => {
                let id = escape(&page.headings.last().unwrap().id);
                heading = false;
                Event::Html(format!("<a class=\"headerlink\" href=\"#{id}\" aria-label=\"Ссылка на раздел\">¶</a></{level}>\n").into())
            }
            Event::Start(Tag::Link {
                link_type,
                dest_url,
                title,
                id,
            }) => {
                let href = resolve_url(&dest_url, source, docs, page)?;
                if let Some(attrs) = attributes.get(&range.start) {
                    annotated_link = true;
                    let title = if title.is_empty() {
                        String::new()
                    } else {
                        format!(" title=\"{}\"", escape(&title))
                    };
                    Event::InlineHtml(
                        format!("<a href=\"{}\"{title}{attrs}>", escape(&href)).into(),
                    )
                } else {
                    Event::Start(Tag::Link {
                        link_type,
                        dest_url: href.into(),
                        title,
                        id,
                    })
                }
            }
            Event::End(TagEnd::Link) if annotated_link => {
                annotated_link = false;
                Event::InlineHtml("</a>".into())
            }
            Event::Start(Tag::Image {
                link_type,
                dest_url,
                title,
                id,
            }) => {
                let href = resolve_url(&dest_url, source, docs, page)?;
                Event::Start(Tag::Image {
                    link_type,
                    dest_url: href.into(),
                    title,
                    id,
                })
            }
            other => {
                if !heading {
                    if let Event::Text(text) | Event::Code(text) = &other {
                        let text_index = page
                            .headings
                            .last_mut()
                            .map_or(&mut page.text, |heading| &mut heading.text);
                        text_index.push_str(text);
                        text_index.push(' ');
                    }
                }
                other
            }
        };
        rendered.push(event);
    }
    html::push_html(&mut page.html, rendered.into_iter());
    Ok(())
}

pub fn render(markdown: &str, source: &str, docs: &Path) -> Result<Page> {
    let markdown = markdown.replace("\r\n", "\n");
    let markdown = if let Some(front_matter) = markdown.strip_prefix("---\n") {
        front_matter
            .split_once("\n---\n")
            .context("Незакрытые метаданные страницы")?
            .1
    } else {
        &markdown
    };
    let mut page = Page::default();
    let mut ids = HashSet::new();
    let mut section = String::new();
    let mut code_block = None;
    for line in markdown.split_inclusive('\n') {
        let trimmed = line.trim_end();
        let fence = trimmed
            .trim_start()
            .chars()
            .next()
            .filter(|c| matches!(c, '`' | '~'));
        if let Some(marker) = fence {
            let count = trimmed
                .trim_start()
                .chars()
                .take_while(|&c| c == marker)
                .count();
            if let Some((open, length)) = code_block {
                if marker == open && count >= length && trimmed.trim_start().len() == count {
                    code_block = None;
                }
                section.push_str(line);
                continue;
            } else if count >= 3 {
                code_block = Some((marker, count));
                section.push_str(line);
                continue;
            }
        }
        // Блоки HTML служат контейнерами, а текст внутри разбирается как Markdown.
        let container = matches!(trimmed, "</div>" | "</section>")
            || trimmed.starts_with("<div ")
            || trimmed.starts_with("<section ");
        if code_block.is_none() && container {
            render_section(&section, source, docs, &mut page, &mut ids)?;
            section.clear();
            page.html.push_str(&line.replace(" markdown=\"1\"", ""));
        } else {
            section.push_str(line);
        }
    }
    render_section(&section, source, docs, &mut page, &mut ids)?;
    Ok(page)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn nested_gallery_preserves_attributes_and_link_targets() -> Result<()> {
        let docs = Path::new(env!("CARGO_MANIFEST_DIR")).join("../portfolio");
        let source = concat!(
            "<section markdown=\"1\">\n<div class=\"grid cards\" markdown=\"1\">\n\n",
            "-   [![Фото](../assets/img/portrait.jpg)](../assets/img/portrait.jpg){ data-name=\"portfolio_1\" }\n\n",
            "    [Главная](../index.md){ .md-button } [Материалы](students.md){ .md-button }\n\n",
            "</div>\n</section>\n",
        );
        let page = render(source, "materials/teacher.md", &docs)?;
        assert!(page
            .html
            .contains("<section>\n<div class=\"grid cards\">\n<ul>"));
        assert!(page
            .html
            .contains("<a href=\"../../assets/img/portrait.jpg\" data-name=\"portfolio_1\"><img"));
        assert!(page
            .html
            .contains("href=\"../../index.html\" class=\"md-button\">Главная"));
        assert!(page.html.contains(
            "href=\"../../materials/students/index.html\" class=\"md-button\">Материалы"
        ));
        assert!(!page.html.contains("markdown="));
        Ok(())
    }

    #[test]
    fn local_links_are_checked_and_unicode_anchors_are_stable() -> Result<()> {
        let docs = Path::new(env!("CARGO_MANIFEST_DIR")).join("../portfolio");
        let page = render(
            "## Раздел № 1\n\n[Ссылка](#раздел-1)\n\n## Раздел № 1",
            "index.md",
            &docs,
        )?;
        assert_eq!(page.headings[0].id, "раздел-1");
        assert_eq!(page.headings[1].id, "раздел-1_1");
        assert_eq!(page.anchors, [("index.md".into(), "раздел-1".into())]);
        assert!(render("[Ссылка](missing.md)", "index.md", &docs).is_err());
        Ok(())
    }
}
