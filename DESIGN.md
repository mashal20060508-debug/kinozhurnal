---
version: alpha
name: Киножурнал
description: Тёмный графичный дневник фильмов. Чёрный холст, крупные скруглённые цветные плашки, контурные пилюли и строки с тонкими разделителями.
---

# Киножурнал — DESIGN.md

Статус: действующая визуальная система; код и `src/index.css` соответствуют ей.

## Overview

«Киножурнал» — личный инструмент, но выглядит как графический плакат: чёрный холст,
крупные цветные блоки со скруглением, контурные пилюли и скупой белый текст. Плотная
типографика, высокий контраст, никакой декоративной мишуры: ни фотографий, ни
иллюстраций, ни градиентов.

Характер: графичный, современный, немного «постерный». Цвет здесь — не украшение, а
способ выделить один блок и одно действие. Тёмный фон, светлый текст, три ярких
цвета с жёстко закреплёнными ролями.

Из референса переносятся: чёрный фон, палитра (жёлтый, бирюзовый, розовый,
коралловый), контурные пилюли, строки списка с тонкими разделителями и
пилюлями-метками справа, а также крупные скруглённые плашки.

Из референса не переносятся: логотип, аватар, тексты, фотографии, карточки-промо,
функции и сценарии, макет телефона и фон вокруг него.

Первый референс (тёплая кремово-терракотовая гамма) считается предыдущей итерацией и
больше не используется: он заменён этой системой.

## Colors

Палитра из семи цветов. Несколько ярких цветов разрешены одновременно: они
различают смысл (оценку, действие, предупреждение), а не изображают «один акцент».
Правило «один акцентный цвет» отменено.

