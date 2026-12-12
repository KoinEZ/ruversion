import { access, mkdir, writeFile } from 'node:fs/promises'
import { githubDownloads } from './github-downloads.mjs'

const projects = [
  ['forty-five', '.Forty-Five', 2691350, 'Стратегия', 'ready', 'rc241127', 'Бесплатная карточная игра про ковбоев с картами-патронами и необычным дизайном. Доступен русский перевод.', ['Распакуйте архив в папку игры.', 'Подтвердите замену файлов.'], 'Перевод подготовлен для версии игры rc241127.'],
  ['spellbound-and-shelved', 'Spellbound & Shelved', 5097840, 'Медитативная', 'ready', '', 'Гномы собирают книги, разбросанные по библиотеке. Спокойное наблюдение за их работой теперь доступно на русском.', ['Откройте подпапку windows в папке Spellbound & Shelved.', 'Скопируйте в неё содержимое архива с заменой файлов.']],
  ['the-secret-of-tremendous-corporation', 'The Secret of Tremendous Corporation', 380140, 'Приключение', 'ready', '', 'Бесплатный сатирический квест про разработку игр. Русский добавлен отдельным языком через восстановленный лаунчер; в роликах есть русские субтитры.', ['Распакуйте архив в папку игры с заменой файлов, сохранив подпапку portable.', 'В лаунчере игры выберите русский язык.'], 'Русская и английская версии используют отдельные слоты сохранений. Английский прогресс автоматически не переносится в русскую версию.'],
  ['silence-of-the-sleep', 'Silence of the Sleep', 321870, 'Хоррор', 'ready', '1.1', 'Мрачное приключение с русским текстом. Кириллица работает несмотря на ограничения движка — без транслита.', ['Откройте папку игры через Steam → Свойства → Установленные файлы → Обзор.', 'Скопируйте winmm.dll и dialogue_english.ini из архива рядом с sots.exe, подтвердив замену файлов.'], 'Русификатор 1.1, компактная сборка. Для Steam-версии игры под Windows, Build ID 417364.'],
  ['deified', 'Deified', 3623530, 'Стратегия', 'ready', '1.0.1a', 'Пошаговый рогалик про поиск проклятых реликвий. Доступен русский перевод игры.', ['Распакуйте архив и скопируйте папку Deified_Data в папку игры с заменой файлов.', 'Запустите игру и выберите «Русский» в настройках языка.'], 'Для версии игры 1.0.1a (Build 26053212), Windows. Русификатор использует слот английского языка en_US.'],
  ['diaries-of-a-spaceport-janitor', 'Diaries of a Spaceport Janitor', 436500, 'Симулятор', 'ready', '7.6', 'Повседневная жизнь уборщицы инопланетного космопорта. Собирать мусор и разбираться в местных делах теперь проще с русским переводом.', ['Откройте папку игры, в которой находится Diaries_7.6_win_Data.', 'Распакуйте в неё содержимое архива и подтвердите замену файлов.'], 'Для версии игры 7.6 под Windows, Steam.'],
  ['fooles-world', "Foole’s World", 5134970, 'Новелла', 'ready', '', 'Небольшая тест-новелла с приятным визуалом. Теперь и на русском.', ['Распакуйте архив.', 'Скопируйте содержимое в папку игры с заменой файлов.']],
  ['babbdi', 'BABBDI', 2240530, 'Приключение', 'ready', '1.0', 'Затерянный город, странные жители и путь наружу. Сохранена атмосфера оригинала — вместе с его опечатками.', ['Распакуйте архив.', 'Перенесите содержимое в папку с игрой, подтвердив замену файлов.']],
  ['missed-messages', 'missed messages.', 812810, 'Новелла', 'ready', '', 'Тихая история о сообщениях, которые могут изменить всё.', ['Распакуйте архив.', 'Скопируйте содержимое архива в папку с игрой.']],
  ['nowhere-prophet', 'Nowhere Prophet', 681730, 'Стратегия', 'ready', '1.1', 'Проведите свой караван через постапокалипсис. Переведены диалоги, события, карты и интерфейс — 1505 строк.', ['Откройте папку игры через Steam → Свойства → Установленные файлы → Обзор.', 'В подпапке NowhereProphet_Data замените resources.assets файлом из архива.', 'В игре выберите OPTIONS → GAME → LANGUAGE → Русский.']],
  ['virtual-cottage', 'Virtual Cottage', 1369320, 'Медитативная', 'ready', '', 'Маленький уютный дом для больших планов. Переведён интерфейс тихого рабочего пространства.', [], 'В репозитории нет отдельной инструкции по установке. Сверьтесь с файлами внутри архива и публикацией о переводе.'],
  ['lost-in-vivo', 'Lost in Vivo', 963710, 'Хоррор', 'ready', '3.0.3', 'Камерный хоррор от первого лица. Переведены текст и часть текстур; русификатор для Steam 3.0.3.', [], 'Нужно начать новую игру: старые сохранения несовместимы с переведёнными названиями предметов. Если пропал звук, измените громкость в игровом микшере. Инструкция по установке в README не указана.'],
  ['the-letter-horror-visual-novel', 'The Letter', 460430, 'Новелла', 'ready', '2.3.3', 'Семь судеб и одно проклятое письмо. Доработан частичный перевод и переведены оставшиеся главы.', ['Распакуйте архив для вашей версии игры в папку с игрой.', 'Запустите батник установки: он также очищает кэш локализации.', 'В настройках выберите «русский» с маленькой буквы, без пометки BETA.'], 'Машинный перевод с проверкой. Если язык не появился, повторно запустите очистку кэша из архива.'],
  ['beecarbonize', 'Beecarbonize', 2486750, 'Стратегия', 'ready', '1.1', 'Будущее планеты в ваших картах. Переведены меню, карты, события, обучение и энциклопедия — более 6000 слов.', ['Откройте папку игры через Steam → Свойства → Установленные файлы → Обзор.', 'Поместите оба файла из архива в подпапку Beecarbonize_Data с заменой.', 'Запустите игру и выберите язык кнопкой RU.']],
  ['alice-nation', 'Alice Nation', 3755350, 'Приключение', 'ready', '1.0.6', 'Причудливые диалоги и игра слов. Доступны две версии перевода: для 1.0.6 и универсальный рантайм-патч.', ['Выберите архив для версии 1.0.6 или универсальный патч v2.', 'Перенесите файлы из архива в папку с игрой.'], 'В универсальном патче около 90 строк останутся на английском.'],
  ['repel-the-rifts', 'Repel The Rifts', 3686580, 'Стратегия', 'ready', '', 'Защитите свой мир от разломов в этом tower defense рогалике.', [], 'Обновления игры могут сбрасывать перевод. Отдельной инструкции по установке в README нет; проверьте содержимое архива и публикацию о переводе.'],
  ['playable-archive', 'Playable Archive', 5356470, 'Хоррор', 'ready', '', 'Короткий мини-хоррор по мотивам отменённой Paranormal Activity: Threshold.', [], 'Отдельной инструкции по установке в README нет. Проверьте содержимое архива и публикацию о переводе.'],
  ['the-yawhg', 'The Yawhg', 269030, 'Приключение', 'ready', '', 'Шесть недель до катастрофы. Текстовый квест с кооперативом, неожиданными развилками и яркими иллюстрациями.', [], 'Перевод подготовлен для более ранней версии: возможен конфликт с актуальной версией в Steam. Инструкция по установке в README не указана.'],
  ['the-test', 'The Test', 1241510, 'Хоррор', 'ready', '', 'Готовы ответить на несколько вопросов? Первая часть переведена на русский с адаптацией под контекст.', [], 'Отдельной инструкции по установке в README нет. Проверьте содержимое архива и публикацию о переводе.'],
  ['chinese-parents', 'Chinese Parents', 736190, 'Симулятор', 'ready', '1.1', 'История взросления, семейных ожиданий и собственных решений. Переведены основной текст и изображения.', ['Распакуйте содержимое архива в папку игры.', 'Подтвердите замену файлов.']],
  ['sisyphus-reborn', 'Sisyphus Reborn', 517910, 'Приключение', 'ready', '1.0', 'Небольшая история о смысле и бесконечности. Переведены реплики, описания комнат и предметов, а также меню.', ['Распакуйте архив в папку с игрой: шрифты должны находиться рядом с .exe.', 'Запустите файл «Установить русификатор».']],
  ['out-there-somewhere', 'Out There Somewhere', 263980, 'Платформер', 'ready', '', 'Пазл-платформер с портальной пушкой. Переведены диалоги, интерфейс, меню и обучение на русский.', ['Перенесите ots.swf из архива в папку игры или запустите install.bat.', 'В настройках выберите русский язык.'], 'В нескольких строках используется псевдокириллица из-за ограничений внешнего шрифта.'],
  ['fireside-feelings', 'Fireside Feelings', 3583330, 'Медитативная', 'beta', 'BETA', 'Разговоры у костра на вашем языке. Переведены интерфейс и сообщения игроков; русский текст отправляется на английском.', ['Распакуйте архив в папку, желательно без кириллицы в пути.', 'Запустите install.bat — скрипт найдёт игру.', 'У костра подождите 5–10 секунд, затем нажмите ЛКМ или пробел.', 'Чтобы отключить перевод чата, запустите chat_off.bat рядом с .exe.'], 'Бета-версия. Для чата нужен интернет; скорость и доступность перевода зависят от внешних сервисов.'],
  ['seen', 'Seen', 1069740, 'Платформер', 'partial', '0.7', 'История в мире света и тени. Переведена часть игры; работа приостановлена из-за технических ограничений.', ['Запустите install.bat из архива.', 'Либо перенесите файлы в папку игры → MG3 → Content → Paks с заменой.'], 'Перевод не завершён. Часть текста остаётся на английском.'],
  ['psycho-sleuth', 'Psycho-Sleuth', 3432860, 'Новелла', 'archive', '0.15', 'Детективная игра в духе Danganronpa. Доступна архивная бета русского перевода v0.15.', [], 'На GitHub доступна бета v0.15. Финальная версия 1.0 опубликована на Boosty; для скачивания нужен вход. Обновления перевода не планируются; для лицензионной игры рекомендуются другие русификаторы.'],
]
const translatedScreenshots = new Set(['forty-five', 'spellbound-and-shelved', 'the-secret-of-tremendous-corporation', 'silence-of-the-sleep', 'deified', 'diaries-of-a-spaceport-janitor'])

