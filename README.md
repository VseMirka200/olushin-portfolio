<div align="center">
  <img src="assets/img/portrait.jpg" alt="Владислав Викторович Олюшин" width="180">
  <h1>Портфолио Владислава Викторовича Олюшина</h1>
  <p>Преподаватель специальных дисциплин направления «Информационные системы и программирование»<br>КГБПОУ «Яровской политехнический техникум»</p>
  <p><a href="https://vsemirka200.github.io/olushin-portfolio/"><strong>Открыть сайт-портфолио</strong></a></p>
</div>

[Разделы сайта](#разделы-сайта) · [Локальный запуск](#локальный-запуск) · [Обновление материалов](#обновление-материалов) · [Проверка и публикация](#проверка-и-публикация)

## Разделы сайта

| Страница | Содержание |
| --- | --- |
| [Главная](https://vsemirka200.github.io/olushin-portfolio/) | Сведения о преподавателе, педагогический стаж и карта с местом работы |
| [Образование](https://vsemirka200.github.io/olushin-portfolio/pages/education.html) | Основное образование, переподготовка и курсы с подтверждающими документами |
| [Опыт работы](https://vsemirka200.github.io/olushin-portfolio/pages/work-experience.html) | Текущее и предыдущие места работы |
| [Достижения](https://vsemirka200.github.io/olushin-portfolio/pages/achievements/index.html) | Переходы к галереям наград и учебным проектам |
| [Достижения преподавателя](https://vsemirka200.github.io/olushin-portfolio/pages/achievements/teacher.html) | Дипломы, сертификаты и благодарности |
| [Достижения студентов](https://vsemirka200.github.io/olushin-portfolio/pages/achievements/students.html) | Дипломы и сертификаты обучающихся |
| [Работы студентов](https://vsemirka200.github.io/olushin-portfolio/pages/student-works.html) | Описания проектов, PDF, ZIP-архивы и ссылки на сайты и репозитории отдельных работ |
| [Портфолио](https://vsemirka200.github.io/olushin-portfolio/pages/portfolio.html) | Страница для будущих профессиональных материалов |

Сайт адаптируется к узким экранам. Изображения и PDF открываются во встроенном окне просмотра. В галереях можно отфильтровать награды по категории, учебному году и диапазону дат, а также отсортировать их по имени файла или дате.

## Локальный запуск

Сайт написан на HTML, CSS и JavaScript и публикуется на GitHub Pages. Для локального запуска достаточно Python 3 и браузера. GitHub Actions использует Python 3.12. Node.js нужен для проверки синтаксиса JavaScript.

```sh
git clone https://github.com/VseMirka200/olushin-portfolio.git
cd olushin-portfolio
python -m http.server 8000 --bind 127.0.0.1
```

Откройте [http://127.0.0.1:8000/](http://127.0.0.1:8000/) в браузере. Чтобы остановить сервер, нажмите `Ctrl+C`.

## Структура репозитория

| Путь | Назначение |
| --- | --- |
| [`index.html`](index.html), [`pages/`](pages/) | Главная и остальные HTML-страницы |
| [`assets/css/styles.css`](assets/css/styles.css) | Общие стили и адаптивная вёрстка |
| [`assets/js/main.js`](assets/js/main.js) | Навигация, просмотр документов, скачивание архивов и расчёт педагогического стажа |
| [`assets/js/achievements.js`](assets/js/achievements.js) | Галереи, фильтры и сортировка наград |
| [`assets/js/achievement-files.js`](assets/js/achievement-files.js) | Сгенерированный каталог файлов наград |
| [`assets/img/`](assets/img/), [`assets/icons/`](assets/icons/) | Фотография, значок сайта и иконки интерфейса |
| [`content/`](content/) | Награды, документы об образовании и материалы студенческих проектов |
| [`scripts/check_site.py`](scripts/check_site.py) | Генерация каталога наград и проверка локальных ссылок |
| [`.github/workflows/`](.github/workflows/) | Проверки и публикация сайта |

## Обновление материалов

### Награды

| Материал | Папка |
| --- | --- |
| Сертификаты преподавателя | [`content/achievements/teacher/certificates/`](content/achievements/teacher/certificates/) |
| Дипломы преподавателя | [`content/achievements/teacher/diplomas/`](content/achievements/teacher/diplomas/) |
| Благодарности преподавателю | [`content/achievements/teacher/gratitude/`](content/achievements/teacher/gratitude/) |
| Сертификаты студентов | [`content/achievements/students/certificates/`](content/achievements/students/certificates/) |
| Дипломы студентов | [`content/achievements/students/diplomas/`](content/achievements/students/diplomas/) |

Галереи поддерживают JPG, JPEG, PNG, WebP, GIF, AVIF и PDF. Для новых файлов используйте имя вида `31_2026-11-19.webp`, где `31` — порядковый номер, а `2026-11-19` — дата выдачи. Если известен только год, используйте имя вида `31_2026-undated.webp`. Для фильтрации и сортировки галерея подставит 1 января указанного года. Учебный год начинается 1 сентября, поэтому этот файл попадёт в `2025–2026`. Диапазон дат в интерфейсе вводится в формате `ДД.ММ.ГГГГ`.

После добавления, переименования или удаления наград запустите команду из корня репозитория.

```sh
python scripts/check_site.py --refresh-awards
```

Скрипт обновит `assets/js/achievement-files.js` и проверит локальные ссылки. Включите обновлённый каталог в коммит вместе с изменениями наград.

Чтобы загрузить награды через GitHub, откройте папку нужной категории в своей ветке, выберите **Add file → Upload files** и сохраните файлы коммитом. Откройте Pull Request в `main`. При проверке и публикации GitHub Actions обновляет каталог в рабочей копии автоматически. Чтобы обновить каталог в исходниках репозитория, добавьте сгенерированный файл отдельным коммитом в ту же ветку.

### Образование и студенческие работы

- Документы об образовании размещаются в [`content/education/`](content/education/). Ссылки и подписи редактируются в [`pages/education.html`](pages/education.html).
- PDF и ZIP студенческих проектов размещаются в [`content/students-work/`](content/students-work/). Карточки и ссылки на просмотр материалов и скачивание архивов редактируются в [`pages/student-works.html`](pages/student-works.html).
- Перед публикацией согласуйте размещение материалов с правообладателями и проверьте, какие персональные данные будут общедоступны.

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

## Обратная связь и безопасность

Вопросы о сайте, ошибки и сведения об уязвимостях можно отправить владельцу по электронной почте. [Написать Владиславу Олюшину](mailto:vladislav-olyushin@mail.ru)

## Лицензия и материалы

Исходный код распространяется по [лицензии MIT](LICENSE). При повторном использовании фотографий, наград и студенческих работ учитывайте права авторов и правила обработки персональных данных.
