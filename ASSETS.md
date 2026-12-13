# Изображения, шрифты и графика

Tim предоставил скриншоты Instagram с названием, оформлением, кадрами обучения и маникюров. [Instagram](https://www.instagram.com/kimberleys.nails/), [Linktree](https://linktr.ee/kimberleysnails) и [BookSolo](https://booksolo.co/kimberleys-nails) использованы для сверки бренда, услуг и переходов. Фотографии из профиля и BookSolo оставлены в первоисточниках. Перед переносом фотографий клиента на рабочий сайт потребуется согласие правообладателей.

Три редакционные иллюстрации созданы встроенным ImageGen. Они подписаны на сайте, не показывают работу, учениц или помещение академии. Pillow использован для экспорта WebP и изображений двух размеров для первого экрана. Фавикон нарисован для демо.

| Файлы | Содержание |
| --- | --- |
| `docs/assets/images/polish.webp`, `polish-small.webp` | Кисть наносит малиновое покрытие |
| `docs/assets/images/efile.webp` | Электрическая пилка и натуральный ноготь |
| `docs/assets/images/swatches.webp` | Образцы прозрачного и плотного покрытия |
| `docs/assets/favicon.png` | Форма ногтевого образца |

Локальные [Instrument Serif](https://github.com/google/fonts/tree/main/ofl/instrumentserif) и [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope) взяты из Google Fonts. Файлы OFL приложены в `docs/assets/fonts/`.

В [OGL Mouse Flowmap](https://oframe.github.io/ogl/examples/mouse-flowmap.html), открытом в Chromium, и [исходнике Flowmap](https://github.com/oframe/ogl/blob/master/src/extras/Flowmap.js) рассмотрен способ сдвига координат текстуры для жидкой деформации. Проект OGL указывает Unlicense в package.json. Статья [Mouse Flowmap Deformation with OGL](https://tympanus.net/codrops/2019/09/25/mouse-flowmap-deformation-with-ogl/) поясняет сдвиг координат через поле скорости. В демо поле перемещения заменено процедурной волной с бликом, формой мениска и мелкими полосами от щетинок. Расчёт идёт в WebGL только на время прохода, с отдельным неподвижным фото. Код библиотеки, текстура примера и фотографии Codrops в сайт не включены.

## Промпты ImageGen

**Gel Polish**

> Use case: ads-marketing
> Asset type: website hero still for a nail academy in Wirral.
> Primary request: One striking photorealistic editorial beauty photograph of a black nitrile gloved nail educator carefully painting one glossy, short squoval natural nail with a raspberry gel-polish brush. Only hands and brush are shown. A client's bare warm-toned hand is resting naturally, angled diagonally across a blush-pink manicure rest; two other neatly polished short nails visible beside the active one. Crop the gloved hand into the upper right, brush angled downward toward the centre where it meets the nail. The result should be anatomically excellent, tactile and plausible in a real manicure studio, with brush hairs visibly contacting the nail. Pink monochrome set with warm soft blush background, raspberry polish, near-black glove, subtle hard window highlights and a little fine analog grain. Editorial campaign quality, intimate 85mm macro, saturated pinks and rich dark tonal range. Landscape 4:3, the visual centre of action sits near the middle for a square crop. Clean frame, no text, no logo, no watermark, no nail bottles, no extra fingers, no abstract liquid, no faces.

**E-File**

> Use case: photorealistic-natural. Asset type: secondary photo for an editorial British nail-education concept. A tactile close-up at a pale blush studio manicure bench, one black nitrile gloved hand is holding a slim professional brushed-silver electric nail file handpiece, positioned carefully just above a single short blush-pink nail on another person's naturally resting hand. Show the file from the side and keep its tip delicately separated from the nail. Two human hands only, realistic anatomy; a few other naturally positioned short fingers visible. Deep burgundy terry towel, a glint of sunlight, no distraction. Match the polished look of a premium magazine campaign, rich true blacks, pale rose highlights with a raspberry note, gentle film grain, photo not CGI. Tightly framed portrait 4:5, focus on implement and technique, no faces, no typography, no brand, no watermarks.

**BIAB**

> Use case: product-mockup. Asset type: website still life for a nail appointment guide. Create a single photorealistic vertical 4:5 macro beauty still life of exactly two professional nail colour swatch sticks laid diagonally side by side, pointing to the upper left, on a smooth dusty peach studio surface. The swatch sticks have realistic short rounded squoval artificial demonstration tips, one coated with translucent sheer blush builder gel, the other coated with glossy opaque raspberry gel colour. Semi-transparent milky acrylic handles, each long handle extends down-right with tips towards upper left. Strong diagonal window shadows and elegant daylight, premium editorial print campaign with subtle film grain, pale salmon and warm raspberry, true specular highlights. Keep the two samples fully visible and easy to distinguish. No hands, no nail polish bottles, no logos, no text, no labels, no borders.
