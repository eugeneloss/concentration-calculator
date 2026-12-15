# Liquid Concentration Calculator — PWA v1.0.0

Автономный калькулятор концентрации жидкости. Интерфейс на английском, адаптирован для телефона. Без сторонних библиотек, сервера вычислений, регистрации и аналитики.

## Модель

`final = current + (addedVolume / capacity) * (addedConcentration - current)`

После доливания бак считается полным. Исходный объём не вводится; он равен `capacity - addedVolume`. Объём доливания строго меньше вместимости, поскольку в баке уже присутствует жидкость. Концентрации 0–100%, объёмы в литрах. Предполагается объёмная концентрация и аддитивность объёмов.

Все три слайдера поддерживают ручной ввод. Допускается десятичная точка или запятая (без разделителей тысяч). Последние корректные значения сохраняются локально. Reset возвращает 3000 L, 12%, 750 L, 0% (результат 9%). Слайдеры концентрации меняются по 0.1%; объём доливания — по 1 L для бака от 100 L, 0.1 L от 10 L, иначе 0.01 L. Максимум слайдера объёма — ближайшая сотая литра строго ниже вместимости. Ручной ввод может быть точнее. Отображение округлено до двух десятичных знаков. Допустимая вместимость от 0.01 до 10^12 L.

## Локальный запуск на EndeavourOS (fish)

Из корня проекта:

```fish
python -m http.server 8080 --bind 127.0.0.1
```

Открыть `http://localhost:8080/` в браузере. Остановить сервер — Ctrl+C. Для локального теста не нужны npm, сборка и установка зависимостей. Если Python отсутствует: `sudo pacman -S python`.

## Git

```fish
git init -b main
git add .
git commit -m 'Initial release of concentration calculator'
```

## Установка на iPhone

PWA должна быть доступна по HTTPS с сертификатом, которому доверяет iPhone. Обычный HTTP по IP компьютера не обеспечивает service worker. localhost компьютера также не является localhost телефона.

Вариант — GitHub Pages: создать пустой публичный репозиторий `concentration-calculator`, не добавляя README. Затем из локального репозитория (заменить USERNAME):

```fish
git remote add origin https://github.com/USERNAME/concentration-calculator.git
git push -u origin main
```

В настройках GitHub: Settings → Pages → Build and deployment → Deploy from a branch → main → / (root) → Save. Дождаться публикации GitHub и открыть выданный HTTPS-адрес в Safari на iPhone. В публичном репозитории исходный код будет виден всем; вводимые данные не отправляются серверу. Можно вместо этого использовать собственный HTTPS-хостинг.

В Safari: Share → Add to Home Screen → Open as Web App (если предлагается) → Add. Открыть с домашнего экрана при подключении к интернету и убедиться, что внизу отображается `Ready for offline use`. Затем проверить запуск в авиарежиме. Браузер может очистить локальные данные при нехватке места или сбросе настроек; после этого потребуется загрузить приложение снова.

## Android

Открыть тот же HTTPS-адрес в Chrome → меню → Add to Home screen / Install app. APK не включён: при необходимости можно отдельно добавить Capacitor.

## Тесты и обновления

```fish
node test-calculator.cjs
```

При изменении кэшируемых файлов увеличить версию `CACHE` в `service-worker.js` и версию в подвале `index.html`. Новый service worker начнёт использоваться после закрытия всех старых окон приложения и повторного открытия онлайн. Для тестирования можно удалить данные сайта в браузере.

Документация: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable ; https://support.apple.com/guide/iphone/bookmark-a-website-iph42ab2f3a7/ios ; https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
