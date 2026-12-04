# Обновление материалов

[Документация](../README.md)

## Награды

| Материал | Папка |
| --- | --- |
| Сертификаты преподавателя | [`content/achievements/teacher/certificates/`](../../content/achievements/teacher/certificates/) |
| Дипломы преподавателя | [`content/achievements/teacher/diplomas/`](../../content/achievements/teacher/diplomas/) |
| Благодарности преподавателю | [`content/achievements/teacher/gratitude/`](../../content/achievements/teacher/gratitude/) |
| Сертификаты студентов | [`content/achievements/students/certificates/`](../../content/achievements/students/certificates/) |
| Дипломы студентов | [`content/achievements/students/diplomas/`](../../content/achievements/students/diplomas/) |

Галереи поддерживают JPG, JPEG, PNG, WebP, GIF, AVIF и PDF. Для новых файлов используйте имя вида `31_2026-11-19.webp`, где `31` — порядковый номер, а `2026-11-19` — дата выдачи. Если известен только год, используйте имя вида `31_2026-undated.webp`. Для фильтрации и сортировки галерея подставит 1 января указанного года. Учебный год начинается 1 сентября, поэтому этот файл попадёт в `2025–2026`. Диапазон дат в интерфейсе вводится в формате `ДД.ММ.ГГГГ`.

После добавления, переименования или удаления наград запустите команду из корня репозитория.

```sh
python scripts/check_site.py --refresh-awards
```

Скрипт обновит `assets/js/achievement-files.js` и проверит локальные ссылки. Включите обновлённый каталог в коммит вместе с изменениями наград.

Чтобы загрузить награды через GitHub, откройте папку нужной категории в своей ветке, выберите **Add file → Upload files** и сохраните файлы коммитом. Откройте Pull Request в `main`. При проверке и публикации GitHub Actions обновляет каталог в рабочей копии автоматически. Чтобы обновить каталог в исходниках репозитория, добавьте сгенерированный файл отдельным коммитом в ту же ветку.

## Образование и студенческие работы

- Документы об образовании размещаются в [`content/education/`](../../content/education/). Ссылки и подписи редактируются в [`pages/education.html`](../../pages/education.html).
- PDF и ZIP студенческих проектов размещаются в [`content/students-work/`](../../content/students-work/). Карточки и ссылки на просмотр материалов и скачивание архивов редактируются в [`pages/student-works.html`](../../pages/student-works.html).
- Перед публикацией согласуйте размещение материалов с правообладателями и проверьте, какие персональные данные будут общедоступны.
