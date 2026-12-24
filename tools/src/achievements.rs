use std::collections::HashMap;
use std::fmt::Write as _;
use std::fs;
use std::io::ErrorKind;
use std::path::Path;

use anyhow::{Context, Result};
use chrono::{Datelike, NaiveDate};
use percent_encoding::{utf8_percent_encode, AsciiSet, NON_ALPHANUMERIC};

const GROUPS: [(&str, &str, &str); 2] = [
    (
        "teacher",
        "Достижения преподавателя",
        "Профессиональные награды, дипломы, сертификаты и благодарности.",
    ),
    (
        "students",
        "Достижения студентов",
        "Результаты участия студентов в конкурсах, олимпиадах и проектах.",
    ),
];
const CATEGORIES: [(&str, &str, &str); 3] = [
    ("diplomas", "Дипломы", "Диплом"),
    ("certificates", "Сертификаты", "Сертификат"),
    ("gratitude", "Благодарности", "Благодарность"),
];
const ATTRIBUTE_ENCODING: &AsciiSet = &NON_ALPHANUMERIC
    .remove(b'-')
    .remove(b'.')
    .remove(b'_')
    .remove(b'~');
const PATH_ENCODING: &AsciiSet = &ATTRIBUTE_ENCODING.remove(b'/');

type Metadata = HashMap<String, HashMap<String, String>>;

struct AwardDate<'a> {
    label: String,
    year: &'a str,
    iso: String,
    academic_year: String,
}

impl AwardDate<'_> {
    fn sort_key(&self) -> &str {
        if self.iso.is_empty() {
            self.year
        } else {
            &self.iso
        }
    }
}

fn is_digits(value: &str) -> bool {
    !value.is_empty() && value.bytes().all(|byte| byte.is_ascii_digit())
}

fn parse_date(stem: &str) -> AwardDate<'_> {
    let unknown = AwardDate {
        label: "Дата не указана".to_owned(),
        year: "",
        iso: String::new(),
        academic_year: String::new(),
    };
    let Some((prefix, rest)) = stem.split_once('_') else {
        return unknown;
    };
    let (year, month, day) = if let Some((year, suffix)) = rest.split_once('-') {
        if !is_digits(prefix) {
            return unknown;
        }
        if suffix == "undated" && year.len() == 4 && is_digits(year) {
            return AwardDate {
                label: format!("{year} год · без точной даты"),
                year,
                ..unknown
            };
        }
        let Some((month, day)) = suffix.split_once('-') else {
            return unknown;
        };
        (year, month, day)
    } else {
        let Some((month, year)) = rest.split_once('_') else {
            return unknown;
        };
        (year, month, prefix)
    };
    if year.len() != 4
        || month.len() != 2
        || day.len() != 2
        || ![year, month, day].into_iter().all(is_digits)
        || year == "0000"
    {
        return unknown;
    }

    let iso = format!("{year}-{month}-{day}");
    let Ok(issued) = NaiveDate::parse_from_str(&iso, "%Y-%m-%d") else {
        return unknown;
    };
    let start = issued.year() - i32::from(issued.month() < 9);
    AwardDate {
        label: format!("{day}.{month}.{year}"),
        year,
        iso,
        academic_year: format!("{start}–{}", start + 1),
    }
}

struct Award<'a> {
    filename: &'a str,
    stem: &'a str,
    issued: AwardDate<'a>,
    is_pdf: bool,
}

impl<'a> Award<'a> {
    fn from_filename(filename: &'a str) -> Option<Self> {
        let (stem, extension) = filename.rsplit_once('.')?;
        if stem.is_empty() || stem.bytes().all(|byte| byte == b'.') {
            return None;
        }
        let extension = extension.to_ascii_lowercase();
        if !matches!(
            extension.as_str(),
            "jpg" | "jpeg" | "png" | "webp" | "gif" | "avif" | "pdf"
        ) {
            return None;
        }
        Some(Self {
            filename,
            stem,
            issued: parse_date(stem),
            is_pdf: extension == "pdf",
        })
    }
}

fn read_filenames(folder: &Path) -> Result<Vec<String>> {
    let entries = match fs::read_dir(folder) {
        Ok(entries) => entries,
        Err(error) if matches!(error.kind(), ErrorKind::NotFound | ErrorKind::NotADirectory) => {
            return Ok(Vec::new());
        }
        Err(error) => {
            return Err(error).with_context(|| format!("Не удалось прочитать {}", folder.display()))
        }
    };
    let mut files = Vec::new();
    for entry in entries {
        let entry =
            entry.with_context(|| format!("Не удалось прочитать запись в {}", folder.display()))?;
        if entry.path().is_file() {
            files.push(entry.file_name().into_string().map_err(|_| {
                anyhow::anyhow!("Имя файла не в UTF-8: {}", entry.path().display())
            })?);
        }
    }
    Ok(files)
}