- **Canvas (#060000):** чёрный холст всего приложения, шапка, фон между плашками.
- **Surface (#0E0E0E):** тёмная поверхность строк фильмов и нейтральных плашек —
  чуть светлее холста, чтобы блок читался без теней.
- **Surface raised (#161616):** диалоги и поля ввода; следующий уровень тона.
- **Surface hover (#1C1C1C):** подсветка строки или плашки при наведении.
- **Yellow (#FDC800):** жёлтый. Крупные плашки-заявления (пустое состояние,
  важные сообщения), ключевые числа, оценка 5–7, фокусное кольцо.
- **Teal (#21A095):** бирюзовый. Главная кнопка, оценка 8–10, выбранная кнопка
  оценки в форме.
- **Teal hover (#2AB3A6):** наведение на бирюзовую кнопку.
- **Pink (#FE90E6):** розовый. Предупреждающий блок и будущая метка «Любимое»;
  никогда не используется для действий и ошибок.
- **Coral (#E45A4F):** коралловый. Оценка 1–4 и выбранная кнопка оценки в этом
  диапазоне. На коралловом — тёмный текст.
- **White (#FEFEFE):** белый. Текст на тёмном и тонкие контурные линии.
- **On color (#060000):** тёмный текст и иконки на жёлтом, бирюзовом, розовом и
  коралловом.
- **Text (#FFFFFF):** основной текст на чёрном.
- **Text muted (#B0AEAC):** серый для вторичного текста: подписи, метаданные,
  содержимое контурных пилюль.
- **Text dim (#6E6C6A):** служебные подписи и разделители, второстепенные подсказки.
- **Border (#262624):** тонкие границы тёмных плашек и разделителей.
- **Border strong (#4A4A48):** контур контурных пилюль и вторичных кнопок.
- **Error (#FF5C5C):** только текст и граница ошибок; заливка красным запрещена,
  кроме кнопки подтверждения удаления в диалоге.
- **Focus ring (rgba(253, 200, 0, 0.45)):** жёлтый ореол фокуса, производный от
  основного акцента.

### Оценки

Плашка оценки в строке и выбранная кнопка в форме окрашиваются по диапазону:
**1–4 — коралловый**, **5–7 — жёлтый**, **8–10 — бирюзовый**. Текст на всех трёх —
тёмный `#060000`: он даёт достаточный контраст, белый на этих заливках не проходит.

| Фон | Текст | Контраст |
|---|---|---|
| Жёлтый `#FDC800` | `#060000` | 13.3:1 |
| Бирюзовый `#21A095` | `#060000` | 6.5:1 |
| Коралловый `#E45A4F` | `#060000` | 5.8:1 |
| Розовый `#FE90E6` | `#060000` | 10.3:1 |
| Серый `#B0AEAC` на чёрном | — | 8.7:1 |

Цвет по числу возвращает функция `ratingTone()` в `src/lib/films.js`: `low`, `mid`,
`high`.

```yaml
colors:
  canvas: "#060000"
  surface: "#0E0E0E"
  surface-raised: "#161616"
  surface-hover: "#1C1C1C"
  yellow: "#FDC800"
  teal: "#21A095"
  teal-hover: "#2AB3A6"
  pink: "#FE90E6"
  coral: "#E45A4F"
  on-coral: "#060000"
  white: "#FEFEFE"
  on-color: "#060000"
  text: "#FFFFFF"
  text-muted: "#B0AEAC"
  text-dim: "#6E6C6A"
  border: "#262624"
  border-strong: "#4A4A48"
  error: "#FF5C5C"
  focus-ring: "rgba(253, 200, 0, 0.45)"
```

## Typography

Шрифт не меняется: системный гротеск без засечек, без веб-шрифтов. Толщины 300–600,
без 700 и жирнее. Крупные заголовки остаются тонкими, контраст с чёрным даёт размер,
а не вес.

- **Display:** «Киножурнал» — 40px на десктопе, 32px на узком экране, вес 300,
  трекинг −0.02em.
- **Headline:** заголовок строки 18px/500, заголовок диалога 20px/500.
- **Body:** заметка 16px/400, интерфейсный текст 14px/400.
- **Meta:** дата, счётчик, подписи — 13px/400, вторичный серый.
- **Label:** подписи полей 13px/500, кнопки 14px/500.
- **Tag:** метки-пилюли 12px/600, без верхнего регистра.
- **Numeric:** оценки и счётчики — табличные цифры.

Заголовки — без КАПСА, без курсива и подчёркиваний.

```yaml
typography:
  display-lg:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 40px
    fontWeight: 300
    lineHeight: 1.1
    letterSpacing: -0.02em
  display-md:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 32px
    fontWeight: 300
    lineHeight: 1.15
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 18px
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: -0.01em
  headline-md:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 20px
    fontWeight: 500
    lineHeight: 1.3
  body-lg:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  body-md:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  label-lg:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.2
  label-md:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  label-sm:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1
    letterSpacing: 0.01em
  caption:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
```

## Layout

Компоновка из PRD не меняется: одна колонка, шапка, под ней список или пустое
состояние, поверх — модальная форма.

- Холст приложения — чёрный на всю страницу, без светлых зон и без «шторки».
- Шапка — прямо на холсте: заголовок и счётчик слева, главная кнопка справа. На
  узком экране кнопка уходит под заголовок. Внутренние отступы 32px сверху и 24px
  снизу.
- Контейнер — 760px, боковые отступы 20px на узком экране и 32px на широком.
- Список — стопка плашек с зазором 12px; между смысловыми блоками 24px.
- Крупные плашки (строка фильма, пустое состояние) — радиус 24–28px, внутренние
  отступы 20–28px.
- Метки и вторичные кнопки — пилюли высотой 24–40px.
- Ритм — шаг 4px; минимальный зазор между кликабельными элементами 8px.

```yaml
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  "2xl": 32px
  "3xl": 48px
  "4xl": 64px
  container: 760px
  page-x: 20px
  page-x-lg: 32px
  row-padding: 20px
  row-gap: 12px
  section-gap: 24px
  header-padding: 32px
  panel-padding: 28px
```

## Elevation & Depth

Глубина — только за счёт тона и цвета. Тени запрещены полностью: ни `box-shadow`, ни
`drop-shadow`, ни размытие фона.

Иерархия:

1. Чёрный холст.
2. Тёмные плашки `surface` — строки фильмов.
3. `surface-raised` — диалоги и поля ввода.
4. Яркие плашки (жёлтая, розовая, бирюзовая) — акцентный уровень поверх тёмного.
5. Контурные пилюли и 1px границы там, где нужно отделить соседние тёмные плоскости.

Диалог отделяется от холста затемнением `rgba(6, 0, 0, 0.7)` и 1px границей, а не
тенью.

## Shapes

Крупные мягкие скругления у больших плоскостей, средние у полей, полные у пилюль.

- Строка фильма — 24px.
- Пустое состояние, крупная плашка-заявление — 28px.
- Диалог и предупреждающий блок — 20–24px.
- Поля ввода и кнопки выбора оценки — 12px.
- Вторичные кнопки, метки, бейджи — полная пилюля.
- Прямых углов нет ни у одного интерактивного элемента.
- Скругление больше 28px запрещено, кроме пилюль (`full`).

```yaml
rounded:
  sm: 10px
  md: 12px
  lg: 16px
  xl: 20px
  card: 24px
  panel: 28px
  full: 9999px
```

## Components

### Шапка

Чёрная, без рамки и разделителя. Заголовок белый, счётчик — вторичный серый, число в
счётчике жёлтое. Справа одна главная кнопка. На узком экране кнопка переносится под
заголовок.

### Кнопки

- **Главная:** бирюзовая заливка, чёрный текст, пилюля, высота 40px. Ровно одна на
  экран.
- **Вторичная:** прозрачная, 1px контур `border-strong`, белый текст, пилюля.
- **Ghost:** без контура, вторичный серый текст, только для мелких действий.
- **Разрушающая:** прозрачная с красным контуром и красным текстом; красная заливка —
  только у кнопки подтверждения в диалоге удаления.
- **На цветной плашке** главная кнопка инвертируется: чёрная заливка, белый текст.
  Иначе жёлтый на жёлтом или бирюзовый на бирюзовом теряет контраст.

### Метки-пилюли

- **Контурная:** прозрачный фон, 1px граница `border-strong`, серый текст, высота
  24px. Базовый вид метки.
- **Заполненная:** цвет по диапазону оценки — коралловый (1–4), жёлтый (5–7),
  бирюзовый (8–10); тёмный текст, высота 24px. В строке фильма так показывается
  оценка.
- В одной строке — не больше одной заполненной метки.

### Строка фильма

Крупная тёмная плашка 24px: название с годом, дата, заметка в две строки; справа —
метки-пилюли (оценка заполненная, дата или статус контурная); внизу — мелкие
ghost/контурные кнопки «Изменить» и «Удалить». Содержимое строки и кнопки
выравниваются по левому краю колонки, как заголовок «Киножурнал»; справа отступа
нет.

### Оценка 1–10

Десять пилюль-квадратов 32×32px, радиус 12px, зазор 4px. Невыбранные — прозрачные с
1px контуром и серым текстом; выбранная — заливка своего диапазона: коралловая,
жёлтая или бирюзовая, текст тёмный.

### Пустое состояние

Крупная жёлтая плашка 28px с чёрным текстом: заголовок, пояснение и одна главная
кнопка в инвертированном виде (чёрная заливка, белый текст).

### Диалоги

Тёмная панель `surface-raised`, радиус 24px, 1px граница, отступ 24px, без тени.
Заголовок белый, подпись серая. Внизу — вторичная контурная и главная бирюзовая
кнопки.

### Поля ввода

Тёмная заливка `surface-raised`, 1px граница `border`, радиус 12px, высота 40px,
белый текст, серый placeholder. Фокус — жёлтая граница и жёлтый ореол. Ошибка —
красная граница и красный текст 13px под полем.

### Баннеры

- **Предупреждение:** розовая плашка 20px с чёрным текстом.
- **Ошибка:** прозрачная плашка с 1px красной границей и красным текстом.
- Зелёный, голубой и фиолетовый не используются.

```yaml
components:
  header:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.text}"
    padding: "{spacing.header-padding}"
  button-primary:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.on-color}"
    rounded: "{rounded.full}"
    height: 40px
    padding: 12px
    typography: "{typography.label-lg}"
  button-primary-hover:
    backgroundColor: "{colors.teal-hover}"
  button-primary-inverse:
    backgroundColor: "{colors.on-color}"
    textColor: "{colors.text}"
    rounded: "{rounded.full}"
    height: 40px
    padding: 12px
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.full}"
    height: 40px
    padding: 12px
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.full}"
    height: 36px
    padding: 12px
  button-destructive:
    backgroundColor: "transparent"
    textColor: "{colors.error}"
    rounded: "{rounded.full}"
    height: 40px
    padding: 12px
  tag-outline:
    backgroundColor: "transparent"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.full}"
    height: 24px
    padding: 12px
    typography: "{typography.label-sm}"
  badge-rating-low:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.on-coral}"
    rounded: "{rounded.full}"
    height: 24px
    padding: 12px
    typography: "{typography.label-sm}"
  badge-rating-mid:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.on-color}"
    rounded: "{rounded.full}"
    height: 24px
    padding: 12px
    typography: "{typography.label-sm}"
  badge-rating-high:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.on-color}"
    rounded: "{rounded.full}"
    height: 24px
    padding: 12px
    typography: "{typography.label-sm}"
  rating-option:
    backgroundColor: "transparent"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.md}"
    height: 32px
    width: 32px
  rating-option-selected-low:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.on-coral}"
    rounded: "{rounded.md}"
  rating-option-selected-mid:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.on-color}"
    rounded: "{rounded.md}"
  rating-option-selected-high:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.on-color}"
    rounded: "{rounded.md}"
  film-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "{spacing.row-padding}"
  film-row-hover:
    backgroundColor: "{colors.surface-hover}"
  input:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 12px
  dialog:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "{spacing.xl}"
  empty-panel:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.on-color}"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel-padding}"
  alert-warning:
    backgroundColor: "{colors.pink}"
    textColor: "{colors.on-color}"
    rounded: "{rounded.xl}"
    padding: "{spacing.lg}"
  alert-error:
    backgroundColor: "transparent"
    textColor: "{colors.error}"
    rounded: "{rounded.xl}"
    padding: "{spacing.lg}"
  focus-ring:
    backgroundColor: "{colors.focus-ring}"
    rounded: "{rounded.sm}"
```

### Иконки

Только `lucide-react`, линия 1.75px, размеры 16, 20 и 24px. Иконки белые на тёмном,
чёрные на ярких плашках. Никаких эмодзи, цветных и многоцветных иконок. У
иконок-кнопок есть подпись для скринридера.

## Do's and Don'ts

- Do держать чёрный холст на всех экранах приложения.
- Do использовать крупные скруглённые плашки для крупных смысловых блоков.
- Do использовать всю палитру: жёлтый, бирюзовый, розовый, коралловый — у каждого
  своя роль.
- Do красить оценку по диапазону: 1–4 коралловый, 5–7 жёлтый, 8–10 бирюзовый; текст
  тёмный.
- Do оставлять одну главную кнопку на экран — бирюзовую, а на цветной плашке чёрную.
- Do проверять контраст: белый текст на чёрном, чёрный на жёлтом, бирюзовом,
  коралловом и розовом.
- Do оставлять воздух: 20px внутри строки, 12px между строками.
- **Don't** использовать тени любого вида — только плоские заливки и границы.
- **Don't** делать розовый цветом действия, ошибки или ссылки.
- **Don't** заливать больше одной метки в строке или больше одной кнопки на экран.
- **Don't** возвращать светлый холст, кремовые панели и терракотовый акцент.
- **Don't** копировать логотип, аватар, фотографии, тексты и функции референса.
- Don't добавлять градиенты, стекло, размытие фона и декоративные текстуры.
- Don't ставить скругление больше 28px, кроме пилюль.
- Don't использовать вес шрифта 700 и выше, КАПС, курсив и подчёркивания.
- Don't добавлять новые цвета и шрифты вне этих токенов.
- Don't показывать метку «Любимое» до появления функции в PRD.
