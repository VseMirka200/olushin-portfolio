<p align="center">
  <img src="assets/img/portrait.jpg" width="150" alt="Владислав Викторович Олюшин">
</p>

<h1 align="center">Портфолио · Владислав Олюшин</h1>

<p align="center">
  Преподаватель специальных дисциплин направления «Информационные системы и программирование»<br>
  КГБПОУ «Яровской политехнический техникум»
</p>

<p align="center">
  <a href="https://vsemirka200.github.io/olushin-portfolio/"><img alt="Открыть сайт" src="https://img.shields.io/badge/Сайт-Открыть%20портфолио-2563EB?style=for-the-badge&amp;logo=githubpages&amp;logoColor=white"></a>
  <a href="docs/README.md"><img alt="Документация" src="https://img.shields.io/badge/Документация-Руководство-334155?style=for-the-badge"></a>
  <a href="https://github.com/VseMirka200/olushin-portfolio/issues/new/choose"><img alt="Обратная связь" src="https://img.shields.io/badge/Обратная%20связь-Issues-475569?style=for-the-badge&amp;logo=github"></a>
</p>

<p align="center">
  <img alt="HTML" src="https://img.shields.io/badge/HTML-5-E34F26?logo=html5&amp;logoColor=white">
  <img alt="CSS" src="https://img.shields.io/badge/CSS-3-1572B6?logo=css3&amp;logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES-F7DF1E?logo=javascript&amp;logoColor=black">
  <img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub-Pages-222222?logo=github">
  <a href="LICENSE"><img alt="Лицензия MIT" src="https://img.shields.io/badge/License-MIT-blue"></a>
</p>

<p align="center">
  <a href="https://github.com/VseMirka200/olushin-portfolio/actions/workflows/check-site.yml"><img alt="Проверка сайта" src="https://github.com/VseMirka200/olushin-portfolio/actions/workflows/check-site.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/VseMirka200/olushin-portfolio/actions/workflows/codeql.yml"><img alt="Анализ CodeQL" src="https://github.com/VseMirka200/olushin-portfolio/actions/workflows/codeql.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/VseMirka200/olushin-portfolio/actions/workflows/deploy-pages.yml"><img alt="Публикация" src="https://github.com/VseMirka200/olushin-portfolio/actions/workflows/deploy-pages.yml/badge.svg?branch=main"></a>
</p>

Персональное педагогическое портфолио: профессиональный опыт, образование, достижения преподавателя и студентов, учебные проекты. Сайт работает как статическое приложение без серверной части.

## Возможности

- Адаптивная навигация по разделам портфолио.
- Просмотр изображений и PDF во встроенном окне.
- Фильтрация наград по категории, учебному году и диапазону дат; сортировка по имени или дате.
- Просмотр и скачивание материалов студенческих проектов.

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

## Быстрый старт

Сайт написан на HTML, CSS и JavaScript и публикуется на GitHub Pages. Для локального запуска достаточно Python 3 и браузера. GitHub Actions использует Python 3.12. Node.js нужен для проверки синтаксиса JavaScript.

```sh
git clone https://github.com/VseMirka200/olushin-portfolio.git
cd olushin-portfolio
python -m http.server 8000 --bind 127.0.0.1
```

Откройте [http://127.0.0.1:8000/](http://127.0.0.1:8000/) в браузере. Чтобы остановить сервер, нажмите `Ctrl+C`.

[Подробное руководство по локальному запуску и проверке](docs/development/contributing.md).

## Обновление материалов

Награды, документы об образовании и студенческие работы находятся в `content/`. После изменения наград выполните:

```sh
python scripts/check_site.py --refresh-awards
```

Включите обновлённый каталог в коммит. [Инструкция по добавлению материалов](docs/guide/content.md).

## Документация

| Раздел | Назначение |
| --- | --- |
| [Руководство](docs/README.md) | Навигация по документации проекта |
| [Обновление материалов](docs/guide/content.md) | Награды, образование и студенческие работы |
| [Участие в разработке](docs/development/contributing.md) | Запуск, проверки и публикация |
| [Архитектура](docs/architecture.md) | Структура сайта и ответственность компонентов |
| [Безопасность](docs/project/security.md) | Конфиденциальные сообщения и персональные данные |
| [Кодекс поведения](docs/project/code-of-conduct.md) | Правила общения в проекте |

## Обратная связь

[Сообщить об ошибке или предложить улучшение](https://github.com/VseMirka200/olushin-portfolio/issues/new/choose) · [Написать Владиславу Олюшину](mailto:vladislav-olyushin@mail.ru).

Об уязвимостях и ошибочно опубликованных персональных данных сообщайте конфиденциально, следуя [политике безопасности](docs/project/security.md).

## Лицензия и материалы

Исходный код распространяется по [лицензии MIT](LICENSE). При повторном использовании фотографий, наград и студенческих работ учитывайте права авторов и правила обработки персональных данных.
