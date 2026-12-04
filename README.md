<p align="center">
  <img src="docs/assets/img/portrait.jpg" width="150" alt="Владислав Викторович Олюшин">
</p>

<h1 align="center">Портфолио · Олюшин Владислав Викторович</h1>

<p align="center">
  Преподаватель специальных дисциплин направления «Информационные системы и программирование»<br>
  КГБПОУ «Яровской политехнический техникум»
</p>

<p align="center">
  <a href="https://vsemirka200.github.io/olushin-portfolio/"><img alt="Открыть портфолио" src="https://img.shields.io/badge/Сайт-Открыть%20портфолио-2563EB?style=for-the-badge&amp;logo=githubpages&amp;logoColor=white"></a>
  <a href="https://github.com/VseMirka200/olushin-portfolio/actions/workflows/docs.yml"><img alt="Сборка и публикация" src="https://github.com/VseMirka200/olushin-portfolio/actions/workflows/docs.yml/badge.svg?branch=main"></a>
  <a href="LICENSE"><img alt="Лицензия MIT" src="https://img.shields.io/badge/License-MIT-blue"></a>
</p>

## Разделы портфолио

| Раздел | Содержание |
| --- | --- |
| [Главная](https://vsemirka200.github.io/olushin-portfolio/) | Сведения о преподавателе |
| [Образование](https://vsemirka200.github.io/olushin-portfolio/education/) | Дипломы, переподготовка и курсы |
| [Опыт работы](https://vsemirka200.github.io/olushin-portfolio/work-experience/) | Профессиональная деятельность |
| [Достижения преподавателя](https://vsemirka200.github.io/olushin-portfolio/achievements/teacher/) | Дипломы, сертификаты и благодарности |
| [Достижения студентов](https://vsemirka200.github.io/olushin-portfolio/achievements/students/) | Дипломы и сертификаты |
| [Работы студентов](https://vsemirka200.github.io/olushin-portfolio/student-works/) | Учебные проекты и материалы |

## Локальный запуск

Сайт построен на MkDocs Material. Из корня репозитория:

```sh
python -m pip install -r requirements/docs.txt
python scripts/generate_achievements.py
python -m mkdocs serve
```

Откройте http://127.0.0.1:8000/. Проверка сборки: `python -m mkdocs build --strict`.

## Обновление материалов

- Награды: `docs/content/achievements/teacher/` и `docs/content/achievements/students/`, в папках соответствующих категорий.
- Документы об образовании: `docs/content/education/`; ссылки — в [education.md](docs/education.md).
- Работы студентов: `docs/content/students-work/`; описания — в [student-works.md](docs/student-works.md).
- Для наград используйте имена `31_2026-11-19.webp` или `31_2026-undated.webp`. После изменения файлов выполните `python scripts/generate_achievements.py` и сохраните обновлённые страницы галерей вместе с материалами.

GitHub Actions автоматически проверяет сборку и публикует сайт при push в main. Перед публикацией согласуйте размещение персональных данных и материалов с правообладателями.

## Обратная связь

[Написать преподавателю](mailto:vladislav-olyushin@mail.ru) · [Сообщить об ошибке](https://github.com/VseMirka200/olushin-portfolio/issues/new/choose).

Исходный код распространяется по [лицензии MIT](LICENSE); права на документы и студенческие работы сохраняются за их правообладателями.
