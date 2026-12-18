# Radar — личный утренний дашборд

Адрес после публикации: https://ozakharov1979-maker.github.io/radar/

## Что внутри
| Файл | Зачем |
|---|---|
| `index.html` | Весь дашборд: часы, погода, курсы, фокус дня, задачи, цели, Гермес, Секретарь, новости |
| `data.json` | Задачи, цели и быстрые ссылки (правишь здесь или на странице → «Скачать data.json») |
| `news.json` | Новости, собираются GitHub Action'ом каждое утро в 06:40 по Буэнос-Айресу |
| `feed.json` | Сводка «Гермеса» (заполняет агент) |
| `agenda.json` | Повестка «Секретаря» (заполняет агент) |
| `scripts/fetch-news.mjs` | Сборщик новостей. Темы и запросы — массив `SECTIONS` вверху файла |
| `.github/workflows/news.yml` | Расписание сборки новостей |

Источники без ключей: погода — Open-Meteo; USD/ARS — dolarapi.com (+ argentinadatos.com для изменения к вчера); USD/UZS и USD/BYN — fawazahmed0 currency-api.

## Как опубликовать
1. На GitHub: **New repository** → имя `radar` → Public → Create.
2. **Add file → Upload files** → перетащи всё содержимое папки (включая `.github` и `.nojekyll`; если скрытые папки не перетаскиваются, создай `.github/workflows/news.yml` вручную через **Add file → Create new file**).
3. **Settings → Pages** → Source: *Deploy from a branch*, Branch: `main` / `(root)` → Save.
4. **Settings → Actions → General → Workflow permissions** → *Read and write permissions* → Save.
5. **Actions → Update news → Run workflow** — чтобы новости появились сразу, не дожидаясь утра.

Через 1–2 минуты сайт откроется по адресу выше. Если видишь старую версию — добавь `?v=2` к адресу.

## Как правятся данные
- **Фокус и заметки дня** — только в браузере (localStorage), отдельно на каждый день.
- **Задачи и цели** — правки на странице сначала сохраняются в браузере, появляется плашка «Скачать data.json». Загрузи скачанный файл в репозиторий вместо старого — и изменения увидишь на всех устройствах.
- **Ссылки** — блок `links` в `data.json`.

⚠️ Репозиторий публичный: всё в `data.json`, `feed.json`, `agenda.json` видно любому, кто откроет файл. Не клади туда конфиденциальное.

## Формат для агентов
`feed.json`:
```json
{ "generated": "2026-12-19T10:00:00Z", "summary": "Коротко о главном", "items": [ { "title": "…", "text": "…", "url": "https://…" } ] }
```
`agenda.json`:
```json
{ "generated": "2026-12-19T10:00:00Z", "events": [ { "time": "10:00", "title": "Созвон", "note": "…" } ], "todo": [ { "title": "Ответить …", "from": "Gmail" } ] }
```