await mkdir('public/images', { recursive: true })
await mkdir('public/fonts', { recursive: true })
await mkdir('src/data', { recursive: true })

async function exists(path) {
  try { await access(path); return true } catch { return false }
}

async function saveAsset(url, path) {
  if (await exists(path)) return
  const urls = url.includes('shared.akamai.steamstatic.com') ? [url, url.replace('shared.akamai', 'shared.fastly')] : [url]
  let failure
  for (const source of urls) {
    try {
      const response = await fetch(source, { signal: AbortSignal.timeout(15000) })
      if (!response.ok) throw new Error(`${response.status}: ${source}`)
      await writeFile(path, new Uint8Array(await response.arrayBuffer()))
      return
    } catch (error) { failure = error }
  }
  throw failure
}

const output = []
for (let i = 0; i < projects.length; i += 4) {
  const batch = await Promise.all(projects.slice(i, i + 4).map(async ([slug, title, appId, genre, status, version, description, installation, note]) => {
    const readmeResponse = await fetch(`https://raw.githubusercontent.com/KoinEZ/${slug}/main/README.md`)
    if (!readmeResponse.ok) throw new Error(`README unavailable: ${slug}`)
    const readme = await readmeResponse.text()
    const downloads = await githubDownloads(slug, readme)
    if (!downloads.length) throw new Error(`Downloads unavailable for ${title}. Existing catalogue preserved.`)
    let image = `/images/${slug}.jpg`
    let screenshot = `/images/${slug}-scene.jpg`
    try {
      if (slug === 'fireside-feelings') {
        const response = await fetch('https://store.steampowered.com/api/storesearch/?term=Fireside%20Feelings&l=english&cc=US')
        const result = await response.json()
        appId = result.items.find(x => x.name === 'Fireside Feelings')?.id || appId
      }
      if (!await exists(`public${image}`)) {
        const response = await fetch(`https://store.steampowered.com/api/appdetails?appids=${appId}&l=english`, { signal: AbortSignal.timeout(15000) })
        const result = await response.json()
        const data = result[appId]?.data
        await saveAsset(data?.header_image || `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appId}/header.jpg`, `public${image}`)
        if (data?.screenshots?.[0] && !translatedScreenshots.has(slug)) await saveAsset(data.screenshots[0].path_full, `public${screenshot}`)
      }
    } catch (error) {
      console.warn(`Artwork: ${slug}: ${error.message}`)
      if (!await exists(`public${image}`)) throw new Error(`Artwork unavailable for ${title}. Existing catalogue preserved.`)
    }
    if (slug === 'fooles-world') {
      screenshot = '/images/fooles-world-scene.jpg'
      await saveAsset('https://raw.githubusercontent.com/KoinEZ/fooles-world/main/screenshot.jpg', `public${screenshot}`)
    }
    if (translatedScreenshots.has(slug)) {
      await saveAsset(`https://raw.githubusercontent.com/KoinEZ/${slug}/main/screenshot.jpg`, `public${screenshot}`)
    }
    if (!await exists(`public${screenshot}`)) screenshot = image
    const postUrl = readme.match(/https:\/\/boosty\.to\/koinez\/posts\/[a-z0-9-]+/)?.[0]
    console.log(`✓ ${title}: ${downloads.length} archive(s)`)
    return { slug, title, appId, genre, status, version, description, installation, note: note || '', downloads, image, screenshot, postUrl, repository: `https://github.com/KoinEZ/${slug}` }
  }))
  output.push(...batch)
}
await writeFile('src/data/games.json', JSON.stringify(output, null, 2) + '\n')

