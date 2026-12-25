# Trubik — ночная мастерская

Личный сайт Trubik: полночный луг, Ам Ням в очках за ноутбуком, два обезличенных сайта в галерее и публичные проекты разработчика. Концепты для бизнеса не содержат ссылок на сайты компаний.

## Запуск
Откройте `index.html` или запустите в корне `python -m http.server 8000`. Сборка не требуется. Публикация: GitHub Pages, домен `trubik.is-a.dev`.

## Редактирование
- `index.html`: текст, разделы, исходные ссылки, SEO и подписи снимков. Тексты и ссылки доступны без JavaScript.
- `config.js`: адреса Telegram, канала и GitHub. Базовые ссылки продублированы в HTML.
- `midnight.css`: оформление и адаптивные размеры, включая отдельную мобильную композицию и режим уменьшенного движения.
- `midnight.js`: просмотр снимков с кнопками, свайпом и клавиатурой и возврат фокуса.
- `assets/studies/`: реальные обезличенные снимки бизнес-концептов; `assets/nocturne/fizlab-kepler.webp`: фрагмент реального Canvas опыта «Законы Кеплера», `fizlab-kepler-context.webp` — развернутый снимок того же опыта из [FizLab](https://github.com/Trubik1/FizLab/tree/b75dbdbf7a6f7d474e47fdd75a3a71689f2af5ff).
- `assets/midnight/`: подготовленные для сайта WebP фона и неофициальной иллюстрации персонажа Om Nom (Cut the Rope) и обложка превью. Исходные PNG сохранены в ветке `atelier/om-nom-source-plates`.
- `assets/nocturne/nexogram-android.webp`: новый для витрины значок, уменьшенный из [исходника Android-клиента](https://github.com/Trubik1/NexoGram_android/blob/main/TMessagesProj/src/main/res/drawable-nodpi/nexogram_icon_raw.png). `telegram.svg` — [официальная иконка Telegram](https://telegram.org/img/t_logo.svg) для контактной кнопки.
- `nocturne.js`: постоянная сцена с тремя планами луговых растений; ветер, локальные пружины и статический режим при уменьшенном движении. Атлас и статические резервные изображения — в `assets/nocturne/`.
- `headwind.js`: локальный отклик букв в заголовках на указатель, без подмены их доступных имён.
- `assets/fonts/`: локальные Manrope, Lora и Fredoka по SIL OFL; лицензии приложены.

Сохраняйте `CNAME`, файлы верификации поисковиков и `.nojekyll` при переносе или обновлении.