fn render_card(
    output: &mut String,
    award: &Award<'_>,
    category_path: &str,
    singular: &str,
    metadata: &Metadata,
    preview: Option<&str>,
) {
    let info = metadata.get(&format!("{category_path}/{}", award.stem));
    let property = |key| {
        info.and_then(|entry| entry.get(key))
            .map_or("", String::as_str)
    };
    let relative = format!("content/achievements/{category_path}/{}", award.filename);
    let href = format!("../../{}", utf8_percent_encode(&relative, PATH_ENCODING));
    let label = &award.issued.label;
    // Значения кодируются перед вставкой, чтобы кавычки и пробелы не ломали атрибуты Markdown.
    let attributes = [
        ("name", award.stem),
        ("year", award.issued.year),
        ("date", &award.issued.iso),
        ("academic", &award.issued.academic_year),
        ("person", property("person")),
        ("event", property("event")),
    ];

    if let Some(preview) = preview.or((!award.is_pdf).then_some(href.as_str())) {
        write!(
            output,
            "-   [![{singular} · {label}]({preview})]({href})\n\n    "
        )
        .unwrap();
    } else {
        output.push_str("-   ");
    }
    write!(
        output,
        "**{singular}**\n\n    {label}\n\n    [Открыть документ]({href}){{ .md-button"
    )
    .unwrap();
    for (key, value) in attributes
        .into_iter()
        .filter(|(_, value)| !value.is_empty())
    {
        let encoded = utf8_percent_encode(value, ATTRIBUTE_ENCODING);
        write!(output, " data-{key}=\"{encoded}\"").unwrap();
    }
    output.push_str(" }\n\n");
}

fn render_page(
    portfolio: &Path,
    group: &str,
    title: &str,
    description: &str,
    metadata: &Metadata,
) -> Result<String> {
    let mut page = format!(
        "<!-- Страница создаётся программой tools/src/achievements.rs. -->\n\n\
         # {title}\n\n<div class=\"portfolio-lead\" markdown=\"1\">\n\n\
         {description} Нажмите на документ, чтобы открыть оригинал.\n\n"
    );
    if group == "students" {
        page.push_str("**Примечание:** все дипломы, сертификаты и другие документы, представленные в данном разделе, опубликованы с согласия лиц, указанных в них. Материалы размещены в информационных целях для демонстрации достижений студентов. По вопросам размещения или удаления документов можно обратиться через обратную связь.\n\n");
    }
    page.push_str("</div>\n");

    let mut facts = String::new();
    let mut sections = String::new();
    let group_dir = portfolio.join("content/achievements").join(group);
    for (category, label, singular) in CATEGORIES {
        let category_dir = group_dir.join(category);
        let category_path = format!("{group}/{category}");
        let files = read_filenames(&category_dir)?;
        let mut awards: Vec<_> = files
            .iter()
            .filter_map(|file| Award::from_filename(file))
            .collect();
        if awards.is_empty() {
            continue;
        }
        awards.sort_unstable_by(|a, b| {
            (b.issued.sort_key(), b.filename).cmp(&(a.issued.sort_key(), a.filename))
        });
        write!(facts, "-   **{}**\n\n    {label}\n\n", awards.len()).unwrap();
        write!(sections, "\n## {label}\n\n<div class=\"grid cards portfolio-gallery\" markdown=\"1\" \
                         data-category=\"{category}\" data-label=\"{label}\" data-audience=\"{group}\">\n\n").unwrap();
        for award in &awards {
            let preview = award.is_pdf.then(|| format!("previews/{}.png", award.stem));
            let preview = preview
                .filter(|file| category_dir.join(file).is_file())
                .map(|file| {
                    let path = format!("content/achievements/{category_path}/{file}");
                    format!("../../{}", utf8_percent_encode(&path, PATH_ENCODING))
                });
            render_card(
                &mut sections,
                award,
                &category_path,
                singular,
                metadata,
                preview.as_deref(),
            );
        }
        sections.push_str("</div>\n");
    }
    if !sections.is_empty() {
        write!(
            page,
            "\n<div class=\"portfolio-facts\" markdown=\"1\">\n\n{facts}</div>\n{sections}"
        )
        .unwrap();
    }
    Ok(page)
}