for (const [name, family] of [['golos', 'Golos+Text:wght@400;500;600;700;800;900'], ['literata', 'Literata:ital,wght@0,500;0,600;1,500;1,600'], ['unbounded', 'Unbounded:wght@400;500;600;700;800;900'], ['mono', 'IBM+Plex+Mono:wght@400;500;600']]) {
  const fontDirectories = { golos: 'golostext', literata: 'literata', unbounded: 'unbounded', mono: 'ibmplexmono' }
  await saveAsset(`https://raw.githubusercontent.com/google/fonts/main/ofl/${fontDirectories[name]}/OFL.txt`, `public/fonts/${name}.LICENSE.txt`)
  if (await exists(`public/fonts/${name}.css`)) continue
  const response = await fetch(`https://fonts.googleapis.com/css2?family=${family}&display=swap`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36' },
  })
  let css = await response.text()
  const urls = [...new Set([...css.matchAll(/url\((https:[^)]+)\)/g)].map(x => x[1]))]
  for (let i = 0; i < urls.length; i++) {
    const filename = `${name}-${i}.woff2`
    await saveAsset(urls[i], `public/fonts/${filename}`)
    css = css.replaceAll(urls[i], `./${filename}`)
  }
  await writeFile(`public/fonts/${name}.css`, css)
}
console.log(`Content synced: ${output.length} projects. Fonts saved locally.`)
