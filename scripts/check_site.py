"""Проверяет локальные ссылки в HTML и каталог наград средствами стандартной библиотеки."""

from html.parser import HTMLParser
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
AWARD_SCRIPT = "assets/js/achievements.js"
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


def check_awards(errors):
    """Сверяет записи каталога с файлами в папках наград преподавателя и студентов."""
    script = ROOT / AWARD_SCRIPT
    source = script.read_text(encoding="utf-8")
    # Проверка читает буквальный список путей из JavaScript без запуска Node.js.
    catalog = re.search(r"const ACHIEVEMENT_FILES\s*=\s*Object\.freeze\(\s*\{(.*?)\}\s*\)\s*;", source, re.S)
    if not catalog:
        errors.append(f"{AWARD_SCRIPT}: каталог ACHIEVEMENT_FILES не найден")
        return 0

    total = 0
    for group in ("teacher", "students"):
        match = re.search(rf"\b{group}:\s*\[(.*?)\]", catalog.group(1), re.S)
        if not match:
            errors.append(f"{AWARD_SCRIPT}: отсутствует каталог {group}")
            continue

        entries = re.findall(r"'([^']+)'", match.group(1))
        total += len(entries)
        if len(entries) != len(set(entries)):
            errors.append(f"{AWARD_SCRIPT}: повторяющиеся файлы в каталоге {group}")

        directory = ROOT / "content/achievements" / group
        actual = {
            file.relative_to(directory).as_posix()
            for file in directory.rglob("*")
            if file.is_file() and file.suffix.lower() in AWARD_EXTENSIONS
        } if directory.is_dir() else set()
        listed = set(entries)
        for name in sorted(listed - actual):
            errors.append(f"{group}: в каталоге указан отсутствующий файл {name}")
        for name in sorted(actual - listed):
            errors.append(f"{group}: файл не добавлен в каталог {name}")

    return total


def main():
    errors = []
    pages, references = check_html(errors)
    awards = check_awards(errors)
    if errors:
        print("Проверка сайта завершилась с ошибками:", file=sys.stderr)
        for error in errors:
            print(f"  - {error}", file=sys.stderr)
        return 1

    print(f"Проверка пройдена: {pages} HTML-страниц, {references} локальных ссылок, {awards} наград.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
