# Участие в разработке

[Документация](../README.md)

## Локальный запуск

Сайт написан на HTML, CSS и JavaScript и публикуется на GitHub Pages. Для локального запуска достаточно Python 3 и браузера. GitHub Actions использует Python 3.12. Node.js нужен для проверки синтаксиса JavaScript.

```sh
git clone https://github.com/VseMirka200/olushin-portfolio.git
cd olushin-portfolio
python -m http.server 8000 --bind 127.0.0.1
```

Откройте [http://127.0.0.1:8000/](http://127.0.0.1:8000/) в браузере. Чтобы остановить сервер, нажмите `Ctrl+C`.

## Порядок работы

1. Создайте отдельную ветку от актуальной `main`.
2. Внесите изменения, не смешивая несвязанные задачи.
3. При изменении наград [обновите каталог](../guide/content.md).
4. Запустите проверки и вручную проверьте изменённые страницы в браузере, в том числе на узком экране.
5. Откройте Pull Request в `main`, опишите изменения и результаты проверок.

Не добавляйте токены, локальные настройки, кэши и материалы без разрешения на публикацию.

## Проверка и публикация

Запустите из корня репозитория.

```sh
python scripts/check_site.py
node --check assets/js/main.js
node --check assets/js/achievement-files.js
node --check assets/js/achievements.js
```

Скрипт Python сверяет сохранённый каталог с файлами наград и проверяет существование локальных файлов, указанных в HTML, включая атрибуты просмотра и скачивания. Команды Node.js проверяют синтаксис JavaScript.

| Процесс | Когда запускается | Что делает |
| --- | --- | --- |
| [Проверка статического сайта](https://github.com/VseMirka200/olushin-portfolio/actions/workflows/check-site.yml) | Pull Request или push в `main` | Обновляет каталог в рабочей копии, проверяет локальные ссылки и синтаксис JavaScript |
| [Анализ CodeQL](https://github.com/VseMirka200/olushin-portfolio/actions/workflows/codeql.yml) | Pull Request в `main`, push в `main`, по расписанию или вручную | Анализирует JavaScript |
| [Публикация на GitHub Pages](https://github.com/VseMirka200/olushin-portfolio/actions/workflows/deploy-pages.yml) | Push в `main` или ручной запуск | Обновляет каталог, проверяет ссылки и развёртывает сайт |

Проверка с `--refresh-awards` обновляет каталог в рабочей копии CI, но не сохраняет изменения в Git автоматически. Для исходников выполните команду локально и включите каталог в коммит.

## Стиль кода

Соблюдайте [EditorConfig](../../.editorconfig), существующие соглашения HTML, CSS, JavaScript и Python. Используйте относительные пути, чтобы сайт работал и локально, и в подкаталоге GitHub Pages. Для изменений интерфейса проверьте клавиатурную навигацию, альтернативные подписи и адаптивность.

[Архитектура сайта](../architecture.md) · [Шаблон Pull Request](../../.github/pull_request_template.md)
