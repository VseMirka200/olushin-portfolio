# Архитектура сайта

[Документация](README.md)

Сайт состоит из статических HTML-страниц, общих стилей и JavaScript. Отдельный сервер приложения и база данных не требуются. GitHub Actions проверяет файлы и публикует сайт на GitHub Pages.

## Структура репозитория

| Путь | Назначение |
| --- | --- |
| [`index.html`](../index.html), [`pages/`](../pages/) | Главная и остальные HTML-страницы |
| [`assets/css/styles.css`](../assets/css/styles.css) | Общие стили и адаптивная вёрстка |
| [`assets/js/main.js`](../assets/js/main.js) | Навигация, просмотр документов, скачивание архивов и расчёт педагогического стажа |
| [`assets/js/achievements.js`](../assets/js/achievements.js) | Галереи, фильтры и сортировка наград |
| [`assets/js/achievement-files.js`](../assets/js/achievement-files.js) | Сгенерированный каталог файлов наград |
| [`assets/img/`](../assets/img/), [`assets/icons/`](../assets/icons/) | Фотография, значок сайта и иконки интерфейса |
| [`content/`](../content/) | Награды, документы об образовании и материалы студенческих проектов |
| [`scripts/check_site.py`](../scripts/check_site.py) | Генерация каталога наград и проверка локальных ссылок |
| [`.github/workflows/`](../.github/workflows/) | Проверки и публикация сайта |

Дополнительные каталоги:

| Путь | Назначение |
| --- | --- |
| [`docs/`](README.md) | Руководства и правила проекта |
| [`.github/ISSUE_TEMPLATE/`](../.github/ISSUE_TEMPLATE/) | Шаблоны обращений |
| [`.github/pull_request_template.md`](../.github/pull_request_template.md) | Шаблон проверки изменений |

## Каталог наград

Файлы в `content/achievements/teacher/` и `content/achievements/students/` служат источником данных. Скрипт `scripts/check_site.py` генерирует `assets/js/achievement-files.js`. Галереи читают этот каталог; он не предназначен для ручного редактирования.

## Публикация

Текущие адреса HTML-страниц и материалов сохраняются. Проверка сайта анализирует локальные ссылки в HTML и синтаксис JavaScript. Рабочий процесс публикации обновляет каталог перед загрузкой артефакта GitHub Pages.

[Как обновлять материалы](guide/content.md) · [Как проверять сайт](development/contributing.md#проверка-и-публикация)
