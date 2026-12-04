"""Создаёт оформленные страницы наград из файлов портфолио."""
import re
from pathlib import Path
from urllib.parse import quote

DOCS = Path(__file__).resolve().parents[1] / "docs"
GROUPS = (
    ("teacher", "Достижения преподавателя",
     "Профессиональные награды, дипломы, сертификаты и благодарности."),
    ("students", "Достижения студентов",
     "Результаты участия студентов в конкурсах, олимпиадах и проектах."),
)
CATEGORIES = (
    ("diplomas", "Дипломы", "Диплом"),
    ("certificates", "Сертификаты", "Сертификат"),
    ("gratitude", "Благодарности", "Благодарность"),
)
EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".pdf"}


def date_details(stem):
    """Возвращает подпись и ключ сортировки, не придумывая неизвестную дату."""
    match = re.fullmatch(r"\d+_(\d{4})-(\d{2})-(\d{2})", stem)
    if match:
        year, month, day = match.groups()
        return f"{day}.{month}.{year}", year + month + day
    match = re.fullmatch(r"\d+_(\d{4})-undated", stem)
    if match:
        year = match[1]
        return f"{year} год · без точной даты", year + "0000"
    match = re.fullmatch(r"(\d{2})_(\d{2})_(\d{4})", stem)
    if match:
        day, month, year = match.groups()
        return f"{day}.{month}.{year}", year + month + day
    return "Дата не указана", "00000000"


def generate():
    for group, title, description in GROUPS:
        collections = []
        for category, label, singular in CATEGORIES:
            folder = DOCS / "content" / "achievements" / group / category
            items = sorted(
                (p for p in folder.glob("*") if p.is_file() and p.suffix.lower() in EXTENSIONS),
                key=lambda p: (date_details(p.stem)[1], p.name),
                reverse=True,
            )
            if items:
                collections.append((category, label, singular, items))
        source = (
            f'# {title}\n\n<div class="portfolio-lead" markdown="1">\n\n'
            f"{description} Нажмите на документ, чтобы открыть оригинал.\n\n"
            '</div>\n\n<div class="portfolio-facts" markdown="1">\n\n'
        )
        for _, label, _, items in collections:
            source += f"-   **{len(items)}**\n\n    {label}\n\n"
        source += "</div>\n"
        for category, label, singular, items in collections:
            source += f'\n## {label}\n\n<div class="grid cards portfolio-gallery" markdown="1">\n\n'
            for item in items:
                date, _ = date_details(item.stem)
                path = f"../content/achievements/{group}/{category}/{quote(item.name)}"
                name = f"{singular} · {date}"
                if item.suffix.lower() == ".pdf":
                    source += f"-   [Открыть PDF — {name}]({path})\n\n"
                else:
                    source += f"-   [![{name}]({path})]({path})\n\n    **{singular}**\n\n    {date}\n\n"
            source += "</div>\n"
        target = DOCS / "achievements" / f"{group}.md"
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.is_file() or target.read_text(encoding="utf-8") != source:
            target.write_text(source, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    generate()
