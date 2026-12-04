"""Создаёт страницы наград из файлов портфолио."""
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1] / "docs"
GROUPS = (
    ("teacher", "Достижения преподавателя"),
    ("students", "Достижения студентов"),
)
CATEGORIES = (
    ("diplomas", "Дипломы", "Диплом"),
    ("certificates", "Сертификаты", "Сертификат"),
    ("gratitude", "Благодарности", "Благодарность"),
)
EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".pdf"}


def generate():
    for group, title in GROUPS:
        source = f"# {title}\n\nНажмите на изображение или ссылку, чтобы открыть оригинал документа.\n"
        for category, label, singular in CATEGORIES:
            folder = DOCS / "content" / "achievements" / group / category
            items = sorted(
                (p for p in folder.glob("*") if p.is_file() and p.suffix.lower() in EXTENSIONS),
                key=lambda p: p.name,
                reverse=True,
            )
            if not items:
                continue
            source += f'\n## {label}\n\n<div class="grid cards" markdown>\n\n'
            for item in items:
                name = f"{singular} — {item.stem}"
                path = f"../content/achievements/{group}/{category}/{item.name}"
                if item.suffix.lower() == ".pdf":
                    source += f"-   [{name}]({path})\n\n"
                else:
                    source += f"-   [![{name}]({path})]({path})\n\n    {name}\n\n"
            source += "</div>\n"
        target = DOCS / "achievements" / f"{group}.md"
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.is_file() or target.read_text(encoding="utf-8") != source:
            target.write_text(source, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    generate()
