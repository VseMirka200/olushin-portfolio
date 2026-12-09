"""Обновляет Markdown-галереи наград по файлам и поисковым метаданным."""

import json
import re
from datetime import date
from pathlib import Path
from typing import NamedTuple
from urllib.parse import quote

PORTFOLIO = Path(__file__).resolve().parents[2] / "portfolio"
METADATA_PATH = Path(__file__).with_name("metadata.json")

GROUPS = (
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
)
CATEGORIES = (
    ("diplomas", "Дипломы", "Диплом"),
    ("certificates", "Сертификаты", "Сертификат"),
    ("gratitude", "Благодарности", "Благодарность"),
)
EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".pdf"}
Metadata = dict[str, dict[str, str]]


class AwardDate(NamedTuple):
    label: str
    year: str = ""
    iso: str = ""
    academic_year: str = ""


def parse_date(stem: str) -> AwardDate:
    """Извлекает дату из имени файла и определяет учебный год с сентября."""
    dated = re.fullmatch(r"[0-9]+_([0-9]{4})-([0-9]{2})-([0-9]{2})", stem)
    legacy = re.fullmatch(r"([0-9]{2})_([0-9]{2})_([0-9]{4})", stem) if not dated else None
    if dated or legacy:
        year, month, day = dated.groups() if dated else reversed(legacy.groups())
        try:
            issued = date.fromisoformat(f"{year}-{month}-{day}")
        except ValueError:
            return AwardDate("Дата не указана")
        start = issued.year if issued.month >= 9 else issued.year - 1
        return AwardDate(f"{day}.{month}.{year}", year, issued.isoformat(), f"{start}–{start + 1}")

    undated = re.fullmatch(r"[0-9]+_([0-9]{4})-undated", stem)
    if undated:
        year = undated[1]
        return AwardDate(f"{year} год · без точной даты", year)
    return AwardDate("Дата не указана")


def render_card(
    item: Path, issued: AwardDate, singular: str, info: dict[str, str]
) -> str:
    relative = item.relative_to(PORTFOLIO)
    href = f"../{quote(relative.as_posix())}"
    name = f"{singular} · {issued.label}"
    # Кодирование сохраняет кавычки и другие символы метаданных внутри attr_list.
    attributes = {
        "name": item.stem,
        "year": issued.year,
        "date": issued.iso,
        "academic": issued.academic_year,
        "person": info.get("person", ""),
        "event": info.get("event", ""),
    }
    attr_list = " ".join(
        f'data-{key}="{quote(value, safe="")}"' for key, value in attributes.items() if value
    )
    if item.suffix.lower() == ".pdf":
        return f"-   [Открыть PDF — {name}]({href}){{ {attr_list} }}\n\n"
    return (
        f"-   [![{name}]({href})]({href}){{ {attr_list} }}\n\n"
        f"    **{singular}**\n\n"
        f"    {issued.label}\n\n"
    )


def render_page(group: str, title: str, description: str, metadata: Metadata) -> str:
    facts = []
    sections = []
    for category, label, singular in CATEGORIES:
        folder = PORTFOLIO / "content" / "achievements" / group / category
        awards = [
            (item, parse_date(item.stem))
            for item in folder.glob("*")
            if item.is_file() and item.suffix.lower() in EXTENSIONS
        ]
        if not awards:
            continue
        awards.sort(
            key=lambda award: (award[1].iso or award[1].year, award[0].name),
            reverse=True,
        )
        facts.append(f"-   **{len(awards)}**\n\n    {label}\n\n")
        sections.append(
            f'\n## {label}\n\n<div class="grid cards portfolio-gallery" markdown="1" '
            f'data-category="{category}" data-label="{label}" data-audience="{group}">\n\n'
        )
        for item, issued in awards:
            key = f"{group}/{category}/{item.stem}"
            sections.append(render_card(item, issued, singular, metadata.get(key, {})))
        sections.append("</div>\n")

    notice = (
        "**Примечание:** все дипломы, сертификаты и другие документы, представленные в данном разделе, опубликованы с согласия лиц, указанных в них. Материалы размещены в информационных целях для демонстрации достижений студентов. По вопросам размещения или удаления документов можно обратиться через обратную связь.\n\n"
        if group == "students"
        else ""
    )

    intro = (
        "<!-- Страница создаётся скриптом tools/achievements/generate.py. -->\n\n"
        f'# {title}\n\n<div class="portfolio-lead" markdown="1">\n\n'
        f"{description} Нажмите на документ, чтобы открыть оригинал.\n\n"
        f"{notice}"
        "</div>\n"
    )
    if not sections:
        return intro
    return (
        f'{intro}\n<div class="portfolio-facts" markdown="1">\n\n'
        + "".join(facts)
        + "</div>\n"
        + "".join(sections)
    )


def generate() -> None:
    metadata: Metadata = json.loads(METADATA_PATH.read_text(encoding="utf-8"))
    target_dir = PORTFOLIO / "achievements"
    target_dir.mkdir(parents=True, exist_ok=True)
    for group, title, description in GROUPS:
        target = target_dir / f"{group}.md"
        source = render_page(group, title, description, metadata)
        if not target.is_file() or target.read_text(encoding="utf-8") != source:
            target.write_text(source, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    generate()