pub fn generate(portfolio: &Path, metadata_path: &Path, check: bool) -> Result<()> {
    let metadata_file = fs::File::open(metadata_path)
        .with_context(|| format!("Не удалось открыть {}", metadata_path.display()))?;
    let metadata: Metadata = serde_json::from_reader(std::io::BufReader::new(metadata_file))
        .with_context(|| {
            format!(
                "Не удалось прочитать метаданные из {}",
                metadata_path.display()
            )
        })?;
    let target_dir = portfolio.join("pages/achievements");
    if !check {
        fs::create_dir_all(&target_dir)
            .with_context(|| format!("Не удалось создать {}", target_dir.display()))?;
    }
    for (group, title, description) in GROUPS {
        let page = render_page(portfolio, group, title, description, &metadata)?;
        let target = target_dir.join(format!("{group}.md"));
        match fs::read_to_string(&target) {
            Ok(existing) if existing.replace("\r\n", "\n").replace('\r', "\n") == page => continue,
            Ok(_) => (),
            Err(error) if error.kind() == ErrorKind::NotFound => (),
            Err(error) => {
                return Err(error)
                    .with_context(|| format!("Не удалось прочитать {}", target.display()))
            }
        }
        if check {
            anyhow::bail!(
                "Галерея {} требует обновления. Запустите команду galleries.",
                target.display()
            );
        }
        fs::write(&target, page)
            .with_context(|| format!("Не удалось записать {}", target.display()))?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn award_dates_keep_both_filename_formats_and_the_september_boundary() {
        let summer = parse_date("01_2026-08-31");
        assert_eq!(summer.iso, "2026-08-31", "Дата из нового формата имени");
        assert_eq!(
            summer.academic_year, "2025–2026",
            "Август завершает текущий учебный год"
        );

        let september = parse_date("01_09_2026");
        assert_eq!(
            september.iso, "2026-09-01",
            "Дата из прежнего формата имени"
        );
        assert_eq!(
            september.academic_year, "2026–2027",
            "В сентябре начинается новый учебный год"
        );
    }

    #[test]
    fn undated_and_invalid_awards_do_not_get_an_exact_date() {
        let undated = parse_date("01_2026-undated");
        assert_eq!(
            undated.sort_key(),
            "2026",
            "При отсутствии точной даты сортируем по году"
        );
        assert!(undated.iso.is_empty(), "Точная дата отсутствует");
        assert!(
            undated.academic_year.is_empty(),
            "Без месяца учебный год неизвестен"
        );

        assert_eq!(
            parse_date("01_2024-02-29").iso,
            "2024-02-29",
            "29 февраля допустимо в високосный год"
        );
        let invalid = parse_date("01_2026-02-29");
        assert_eq!(invalid.label, "Дата не указана");
        assert!(
            invalid.sort_key().is_empty(),
            "Неверная дата не влияет на сортировку"
        );
    }

    #[test]
    fn pdf_card_preserves_the_document_link_and_escapes_filter_values() {
        let award = Award::from_filename("01_2026-09-01.PDF")
            .expect("PDF с расширением в верхнем регистре поддерживается");
        let metadata = Metadata::from([(
            "students/diplomas/01_2026-09-01".into(),
            HashMap::from([("event".into(), "Этап \"А\"".into())]),
        )]);
        let mut card = String::new();
        render_card(
            &mut card,
            &award,
            "students/diplomas",
            "Диплом",
            &metadata,
            Some("../../content/achievements/students/diplomas/previews/01_2026-09-01.png"),
        );

        assert!(card.contains("[![Диплом · 01.09.2026](../../content/achievements/students/diplomas/previews/01_2026-09-01.png)](../../content/achievements/students/diplomas/01_2026-09-01.PDF)"));
        assert!(card.contains("[Открыть документ](../../content/achievements/students/diplomas/01_2026-09-01.PDF){ .md-button"), "Ссылка на PDF должна быть кнопкой и указывать на исходный документ");
        assert!(
            card.contains("data-date=\"2026-09-01\""),
            "Дата нужна для фильтрации карточки"
        );
        assert!(
            card.contains("data-event=\"%D0%AD%D1%82%D0%B0%D0%BF%20%22%D0%90%22\""),
            "Кириллица, пробел и кавычки должны быть закодированы"
        );
        assert!(
            !card.contains("data-person="),
            "Пустые атрибуты не добавляются"
        );
    }
}
