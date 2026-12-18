---
type: post
date: "2026-12-18T12:12:12+01:00"
title: "3.21.0 Ormeau"
tags:
    - Comentario
    - веб
    - софт
    - разработка
    - релиз
    - Go
    - Angular
image: "https://res.cloudinary.com/yktoo/image/upload/v1797592261/uek1d3ehngz48jg5fmkc.jpg"
imageCredit: "Изображение: кибермозг."
series: comentario
software: comentario
---

Вышел **Comentario** [**3.21.0 Ormeau**](https://gitlab.com/comentario/comentario/-/releases/v3.21.0). Длинные комментарии теперь сворачиваются под кнопку «Читать дальше», у каждого домена могут быть свои Условия использования и Политика конфиденциальности, а в части {{< fl "PostgreSQL" >}} добавилась версия 19 и ушли версии с 10 по 13.

[Comentario](/software/comentario) — это быстрый и мощный свободный сервер комментариев для веб-страниц, написанный на {{< fl "Go" >}}.

![Изображение: кибермозг.](https://res.cloudinary.com/yktoo/image/upload/v1797592261/uek1d3ehngz48jg5fmkc.jpg)

> <i class="fas fa-info-circle"></i> Вы можете подписаться на новости {{< fl "Comentario" >}} в [соответствующем блоге](/series/comentario) или через {{< rss-permalink "/series/comentario" "RSS" >}}.

## Что нового

<!--more-->

### Несовместимости

В этом релизе два несовместимых изменения (и ещё одно в будущем).

#### Поддержка PostgreSQL

**{{< fl "PostgreSQL" >}} версий с 10 по 13 больше не поддерживаются**. Отныне {{< fl "Comentario" >}} будет [поддерживать](https://docs.comentario.app/en/installation/database/#supported-postgresql-versions) все актуальные мажорные версии {{< fl "PostgreSQL" >}}, плюс последнюю, снятую с поддержки (ещё примерно полгода после окончания), чтобы все успели обновиться. На сегодня это версии с **14** по недавно добавленную **19**. {{< fl "PostgreSQL" >}} 14 будет поддерживаться примерно до мая {{< yearn 2027 "следующего" >}} года.

{{< fl "Comentario" >}} не станет вредничать и с более старой БД: он выведет предупреждение при запуске и, скорее всего, продолжит работать без каких-либо проблем — просто на таких версиях мы релизы больше не тестируем. Так что, если у вас всё ещё {{< fl "PostgreSQL" >}} 13 или старше, самое время обновиться; как это сделать, описано на новой [странице документации](https://docs.comentario.app/en/installation/database/).

#### Страницы на локальных серверах

{{< fl "Comentario" >}} получает заголовки комментируемых страниц с самого сайта. Для сайтов, адреса которых относятся к приватным, {{< fl "loopback" >}}, {{< fl "link-local" >}}, {{< fl "multicast" >}} или {{< fl "CGNAT" >}}, этого делаться по умолчанию больше не будет (так же, как в [предыдущем релизе](/blog/posts/0908) была защищена загрузка аватаров). Если ваш {{< fl "Comentario" >}} обслуживает сайт во внутренней сети, включите новый [параметр](https://docs.comentario.app/en/configuration/backend/static/) `--private-pages` (`privatePages` в {{< fl "Helm" >}}-чарте).

Заодно исправлено несколько проблем с получением заголовков: неудачная попытка (например, `HTTP 404`) больше не стирает уже имеющийся заголовок страницы и не перезаписывает другие её данные.

#### Закрытие Perspective API

Как выясняется, {{< fl "Google" >}} отключит [Perspective API](https://docs.comentario.app/en/configuration/frontend/domain/extensions/perspective/) после 31 декабря {{< year 2026 "этого" >}} года. Админка теперь предупреждает об этом на доменах, где он используется, а в следующем релизе {{< fl "Comentario" >}} поддержка {{< fl "Perspective" >}} будет удалена совсем. Если вы полагаетесь на него для проверки на токсичность, есть смысл перейти на другое расширение.

> [!INFO] В будущем мы вообще планируем отказаться от расширений и заменить их проверкой ИИ-агентами. Чай, XXI век на дворе.


### «Читать дальше»

Порой попадаются комментаторы, склонные к графомании. Не всем понравится трёхстраничный рассказ в комменте, да и ценность его не всегда очевидна.

Поэтому комменты длиннее **300** пикселей теперь по умолчанию укорачиваются при отображении, а скрытая часть становится доступна по кнопке *Читать дальше* ([#196](https://gitlab.com/comentario/comentario/-/issues/196)):

![Укороченный коммент.](https://res.cloudinary.com/yktoo/image/upload/v1797594060/gbkynopk8kxzgo6klskf.png)
{.border .shadow}

Предельная высота задаётся новым атрибутом тега комментариев [`max-comment-height`](https://docs.comentario.app/en/configuration/embedding/comments-tag/max-comment-height/); значение `0` отключает обрезку:

```html
<comentario-comments max-comment-height="500px"></comentario-comments>
```

Если текст длиннее лимита лишь на пару строк, он по-прежнему показываются полностью. Кроме того, коммент раскрывается автоматически, если он открыт по прямой ссылке, только что добавлен, ожидает модерации (для модераторов) или если браузер переходит к его скрытой части (например, кнопкой <kbd>Tab</kbd>).

Бонус: голосование за комментарий больше не перерисовывает его текст, из-за чего раньше закрывались открытые спойлеры.

### Отдельные легальные страницы для домена

Диалог регистрации комментатора содержит ссылки на Условия использования ({{< fl "Terms of Service" >}}) и Политику конфиденциальности ({{< fl "Privacy Policy" >}}), которые до сих пор были одинаковыми для всех доменов на сервере. Это не очень удобно, когда один {{< fl "Comentario" >}} обслуживает сайты разных владельцев. Теперь каждый домен может задать собственные ссылки ([#241](https://gitlab.com/comentario/comentario/-/issues/241)), а для них есть ещё и глобальные значения по умолчанию ([1](https://docs.comentario.app/en/configuration/backend/dynamic/domain.defaults.legal.tosurl/), [2](https://docs.comentario.app/en/configuration/backend/dynamic/domain.defaults.legal.privacypolicyurl/)).

![Настройки собственных страниц у домена.](https://res.cloudinary.com/yktoo/image/upload/v1797594502/s8tfgqrjrlqkdl8c2hih.png)
{.border .shadow}

Сначала берётся собственное значение домена, потом значение по умолчанию и в последнюю очередь — параметр статической конфигурации.

### Метод `logout()`

У тега комментариев появился публичный метод [`logout()`](https://docs.comentario.app/en/configuration/frontend/domain/authentication/sso/non-interactive/#logout-method) ([#200](https://gitlab.com/comentario/comentario/-/issues/200)). Он позволяет сайту с комментами разлогинить {{< fl "Comentario" >}}-пользователя — например, когда тот выходит с сайта, использующего [неинтерактивный SSO](https://docs.comentario.app/en/configuration/frontend/domain/authentication/sso/non-interactive/):

```js
document.querySelector('comentario-comments').logout();
```

### Производительность

Статические файлы теперь рендерятся один раз, кешируются в памяти, сжимаются {{< fl "gzip" >}} и отдаются с правильными заголовками кеширования, а не обрабатываются при каждом запросе. Шрифты переехали в отдельную таблицу стилей, которая вообще не загружается, если задан атрибут [`no-fonts`](https://docs.comentario.app/en/configuration/embedding/comments-tag/no-fonts/) ([#237](https://gitlab.com/comentario/comentario/-/issues/237)).

### Прочие изменения

* Бэкенд: при редактировании комментария правила модерации применяются к новому тексту
* Бэкенд: получить комментарий можно, только если пользователю разрешено его видеть ([#240](https://gitlab.com/comentario/comentario/-/issues/240))
* Бэкенд: письма, отправленные самой системой, записываются в [журнал аудита](https://docs.comentario.app/en/kb/audit-log/)
* Бэкенд: анонимные комментаторы {{< fl "Commento++" >}} с указанным именем мигрируют как анонимные с сохранением имени; исправлена привязка голосования при [миграции из Commento](https://docs.comentario.app/en/installation/migration/commento/) ([#238](https://gitlab.com/comentario/comentario/-/issues/238))
* Админка: исправлено переполнение длинными значениями и текстами комментариев; широкие таблицы комментариев теперь прокручиваются
* Документация: кнопка {{< fl "Copy" >}} у блоков кода, сворачиваемые спойлеры, прокручиваемые таблицы
* Локализация: сербский перевод (латиница) от [Ljuba Ranković](https://gitlab.com/ljubar) ([!78](https://gitlab.com/comentario/comentario/-/merge_requests/78))
* Обновление тулчейна и зависимостей ({{< fl "Node.js" >}} 26, {{< fl "goldmark" >}} v2); за актуальностью зависимостей теперь следит {{< fl "Renovate" >}}.

{{< include-file "/blog/_snippets/_comentario-footer.ru.md" >}}
