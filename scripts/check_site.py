"""Обновляет каталог наград и проверяет локальные ссылки сайта."""

import argparse
from html.parser import HTMLParser
import json
from pathlib import Path
import sys
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
AWARD_CATALOG = Path("assets/js/achievement-files.js")
# Пути к файлам просмотра и скачивания могут храниться в атрибутах data-*.
REFERENCE_ATTRIBUTES = {"href", "src", "data-img", "data-project-src"}
# Форматы совпадают с GALLERY_FILE_EXTENSIONS в скрипте галереи.
AWARD_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".pdf"}


class ReferenceParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.references = []

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name in REFERENCE_ATTRIBUTES and value:
                self.references.append((name, value.strip()))


def check_html(errors):
    """Собирает ошибки в путях и возвращает количество страниц и локальных ссылок."""
    pages = sorted(ROOT.rglob("*.html"))
    reference_count = 0
    for page in pages:
        parser = ReferenceParser()
        parser.feed(page.read_text(encoding="utf-8-sig"))
        for attribute, reference in parser.references:
            url = urlsplit(reference)
            if url.scheme or url.netloc or not url.path:
                # Пропускаем внешние адреса, специальные схемы и ссылки только с якорем.
                continue

            reference_count += 1
            path = unquote(url.path)
            target = (ROOT / path.lstrip("/") if path.startswith("/") else page.parent / path).resolve()
            # Path.resolve() раскрывает переходы через «..» и символические ссылки.
            try:
                target.relative_to(ROOT)
            except ValueError:
                errors.append(f"{page.relative_to(ROOT)}: {attribute}={reference!r} выходит за пределы проекта")
                continue
            if not target.is_file():
                errors.append(f"{page.relative_to(ROOT)}: {attribute}={reference!r} — файл не найден")

    return len(pages), reference_count


def update_awards(errors, refresh):
    """Собирает каталог из папок наград и при необходимости сохраняет его."""
    catalog = {}
    for group in ("teacher", "students"):
        directory = ROOT / "content/achievements" / group
        catalog[group] = sorted(
            file.relative_to(directory).as_posix()
            for file in directory.rglob("*")
            if file.is_file() and file.suffix.lower() in AWARD_EXTENSIONS
        )
    source = (
        "// Каталог создаётся командой python scripts/check_site.py --refresh-awards.\n"
        f"const ACHIEVEMENT_FILES = Object.freeze({json.dumps(catalog, indent=2)});\n"
    )
    target = ROOT / AWARD_CATALOG
    if not target.is_file() or target.read_text(encoding="utf-8") != source:
        if refresh:
            target.write_text(source, encoding="utf-8", newline="\n")
        else:
            errors.append(f"{AWARD_CATALOG}: выполните python scripts/check_site.py --refresh-awards")
    return sum(len(files) for files in catalog.values())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--refresh-awards", action="store_true", help="обновить каталог наград перед проверкой")
    args = parser.parse_args()
    errors = []
    awards = update_awards(errors, args.refresh_awards)
    pages, references = check_html(errors)
    if errors:
        print("Проверка сайта завершилась с ошибками:", file=sys.stderr)
        for error in errors:
            print(f"  - {error}", file=sys.stderr)
        return 1

    print(f"Проверка пройдена: {pages} HTML-страниц, {references} локальных ссылок, {awards} наград.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
