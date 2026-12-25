# Trubik — ночная мастерская

Личный сайт Trubik: полночный луг, Ам Ням в очках за ноутбуком, два обезличенных сайта в галерее и публичные проекты разработчика. Концепты для бизнеса не содержат ссылок на сайты компаний.

## Запуск
Откройте `index.html` или запустите в корне `python -m http.server 8000`. Сборка не требуется. Публикация: GitHub Pages, домен `trubik.is-a.dev`.

## Редактирование
- `index.html`: текст, разделы, исходные ссылки, SEO и подписи снимков. Тексты и ссылки доступны без JavaScript.
- `config.js`: адреса Telegram, канала и GitHub. Базовые ссылки продублированы в HTML.
- `midnight.css`: оформление и адаптивные размеры, включая отдельную мобильную композицию и режим уменьшенного движения.
- `midnight.js`: просмотр снимков с кнопками, свайпом и клавиатурой, возврат фокуса и копирование ника.
- `assets/studies/`: реальные обезличенные снимки бизнес-концептов; `assets/midnight/fizlab.webp`: снимок запущенного проекта [FizLab](https://github.com/Trubik1/FizLab).
- `assets/midnight/`: подготовленные для сайта WebP фона и неофициальной иллюстрации персонажа Om Nom (Cut the Rope) и обложка превью. Исходные PNG сохранены в ветке `atelier/om-nom-source-plates`.
- `assets/midnight/nexogram.png`: реальная иконка настольного клиента из [его ресурсов](https://github.com/Trubik1/nexogram/blob/3377cc27dba11176f18ecb26fbd3ec14a7b90cf7/desktop-overlay/Telegram/Resources/art/icon256.png).
- `assets/fonts/`: локальные Manrope, Lora и Fredoka по SIL OFL; лицензии приложены.

Сохраняйте `CNAME`, файлы верификации поисковиков и `.nojekyll` при переносе или обновлении.
