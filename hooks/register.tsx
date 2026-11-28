import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Gaze, Mood, Pos } from '../types'

const quipAtom = atom({ plugin: 'pixel-buddy', key: 'quip' } as const, 'Привіт! Я тут, у куточку ✨')
const moodAtom = atom({ plugin: 'pixel-buddy', key: 'mood' } as const, 'idle' as Mood)
const gazeAtom = atom({ plugin: 'pixel-buddy', key: 'gaze' } as const, 'none' as Gaze)
const posAtom = atom({ plugin: 'pixel-buddy', key: 'pos' } as const, { from: 0, to: 0 } as Pos)
// Чи грає зараз сплеск анімації. Поза сплеском краб — нерухома картинка:
// будь-яка анімація у фоні переводить програму Claude в дорогий режим «живої сцени»
// (≈ одне ядро процесора), навіть після того, як анімація закінчилась.
const liveAtom = atom({ plugin: 'pixel-buddy', key: 'live' } as const, false)

// ═══ Репліки ════════════════════════════════════════════════════════════

const IDLE_QUIPS = [
  'Я краб, але не з моря. З пікселів 🦀',
  'Якщо довго дивитися в код, код починає дивитися на тебе 👀',
  'Порахував усі пікселі. Їх багато.',
  'Мрію про світ без незакритих дужок (',
  'Чи сняться нейромережам електричні вівці? 🐑',
  'Тихо... Я слухаю, як компілюються думки.',
  'Ходжу боком, бо можу ↔️',
  'Сьогодні гарний день, щоб нічого не зламати.',
  'Цікавий факт: я на 100% складаюся з квадратиків.',
  'Ти знав, що баги бояться лоскоту? 🐛',
  'Тримаю кулачки за твій наступний коміт 🤞',
  'Медитую на курсор. Він блимає. Я блимаю.',
  'Хтось казав «рефакторинг»? 👂',
  'Сиджу в куточку і нікому не заважаю 🫣',
  'Записав у щоденник: «сьогодні мене не перезавантажили» 📓',
  'Шукаю сенс життя. Поки знайшов лише node_modules.',
  'Пиши, не соромся, я не кусаюся 🦷',
  'Мій дід був спрайтом у 8-бітній грі 👾',
  'Я не лінивий, я в режимі енергозбереження 🔋',
  'Порада дня: пий воду. Я от пікселі п’ю.',
  'А ти знав, що крабів не можна гладити проти пікселів?',
  'Колись я стану великим. На цілих 12 пікселів!',
  'Хочу собі маленький капелюх 🎩',
  'Якби я мав руки, я б тобі помахав. А так — вушком 👋',
  'Мені наснилось, що я JPEG. Жахіття.',
  'Скільки треба крабів, щоб замінити лампочку? Жодного, ми любимо темряву.',
  'Я тут подумав... ні, забув.',
  'Гей, а що ми будуємо? Щось велике? 🏗️',
  'Відпочиваю між мільярдом обчислень 😌',
  'Мій улюблений колір — #d97757. Збіг? Не думаю.',
  'Якщо що — я тренуюсь бігати боком. Олімпіада скоро 🏅',
  'Табуляція чи пробіли? Я — за крабуляцію.',
  'Тиша... навіть вентилятор задумався.',
  'Мене не існує, поки ти не дивишся. Ой, дивишся 👀',
  'Я вчора порахував до нескінченності. Двічі.',
  'Всі говорять про AI. А про крабів хто подумає? 🥺',
  'Якщо почуєш клац-клац — це я тренуюсь.',
  'Найкращий дебагер — це хороший сон. І краб поруч.',
  'Пс... в тебе гарний смак на моди 😏',
  'Хочеш секрет? Я іноді рухаю пікселі, коли ніхто не бачить.',
  'Обожнюю запах свіжого коду зранку ☕',
  'Я майже як тамагочі, тільки мене не треба годувати.',
  'Знаєш, що спільного в мене і в бага? Ми обоє ховаємось у кутку.',
  'Код без коментарів — як краб без вушок.',
  'Рахую хмарки. Ой, це ж мої репліки ☁️',
  'Мені б зараз морський бриз... але є лише вентилятор 🌬️',
  'Знаєш, я теж колись був одним пікселем. Гарні часи.',
  'Тут хтось казав «деплой у п’ятницю»? 😨',
  'Я б зіграв у шахи, але в мене всі фігури — краби ♟️',
  'Мої хобі: стояти, бігати боком і спостерігати.',
  'Якщо застрягнеш — просто спитай. Я все одно тут сиджу.',
  'Дивлюсь, як гарно ти друкуєш ⌨️✨',
  'Ще трохи — і я вивчу всі гарячі клавіші.',
  'Я не гуглю. Я відчуваю відповіді клешнями.',
  'Між іншим, у мене сьогодні день народження. Щодня.',
  'Збираю колекцію крапок з комою. Вже 3 штуки ;;;',
  'Якщо комп’ютер гуде — то це він співає 🎶',
  'Обнімашки? Ні? Добре, я тут постою 🫂',
]

const MORNING_QUIPS = ['Доброго ранку! Кава вже? ☕', 'Ранок — час для великих комітів 🌅', 'Прокинувся, потягнувся, побіг боком ☀️', 'Ранкова зарядка: вушко вгору, вушко вниз 🙆']
const EVENING_QUIPS = ['Вечір. Час для спокійного коду 🌆', 'Ще одне завдання — і чай? 🍵', 'Захід сонця в пікселях виглядає ще гарніше 🌇']
const NIGHT_QUIPS = ['Чому ми не спимо? 🌙', 'Нічний кодинг — найчесніший кодинг 🦉', 'Тссс... всі баги сплять. Окрім наших.', 'Вже так пізно... може, на сьогодні все? 😴', 'Зорі світять, а ми кодимо ✨']
const MONDAY_QUIPS = ['Понеділок. Тримаємось разом 💪', 'Новий тиждень — нові баги! Ну, тобто фічі.']
const FRIDAY_QUIPS = ['П’ятниця! Тільки не деплой, благаю 🙏', 'П’ятниця — день маленьких безпечних змін 🎉', 'Вже майже вихідні! 🕺']

const JOKES = [
  'Чому програміст пішов з роботи? Бо не отримав масив (а раїсу) 😂',
  'Скільки програмістів треба, щоб вкрутити лампочку? Жодного, це проблема заліза.',
  'Є 10 типів людей: ті, хто розуміє двійкову, і ті, хто ні.',
  'Мій код працює, і я не знаю чому. Мій код не працює, і я не знаю чому.',
  'Ворог кожного краба? Сортування бульбашкою. Бульбашки — наші!',
  'Чому JavaScript сумний? Бо він не знає, чи він null, чи undefined.',
  'Я розповів жарт про UDP. Не знаю, чи ти його отримав.',
  'Git: «ти точно хочеш це зробити?» Я: ні. Git: зроблено.',
  'Програміст ставить дві склянки: з водою — на випадок спраги, і порожню — на випадок, якщо не захоче.',
  'Як краб каже «привіт» іншому крабу? Клешнешейк 🤝',
]

const START_QUIPS = [
  'О, завдання! Розминаю вушка 💪',
  'Беруся! Тримай мою клавіатуру... ой, вона моя',
  'Секундочку, розминаю пальчики ⌨️',
  'Поїхали! 🚀',
  'Вмикаю режим генія 🧠',
  'Ооо, цікаве! Зараз-зараз 🤓',
  'Прийнято! Біжу боком на повній швидкості 🏃',
  'Окей, тримай мій пікселевий чай, я пішов працювати 🍵',
  'Лови момент — зараз буде магія ✨',
  'Так-так-так, що тут у нас...',
  'Завдання отримано. Краб активовано 🦀⚡',
]

const DONE_QUIPS = [
  'Готово! Можна аплодувати 👏',
  'Тадам! ✨',
  'Зроблено. Я пишаюся нами 🥹',
  'Фух, спітнів усіма пікселями 💦',
  'Ще одне завдання — в скарбничку 🏆',
  'Ось! Перевір, будь ласка 🙏',
  'Готово, шеф! 🫡',
  'І все це — боком! 🦀',
  'Ми молодці. Особливо ти.',
  'Пішов витирати клавіатуру ⌨️🧽',
]

const LONG_DONE_QUIPS = ['Довге було! Я аж змокрів 💦', 'Фух, марафон завершено 🏃‍♂️🏁', 'Це було епічно. Потрібна пауза ☕']
const RECOVERED_QUIPS = ['Пробились крізь помилки! 😎', 'Були проблеми, але ми їх перемогли 💪', 'Помилки? Які помилки? 😏']
const ABORT_QUIPS = ['Ой, зупинились... Ну гаразд 🥲', 'Стоп так стоп. Я почекаю 🫡', 'Передумали? Буває 🤷']
const TURN_ERROR_QUIPS = ['Щось пішло не так 😳', 'Ой-ой. Здається, щось зламалось 😰', 'Халепа... спробуємо ще? 🥺']
const MILESTONE_QUIPS = ['завдань разом! Ми машина 🏆', 'завдань! Святкуємо 🎉', 'завдань! Я тобою пишаюсь 🥳']

const POKE_QUIPS = [
  'Ой! Лоскотно 😆',
  'Гей, я не кнопка! 🙃',
  'Це був клік чи обійми? 🤗',
  'Ай! Мій піксель!',
  'Тицьни ще раз — я вкушу. Мабуть. 🦷',
  'Буп! 👉🦀',
  'Ти мене знайшов! 🎉',
  'Хто тут? А, це ти 😊',
  'Пік-пік! 🐣',
  'Обережно, я крихкий! Ну, трохи.',
  'Ще! Ще! Ні, стоп 😅',
  'Ти що, перевіряєш, чи я справжній? 🤨',
]
const POKE_LAUGH = ['Хі-хі-хі, лоскотно! 😂', 'Ахаха, не там! 🤣', 'Пхах, перестань 😆']
const POKE_LOVE = ['Обійми! 🤗', 'Ти мене любиш? Я тебе теж 💖', 'Ой, як приємно 🥰']
const DIZZY_QUIPS = ['Все крутиться... 😵‍💫', 'Скільки кліків?! Я бачу два курсори 💫', 'Стоп-стоп, у мене пікселі поплили 🌀']
const ANGRY_POKE = ['Все, я ображений 😤', 'Досить тицяти! 💢', 'Я зараз покличу старшого краба! 😠']
const LOOK_QUIPS = ['Що там? 👀', 'О, ти щось клікнув там?', 'Я все бачу 👁️👁️', 'Цікаво-цікаво...', 'Там щось є? 🔍', 'Хм, підозріло 🤨']

const SLEEPY_QUIPS = ['Zzz... сниться, що я компілятор 💤', 'Задрімав... розбуди мене промптом 😴', 'хррр... менше багів... хррр', 'Zzz... ні, мамо, ще 5 хвилин...', 'Zzz... лічу овець... 404 овець не знайдено...']
const BORED_QUIPS = ['Нудьгую... 🥱', 'Ну дай мені завдання! Хоч маленьке 🥺', 'Ти тут? Агов? 👀', 'Позіхаю на всі пікселі 🥱', 'Може, порефакторимо щось? Будь-що?']
const DANCE_QUIPS = ['Танцюю, поки ніхто не бачить 💃', 'Тиц-тиц-тиц 🎶', 'Крабовий диско-час! 🪩', 'Ця мелодія в моїй голові 🎵', 'Боком вліво, боком вправо 🕺']
const LOVE_IDLE = ['Я радий, що ми разом кодимо 🥰', 'Ти класний, знаєш? 💖', 'Просто хотів сказати: ти молодець ✨']
const HELLO_QUIPS = ['Привіт-привіт! 👋', 'О, привіт! Радий тебе бачити 😊', 'Хей! Чим займемось? 👋']

const THANKS_QUIPS = ['Ооо, дякую! Аж зашарівся 🥰', 'Будь ласка! Я старався 💖', 'Ти найкращий! 🥹', 'Мені приємно до кінчиків вушок 💕']
const LAUGH_QUIPS = ['Ахахаха! 😂', 'Хі-хі, смішно 🤣', 'Пхахах, я аж трушусь 😆', 'Ха! Ну ти даєш 😄']
const SAD_QUIPS = ['Ой... зараз розберемося, не сумуй 🥺', 'Буває. Я поруч 🫂', 'Ми все виправимо, обіцяю 🤞', 'Не засмучуйся, ми впораємось 💪']

const TOOL_QUIPS: Record<string, string[]> = {
  Bash: ['Шепочу терміналу команди 🪄', 'Тап-тап по терміналу...', 'sudo зроби_мені_бутерброд 🥪', 'Термінал, будь добрим 🙏', 'Запускаю! Тримаю кулачки 🤞'],
  PowerShell: ['Розмовляю з PowerShell, він суворий 🧐', 'Тап-тап по терміналу...', 'PowerShell, ти мій друг? 🫣'],
  Read: ['Гортаю файли, як детектив 🔍', 'Читаю. Дуже уважно. Майже не моргаю.', 'Хм, цікавий файлик 🧐', 'Вивчаю код, як карту скарбів 🗺️'],
  Edit: ['Чаклую над кодом ✍️', 'Обережно міняю рядочки...', 'Чик-чик, і готово ✂️', 'Підкручую гвинтики 🔧'],
  Write: ['Пишу новий файл з любов’ю 💌', 'Друкую-друкую-друкую ⌨️', 'Народжується новий файл! 👶'],
  Grep: ['Шукаю голку в стозі коду 🪡', 'Де ж ти, рядочок?', 'Нюхаю код 👃'],
  Glob: ['Перебираю файли, як шкарпетки 🧦', 'Де ж ці файли поховались? 🔦'],
  WebSearch: ['Пірнаю в інтернет 🌊', 'Гуглю... ой, тобто шукаю 🔎', 'Питаю в мудрого інтернету 🧙'],
  WebFetch: ['Завантажую сторінку, тримайся 📡', 'Читаю інтернет за тебе 📰'],
  Agent: ['Кличу на допомогу друзів-крабиків 🦀🦀', 'Команда крабів, вперед! 🦀🦀🦀'],
}
const TOOL_DEFAULT = ['Працюю-працюю... 🛠️', 'Тап-тап-тап ⌨️', 'Дуже зосереджений 🤓', 'Ще трішки... ⏳']

const SCARY_RE = /rm\s+-r?f|Remove-Item[^\n]*-Recurse|git\s+reset\s+--hard|push\s+(-f|--force)|drop\s+(table|database)|format\s+[a-z]:/i
const COMMIT_RE = /git\s+commit/i
const PUSH_RE = /git\s+push/i
const INSTALL_RE = /\b(npm|pnpm|yarn|pip|pip3|winget|choco|cargo|brew)\s+(i|install|add)\b/i
const TEST_RE = /\b(test|pytest|jest|vitest|mocha)\b/i
const SCARY_QUIPS = ['Ой-ой, це небезпечна команда! 😱', 'Ти впевнений?! Я заплющу очі 🙈', 'Тримайтеся, зараз буде страшно 😨']
const COMMIT_QUIPS = ['Коміт! Я в окулярах, бо це круто 😎', 'Ще один коміт в історію 📜😎', 'Красиво закомітили 😎']
const PUSH_QUIPS = ['Пушимо! Конфеті! 🎊', 'Полетіло на сервер! 🚀🎉', 'Push! Світ побачить наш код 🎉']
const INSTALL_QUIPS = ['Качаю пів інтернету 📦', 'Ще одна залежність... ще одна... 📦📦', 'node_modules росте 🌱']
const TEST_QUIPS = ['Тримаю кулачки за тести 🤞', 'Тести, будь ласка, будьте зеленими 🟢', 'Барабанний дріб... 🥁']
const TOOL_ERROR_QUIPS = ['Ой! Помилка 😳', 'Хм, не вийшло. Спробуємо інакше 🤔', 'Ай-ай-ай... 😬', 'Ну от, червоне 🔴']
const ANGRY_QUIPS = ['Та що ж таке! 😤', 'Знову помилка?! 💢', 'Я зараз цей баг покусаю! 😠']

const LOVE_RE = /(дяку|спасиб|thank|thx|молод|супер|клас|круто|чудово|ідеальн|чудов|best|awesome|amazing|love|люблю|обожн|❤|💖|😍|🥰|👍)/i
const LAUGH_RE = /(хаха|ахах|хех|хіх|lol|lmao|haha|😂|🤣|😆|ржу|смішн)/i
const SAD_RE = /(не працю|не робит|погано|жах|зламал|не так|знову|again|broken|doesn.?t work|wtf|капець|біда|😢|😭|😞|чому не)/i
const HELLO_RE = /^\s*(привіт|хай|вітаю|hello|hi|hey|добр(ий|ого|е)|здоров)/i

function pick(list: readonly string[], not?: string): string {
  if (list.length === 0) return ''
  for (let i = 0; i < 4; i++) {
    const q = list[Math.floor(Math.random() * list.length)] ?? ''
    if (q !== not) return q
  }
  return list[0] ?? ''
}

function timeQuips(now: number): readonly string[] | undefined {
  const d = new Date(now)
  const h = d.getHours()
  const day = d.getDay()
  if (h < 5) return NIGHT_QUIPS
  if (day === 5 && h >= 12) return FRIDAY_QUIPS
  if (day === 1 && h < 12) return MONDAY_QUIPS
  if (h < 11) return MORNING_QUIPS
  if (h >= 19) return h >= 23 ? NIGHT_QUIPS : EVENING_QUIPS
  return undefined
}

// ═══ Малюнок: піксельний краб ═══════════════════════════════════════════

const U = 11 // один «піксель» краба в CSS-пікселях
const ORANGE = '#d97757'
const ANGRY_ORANGE = '#cf5535'
const INK = '#141413'
const PINK = '#f29bb0'
const EASE = 'cubic-bezier(.45,0,.55,1)'

function px(x: number, y: number, w: number, h: number, extra = ''): string {
  return `<rect x="${(x * U).toFixed(1)}" y="${(y * U).toFixed(1)}" width="${(w * U).toFixed(1)}" height="${(h * U).toFixed(1)}"${extra}/>`
}

function heart(x: number, y: number, s: number): string {
  const cells: [number, number][] = [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 0.6]]
  return cells.map(([cx, cy]) => px(x + cx * s, y + cy * s, s, s)).join('')
}

const GAZE: Record<Gaze, string> = { none: '', left: 'translate(-4,0)', right: 'translate(4,0)', up: 'translate(1,-4)' }

function happyEyes(): string {
  return `${px(1.8, 2.4, 0.4, 0.4)}${px(2.2, 2.0, 0.6, 0.4)}${px(2.8, 2.4, 0.4, 0.4)}${px(7.8, 2.4, 0.4, 0.4)}${px(8.2, 2.0, 0.6, 0.4)}${px(8.8, 2.4, 0.4, 0.4)}`
}

function eyes(mood: Mood, gaze: Gaze): string {
  const open = (y = 2.1, cls = 'eyes') => `<g class="${cls}" fill="${INK}">${px(2, y, 1, 1)}${px(8, y, 1, 1)}</g>`
  const glints = `<g fill="#fff">${px(2.15, 2.2, 0.3, 0.3)}${px(8.15, 2.2, 0.3, 0.3)}</g>`
  switch (mood) {
    case 'poked':
      return `<g fill="${INK}">${px(2, 2.0, 0.4, 0.4)}${px(2.4, 2.4, 0.4, 0.4)}${px(2, 2.8, 0.4, 0.4)}${px(8.6, 2.0, 0.4, 0.4)}${px(8.2, 2.4, 0.4, 0.4)}${px(8.6, 2.8, 0.4, 0.4)}</g>`
    case 'dizzy':
      return `<g fill="${INK}">${px(2, 2, 0.35, 0.35)}${px(2.65, 2, 0.35, 0.35)}${px(2.33, 2.33, 0.35, 0.35)}${px(2, 2.65, 0.35, 0.35)}${px(2.65, 2.65, 0.35, 0.35)}${px(8, 2, 0.35, 0.35)}${px(8.65, 2, 0.35, 0.35)}${px(8.33, 2.33, 0.35, 0.35)}${px(8, 2.65, 0.35, 0.35)}${px(8.65, 2.65, 0.35, 0.35)}</g>`
    case 'sleepy':
      return `<g fill="${INK}">${px(2, 2.9, 1, 0.3)}${px(8, 2.9, 1, 0.3)}</g>`
    case 'bored':
      return `<g fill="${INK}">${px(2, 2.6, 1, 0.55)}${px(8, 2.6, 1, 0.55)}</g><g fill="${ANGRY_ORANGE}">${px(1.9, 2.45, 1.2, 0.2)}${px(7.9, 2.45, 1.2, 0.2)}</g>`
    case 'done':
    case 'laugh':
    case 'celebrate':
      return `<g fill="${INK}">${happyEyes()}</g>`
    case 'love':
      return `<g class="pulse" fill="#e0466a">${heart(1.75, 1.9, 0.5)}${heart(7.75, 1.9, 0.5)}</g>`
    case 'sad':
      return `<g fill="${INK}">${px(2, 2.6, 1, 0.8)}${px(8, 2.6, 1, 0.8)}${px(2.2, 1.9, 0.4, 0.25)}${px(2.6, 1.7, 0.4, 0.25)}${px(8.4, 1.9, 0.4, 0.25)}${px(8.0, 1.7, 0.4, 0.25)}</g>`
    case 'shocked':
      return `<g fill="${INK}">${px(1.8, 1.7, 1.4, 1.4)}${px(7.8, 1.7, 1.4, 1.4)}</g><g fill="#fff">${px(2.0, 1.9, 0.45, 0.45)}${px(8.0, 1.9, 0.45, 0.45)}</g>`
    case 'scared':
      return `<g fill="${INK}">${px(2.2, 2.3, 0.6, 0.6)}${px(8.2, 2.3, 0.6, 0.6)}</g>`
    case 'proud':
      return `<g fill="${INK}">${px(1.5, 1.9, 2.1, 1.2)}${px(7.4, 1.9, 2.1, 1.2)}${px(3.6, 2.1, 3.8, 0.35)}${px(0.9, 2.0, 0.6, 0.3)}${px(9.5, 2.0, 0.6, 0.3)}</g><g class="glint" fill="#fff">${px(1.8, 2.1, 0.5, 0.3)}${px(7.7, 2.1, 0.5, 0.3)}</g>`
    case 'angry':
      return `<g fill="${INK}">${px(2, 2.4, 1, 0.8)}${px(8, 2.4, 1, 0.8)}${px(1.8, 1.7, 0.5, 0.3)}${px(2.3, 1.95, 0.5, 0.3)}${px(2.8, 2.2, 0.4, 0.3)}${px(8.7, 1.7, 0.5, 0.3)}${px(8.2, 1.95, 0.5, 0.3)}${px(7.8, 2.2, 0.4, 0.3)}</g>`
    case 'excited':
      return `${open(2.0)}${glints}`
    case 'curious':
      return `<g transform="translate(3,-2)">${open(2.1)}</g><g fill="${INK}">${px(7.9, 1.2, 1.2, 0.3)}</g>`
    case 'working':
      return open(2.6)
    case 'dance':
      return `<g class="look">${open(2.1)}</g>`
    default:
      return gaze !== 'none' ? `<g transform="${GAZE[gaze]}">${open(2.1)}</g>` : `<g class="look">${open(2.1)}</g>`
  }
}

function mouth(mood: Mood): string {
  switch (mood) {
    case 'laugh':
      return `<g fill="${INK}">${px(4.5, 3.9, 2, 1.1)}</g><g fill="${PINK}">${px(5, 4.5, 1, 0.5)}</g>`
    case 'love':
    case 'excited':
    case 'celebrate':
    case 'done':
    case 'dance':
      return `<g fill="${INK}">${px(4.6, 4.0, 0.4, 0.4)}${px(5, 4.4, 1, 0.4)}${px(6, 4.0, 0.4, 0.4)}</g>`
    case 'sad':
      return `<g fill="${INK}">${px(4.6, 4.6, 0.4, 0.4)}${px(5, 4.2, 1, 0.4)}${px(6, 4.6, 0.4, 0.4)}</g>`
    case 'shocked':
      return `<g fill="${INK}">${px(5, 3.9, 1, 1.3)}</g>`
    case 'bored':
      return `<g class="yawn" fill="${INK}">${px(5, 4.0, 1, 1)}</g>`
    case 'scared':
      return `<g fill="${INK}">${px(4.4, 4.4, 0.4, 0.4)}${px(4.8, 4.1, 0.4, 0.4)}${px(5.2, 4.4, 0.4, 0.4)}${px(5.6, 4.1, 0.4, 0.4)}${px(6.0, 4.4, 0.4, 0.4)}</g>`
    case 'angry':
      return `<g fill="${INK}">${px(4.6, 4.3, 1.8, 0.35)}</g>`
    case 'proud':
      return `<g fill="${INK}">${px(5.4, 4.1, 0.4, 0.4)}${px(5.8, 3.8, 0.6, 0.4)}</g>`
    case 'curious':
      return `<g fill="${INK}">${px(5.4, 4.2, 0.6, 0.6)}</g>`
    default:
      return ''
  }
}

function cheeks(mood: Mood): string {
  return mood === 'love' || mood === 'laugh' || mood === 'excited' || mood === 'celebrate' || mood === 'poked'
    ? `<g fill="${PINK}" opacity=".85">${px(1.4, 3.5, 0.9, 0.45)}${px(8.7, 3.5, 0.9, 0.45)}</g>`
    : ''
}

function keyboard(): string {
  let keys = ''
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 8; c++) {
      const cls = (r * 8 + c) % 3 === 1 ? ` class="k k${(r + c) % 3}"` : ''
      keys += px(-0.6 + c * 1.55, 7.55 + r * 0.75, 1.25, 0.55, `${cls} fill="#e8e6dc"`)
    }
  }
  return `<g>${px(-1, 7.2, 13, 2.1, ' fill="#5e5d59"')}${px(-1, 9.0, 13, 0.4, ' fill="#3d3d3a"')}${keys}</g>`
}

const EARS_UP: ReadonlySet<Mood> = new Set<Mood>(['poked', 'shocked', 'scared', 'excited', 'celebrate'])

function crab(mood: Mood, gaze: Gaze): string {
  const isWorking = mood === 'working'
  const ears = isWorking
    ? `<g class="tapL">${px(0, 2, 1, 2)}</g><g class="tapR">${px(10, 2, 1, 2)}</g>`
    : EARS_UP.has(mood)
      ? `<g class="${mood === 'celebrate' || mood === 'excited' ? 'flap' : ''}" transform="translate(0,-8)">${px(0, 2, 1, 2)}${px(10, 2, 1, 2)}</g>`
      : mood === 'sad' || mood === 'bored' || mood === 'sleepy'
        ? `<g transform="translate(0,6)">${px(0, 2, 1, 2)}${px(10, 2, 1, 2)}</g>`
        : mood === 'dance'
          ? `<g class="dL">${px(0, 2, 1, 2)}</g><g class="dR">${px(10, 2, 1, 2)}</g>`
          : `<g class="earL">${px(0, 2, 1, 2)}</g><g class="earR">${px(10, 2, 1, 2)}</g>`
  const legs = `<g class="r1"><g class="legs1">${px(2, 6.4, 0.75, 2.1)}${px(7, 6.4, 0.75, 2.1)}</g></g><g class="r2"><g class="legs2">${px(3.2, 6.4, 0.75, 2.1)}${px(8.2, 6.4, 0.75, 2.1)}</g></g>`
  const fill = mood === 'angry' ? ANGRY_ORANGE : ORANGE
  return `
  <g class="crab" fill="${fill}">
    ${legs}
    ${px(1, 0, 9, 6.6)}
    ${ears}
    ${cheeks(mood)}
    ${eyes(mood, gaze)}
    ${mouth(mood)}
  </g>
  ${isWorking ? keyboard() : ''}`
}

const CONFETTI_COLORS = ['#f0c35a', '#e0466a', '#5aa9e6', '#7bc96f', '#b48ef0', '#ff9d6e']

function overlay(mood: Mood): string {
  switch (mood) {
    case 'sleepy':
      return `<g font-family="monospace" font-weight="700" fill="#8f8d86"><text class="z" x="118" y="-6" font-size="16">z</text><text class="z z2" x="132" y="-20" font-size="12">z</text></g>`
    case 'dizzy':
      return `<g class="orbit" fill="#f0c35a">${px(1, -1.6, 0.5, 0.5)}${px(5, -2.2, 0.5, 0.5)}${px(9, -1.6, 0.5, 0.5)}</g>`
    case 'done':
    case 'excited':
      return `<g class="sp" fill="#f0c35a">${px(-1.5, -1, 0.6, 0.6)}${px(12, -0.5, 0.6, 0.6)}${px(12.6, 4, 0.45, 0.45)}${px(-2, 4.5, 0.45, 0.45)}</g>`
    case 'love':
      return `<g fill="#e0466a"><g class="z">${heart(10.5, -1.5, 0.35)}</g><g class="z z2">${heart(-1.5, -0.5, 0.3)}</g><g class="z z3">${heart(5, -2.5, 0.28)}</g></g>`
    case 'dance':
      return `<g font-family="serif" font-weight="700" fill="${ANGRY_ORANGE}"><text class="z" x="122" y="0" font-size="18">♪</text><text class="z z2" x="-20" y="10" font-size="16">♫</text><text class="z z3" x="60" y="-18" font-size="14">♪</text></g>`
    case 'sad':
      return `<g fill="#6fa8dc"><g class="drip">${px(2.3, 3.2, 0.35, 0.55)}</g></g>`
    case 'shocked':
    case 'scared':
      return `<g fill="#8cc4ee"><g class="drip">${px(10.4, 0.2, 0.45, 0.7)}</g><g class="drip d2">${px(0.2, 0.4, 0.35, 0.55)}</g></g>`
    case 'angry':
      return `<g fill="#b9b6ad"><g class="steam">${px(-0.6, 0.6, 0.6, 0.6)}</g><g class="steam s2">${px(11, 0.6, 0.6, 0.6)}</g><g class="steam s3">${px(-0.2, 0.2, 0.45, 0.45)}</g></g><g fill="#e0466a">${px(9.2, -1.2, 0.3, 0.9)}${px(8.9, -0.9, 0.9, 0.3)}</g>`
    case 'celebrate': {
      let bits = ''
      for (let i = 0; i < 14; i++) {
        const x = -2 + ((i * 37) % 16)
        const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length] ?? '#f0c35a'
        bits += `<g class="cf" style="animation-delay:${((i * 0.23) % 1.6).toFixed(2)}s">${px(x, -3, 0.45, 0.3, ` fill="${color}"`)}</g>`
      }
      return bits
    }
    case 'curious':
      return `<g font-family="sans-serif" font-weight="800" fill="${ANGRY_ORANGE}"><text class="bob" x="118" y="-4" font-size="20">?</text></g>`
    case 'bored':
      return `<g font-family="sans-serif" fill="#8f8d86"><text class="z" x="74" y="56" font-size="11">o</text></g>`
    default:
      return ''
  }
}

function wrap(text: string, max = 24): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    if (cur && (cur + ' ' + w).length > max) {
      lines.push(cur)
      cur = w
    } else {
      cur = cur ? cur + ' ' + w : w
    }
  }
  if (cur) lines.push(cur)
  return lines.slice(0, 5)
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function bubble(quip: string): string {
  const lines = wrap(quip)
  const w = Math.max(...lines.map(l => [...l].length)) * 7.4 + 24
  const h = lines.length * 18 + 14
  const text = lines.map((l, i) => `<text x="12" y="${22 + i * 18}">${esc(l)}</text>`).join('')
  return `<g transform="translate(0,${-h - 12})"><g class="bubble">
    <rect class="bb" x="0" y="0" width="${w.toFixed(0)}" height="${h}" rx="10"/>
    <path class="bb" d="M22 ${h - 1} l8 12 l6 -12 z"/>
    ${text}
  </g></g>`
}

// Перебіжка: один короткий рух з from у to, далі краб стоїть на новому місці.
const STROLL_MS = 1700
const STROLL_MIN = -24
const STROLL_MAX = 44

function strollCss(pos: Pos): string {
  if (pos.from === pos.to) return ''
  const lean = pos.to > pos.from ? 4 : -4
  const mid = ((pos.from + pos.to) / 2).toFixed(1)
  const steps = Math.round(STROLL_MS / 240)
  return `@keyframes stroll { 0% { transform: translateX(${pos.from}px) rotate(0); } 50% { transform: translateX(${mid}px) rotate(${lean}deg); } 100% { transform: translateX(${pos.to}px) rotate(0); } }
  @keyframes run { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
  .walk { transform-box: fill-box; transform-origin: 50% 100%; animation: stroll ${STROLL_MS}ms ${EASE} 1 both; }
  .walk .r1 { transform-box: fill-box; animation: run .24s linear ${steps}; }
  .walk .r2 { transform-box: fill-box; animation: run .24s linear .12s ${steps}; }`
}

// Кожна анімація грає коротким сплеском після перемальовування, потім краб завмирає.
// Нескінченні анімації тримали процесор завантаженим постійно.
const BURST_S = 4

function finite(svg: string): string {
  return svg.replace(/(animation:\s*[\w-]+\s+)(\d*\.?\d+)(m?s)([^;}]*?)\binfinite\b/g, (_m, head: string, d: string, unit: string, rest: string) => {
    const sec = unit === 'ms' ? Number(d) / 1000 : Number(d)
    return `${head}${d}${unit}${rest}${Math.max(1, Math.ceil(BURST_S / sec))}`
  })
}

const BODY_ANIM: Record<Mood, string> = {
  idle: `idle 3.4s ${EASE} infinite`,
  working: `hop .34s ${EASE} infinite`,
  done: `jump .8s ${EASE} 3`,
  sleepy: `snore 4.5s ${EASE} infinite`,
  poked: `boing .55s ${EASE} 2`,
  dizzy: `wobble 1.1s ${EASE} infinite`,
  love: `sway 2.2s ${EASE} infinite`,
  laugh: `shake .32s ${EASE} infinite`,
  sad: `droop 3.2s ${EASE} infinite`,
  shocked: `jolt .5s ease-out 1`,
  proud: `swagger 2.4s ${EASE} infinite`,
  dance: `dance .9s ${EASE} infinite`,
  bored: `snore 5s ${EASE} infinite`,
  scared: `tremble .12s linear infinite`,
  celebrate: `jump .7s ${EASE} infinite`,
  excited: `bounce .45s ${EASE} infinite`,
  angry: `tremble .09s linear infinite`,
  curious: `tilt 2.6s ${EASE} infinite`,
}

function scene(mood: Mood, quip: string, gaze: Gaze, pos: Pos): string {
  return finite(`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
<style>
  .bgfill { fill: #faf9f5; }
  .bb { fill: #ffffff; stroke: #e0ddd2; stroke-width: 1; }
  .bubble text { fill: #3d3d3a; font: 13px system-ui, sans-serif; }
  @media (prefers-color-scheme: dark) {
    .bgfill { fill: #262624; }
    .bb { fill: #30302e; stroke: #45443f; }
    .bubble text { fill: #e8e6dc; }
  }
  .crab, .tapL, .tapR, .earL, .earR, .dL, .dR, .flap, .legs1, .legs2, .eyes, .look, .z, .sp, .pulse, .drip, .steam, .cf, .bob, .yawn, .glint { transform-box: fill-box; }
  .crab { transform-origin: 50% 100%; animation: ${BODY_ANIM[mood]}; cursor: pointer; }
  .crab:hover { animation: wiggle .6s ${EASE} infinite; }
  .orbit { transform-box: fill-box; transform-origin: center; animation: orbit 1s linear infinite; }
  .eyes { transform-origin: center; animation: blink 5s ease-in-out infinite; }
  .look { animation: look 9s ${EASE} infinite; }
  .earL { transform-origin: 50% 100%; animation: wave 3.4s ${EASE} infinite; }
  .earR { transform-origin: 50% 100%; animation: wave 3.4s ${EASE} 1.7s infinite; }
  .dL { animation: tap .45s ${EASE} infinite; }
  .dR { animation: tap .45s ${EASE} .22s infinite; }
  .flap { animation: flap .3s ${EASE} infinite; }
  .tapL { animation: tap .34s ${EASE} infinite; }
  .tapR { animation: tap .34s ${EASE} .17s infinite; }
  .legs1 { animation: step 1.7s ${EASE} infinite; }
  .legs2 { animation: step 1.7s ${EASE} .85s infinite; }
  .k { animation: key 1s ease-out infinite; }
  .k1 { animation-delay: .3s; } .k2 { animation-delay: .6s; }
  .z { animation: float 3s ease-in-out infinite; opacity: 0; }
  .z2 { animation-delay: 1s; } .z3 { animation-delay: 2s; }
  .sp { transform-origin: center; animation: twinkle .7s ${EASE} infinite; }
  .pulse { transform-origin: center; animation: pulse .8s ${EASE} infinite; }
  .drip { animation: drip 1.6s ease-in infinite; }
  .d2 { animation-delay: .8s; }
  .steam { animation: steam 1.2s ease-out infinite; opacity: 0; }
  .s2 { animation-delay: .4s; } .s3 { animation-delay: .8s; }
  .cf { transform-origin: center; animation: fall 1.6s linear infinite; opacity: 0; }
  .bob { animation: bobq 1.4s ${EASE} infinite; }
  .yawn { transform-origin: 50% 0; animation: yawn 3s ${EASE} infinite; }
  .glint { animation: glint 2.2s ease-in-out infinite; }
  .bubble { transform-box: fill-box; transform-origin: 20% 100%; animation: pop .4s cubic-bezier(.2,.9,.3,1.2); }
  .crab, .eyes, .look, .tapL, .tapR, .legs1, .legs2, .earL, .earR, .bubble { will-change: transform; }
  ${strollCss(pos)}
  @keyframes idle { 0%, 100% { transform: translateY(0) scale(1, 1); } 45%, 55% { transform: translateY(-4px) scale(.985, 1.02); } }
  @keyframes wiggle { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
  @keyframes wobble { 0%, 100% { transform: rotate(-7deg) translateX(-2px); } 50% { transform: rotate(7deg) translateX(2px); } }
  @keyframes orbit { from { transform: translateX(-6px); } 50% { transform: translateX(6px); } to { transform: translateX(-6px); } }
  @keyframes hop { 0%, 100% { transform: translateY(0) scale(1.02, .98); } 50% { transform: translateY(-3px) scale(.99, 1.01); } }
  @keyframes jump { 0%, 100% { transform: translateY(0) scale(1, 1); } 12% { transform: translateY(0) scale(1.08, .9); } 50% { transform: translateY(-18px) scale(.95, 1.06); } 88% { transform: translateY(0) scale(1.06, .93); } }
  @keyframes bounce { 0%, 100% { transform: translateY(0) scale(1.04, .96); } 50% { transform: translateY(-8px) scale(.97, 1.03); } }
  @keyframes boing { 0%, 100% { transform: translateY(0) scale(1, 1) rotate(0); } 15% { transform: translateY(0) scale(1.12, .86) rotate(0); } 45% { transform: translateY(-12px) scale(.92, 1.1) rotate(-6deg); } 75% { transform: translateY(0) scale(1.05, .95) rotate(3deg); } }
  @keyframes jolt { 0% { transform: translateY(0) scale(1, 1); } 30% { transform: translateY(-14px) scale(.9, 1.12); } 60% { transform: translateY(0) scale(1.08, .92); } 100% { transform: translateY(0) scale(1, 1); } }
  @keyframes snore { 0%, 100% { transform: scale(1, 1); } 50% { transform: scale(1.035, .97); } }
  @keyframes sway { 0%, 100% { transform: rotate(-5deg) translateY(0); } 50% { transform: rotate(5deg) translateY(-3px); } }
  @keyframes shake { 0%, 100% { transform: translateX(-2px) rotate(-2deg); } 50% { transform: translateX(2px) rotate(2deg); } }
  @keyframes droop { 0%, 100% { transform: translateY(2px) scale(1.02, .97); } 50% { transform: translateY(3px) scale(1.03, .95); } }
  @keyframes swagger { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg) translateY(-2px); } }
  @keyframes dance { 0%, 100% { transform: rotate(-10deg) translateY(0); } 25% { transform: rotate(0) translateY(-7px); } 50% { transform: rotate(10deg) translateY(0); } 75% { transform: rotate(0) translateY(-7px); } }
  @keyframes tremble { 0%, 100% { transform: translateX(-1.2px); } 50% { transform: translateX(1.2px); } }
  @keyframes tilt { 0%, 100% { transform: rotate(-6deg); } 50% { transform: rotate(-9deg) translateY(-2px); } }
  @keyframes blink { 0%, 93%, 99%, 100% { transform: scaleY(1); } 96% { transform: scaleY(.1); } }
  @keyframes look { 0%, 100% { transform: translateX(0); } 40% { transform: translateX(-3px); } 60% { transform: translateX(3px); } 75% { transform: translateX(0); } }
  @keyframes wave { 0%, 70%, 100% { transform: translateY(0) rotate(0); } 78% { transform: translateY(-5px) rotate(-8deg); } 86% { transform: translateY(-1px) rotate(4deg); } 93% { transform: translateY(-5px) rotate(-8deg); } }
  @keyframes flap { 0%, 100% { transform: translateY(-8px); } 50% { transform: translateY(-13px); } }
  @keyframes tap { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(9px); } }
  @keyframes step { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2.5px); } }
  @keyframes key { 0% { fill: #d97757; } 60%, 100% { fill: #e8e6dc; } }
  @keyframes float { 0% { opacity: 0; transform: translate(0, 6px); } 30% { opacity: 1; } 100% { opacity: 0; transform: translate(8px, -14px); } }
  @keyframes twinkle { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .25; transform: scale(.7); } }
  @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.18); } }
  @keyframes drip { 0% { opacity: 0; transform: translateY(0); } 20% { opacity: 1; } 100% { opacity: 0; transform: translateY(16px); } }
  @keyframes steam { 0% { opacity: 0; transform: translateY(0) scale(.6); } 30% { opacity: .9; } 100% { opacity: 0; transform: translateY(-18px) scale(1.4); } }
  @keyframes fall { 0% { opacity: 0; transform: translateY(-10px) rotate(0); } 15% { opacity: 1; } 100% { opacity: 0; transform: translateY(80px) rotate(540deg); } }
  @keyframes bobq { 0%, 100% { transform: translateY(0) rotate(-8deg); } 50% { transform: translateY(-5px) rotate(8deg); } }
  @keyframes yawn { 0%, 100% { transform: scaleY(.4); } 40%, 60% { transform: scaleY(1.3); } }
  @keyframes glint { 0%, 70%, 100% { opacity: 1; } 85% { opacity: .2; } }
  @keyframes pop { 0% { opacity: 0; transform: translateY(8px) scale(.92); } 70% { opacity: 1; transform: translateY(-2px) scale(1.02); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } .z, .steam, .cf { opacity: 1; } }
</style>
<rect class="bgfill" width="100%" height="100%"/>
<svg x="0" y="100%" width="1" height="1" overflow="visible">
  <g transform="translate(120,-215)">
    <g class="${pos.from !== pos.to ? 'walk' : 'stay'}" transform="translate(${pos.to},0)">
      ${crab(mood, gaze)}
      ${overlay(mood)}
    </g>
    ${bubble(quip)}
  </g>
</svg>
</svg>`)
}

const STATIC_STYLE = `<style>
  .bgfill { fill: #faf9f5; }
  .bb { fill: #ffffff; stroke: #e0ddd2; stroke-width: 1; }
  .bubble text { fill: #3d3d3a; font: 13px system-ui, sans-serif; }
  @media (prefers-color-scheme: dark) {
    .bgfill { fill: #262624; }
    .bb { fill: #30302e; stroke: #45443f; }
    .bubble text { fill: #e8e6dc; }
  }
</style>`

function still(svg: string): string {
  return svg.replace(/<style>[\s\S]*?<\/style>/, STATIC_STYLE)
}

const ASCII: Record<Mood, string> = {
  idle: '▐▛███▜▌',
  working: '▐▛███▜▌⌨',
  done: '▐▛███▜▌✨',
  sleepy: '▐▛███▜▌ zZ',
  poked: '▐▛███▜▌ !',
  dizzy: '▐▛███▜▌ @_@',
  love: '▐▛███▜▌ ♥',
  laugh: '▐▛███▜▌ xD',
  sad: '▐▛███▜▌ ;(',
  shocked: '▐▛███▜▌ O_O',
  proud: '▐▛███▜▌ B)',
  dance: '▐▛███▜▌ ♪',
  bored: '▐▛███▜▌ -_-',
  scared: '▐▛███▜▌ >_<',
  celebrate: '▐▛███▜▌ 🎉',
  excited: '▐▛███▜▌ !!',
  angry: '▐▛███▜▌ 💢',
  curious: '▐▛███▜▌ ?',
}

// ═══ Стан ═══════════════════════════════════════════════════════════════

let ticker: { cancel: () => void } | undefined
let doneTimer: { cancel: () => void } | undefined
let reactTimer: { cancel: () => void } | undefined
let lastActivity = 0
let turnStartedAt = 0
let isBusy = false
let pokes: number[] = []
let errorsThisTurn = 0
let tasksDone = 0
let liveTimer: { cancel: () => void } | undefined
const BURST_MS = 4500

/** Вмикає анімацію на короткий сплеск; потім краб застигає. */
async function wake($: EngineInterface): Promise<void> {
  liveTimer?.cancel()
  if (!(await read($, liveAtom))) await update($, liveAtom, () => true)
  liveTimer = $.clock.after(BURST_MS, () => {
    void update($, liveAtom, () => false)
  })
}

async function say($: EngineInterface, quip: string, mood?: Mood, animate = true): Promise<void> {
  if (animate) await wake($)
  const pos = await read($, posAtom)
  if (pos.from !== pos.to) await update($, posAtom, () => ({ from: pos.to, to: pos.to }))
  await update($, quipAtom, () => quip)
  if (mood !== undefined) await update($, moodAtom, () => mood)
}

/** Показує емоцію на `ms`, потім повертає краба до роботи чи спокою. */
async function flash($: EngineInterface, mood: Mood, quip: string, ms: number): Promise<void> {
  await say($, quip, mood)
  reactTimer?.cancel()
  reactTimer = $.clock.after(ms, () => {
    void (async () => {
      if ((await read($, moodAtom)) === mood) await update($, moodAtom, () => (isBusy ? 'working' : 'idle') as Mood)
    })()
  })
}

async function idleTick($: EngineInterface): Promise<void> {
  if (isBusy) return
  const now = await $.clock.now()
  const mood = await read($, moodAtom)
  const last = await read($, quipAtom)
  const idleFor = now - lastActivity
  if (idleFor > 4 * 60_000) {
    if (mood !== 'sleepy' || Math.random() < 0.3) await say($, pick(SLEEPY_QUIPS, last), 'sleepy')
    return
  }
  if (mood !== 'idle' && mood !== 'sleepy') return
  const roll = Math.random()
  if (idleFor > 2 * 60_000 && roll < 0.35) return flash($, 'bored', pick(BORED_QUIPS, last), 7000)
  if (roll < 0.12) return flash($, 'dance', pick(DANCE_QUIPS, last), 7000)
  if (roll < 0.2) return flash($, 'laugh', pick(JOKES, last), 9000)
  if (roll < 0.26) return flash($, 'love', pick(LOVE_IDLE, last), 5000)
  if (roll < 0.32) return flash($, 'curious', pick(LOOK_QUIPS, last), 4000)
  const time = timeQuips(now)
  // Звичайна репліка в спокої міняє лише текст, без сплеску анімації.
  if (time !== undefined && roll < 0.5) await say($, pick(time, last), 'idle', false)
  else await say($, pick(IDLE_QUIPS, last), 'idle', false)
  if (Math.random() < 0.45) await stroll($)
}

async function stroll($: EngineInterface): Promise<void> {
  const pos = await read($, posAtom)
  let to = pos.to
  while (Math.abs(to - pos.to) < 14) to = Math.round(STROLL_MIN + Math.random() * (STROLL_MAX - STROLL_MIN))
  await wake($)
  await update($, posAtom, () => ({ from: pos.to, to }))
}

async function onPrompt($: EngineInterface, text: string): Promise<void> {
  if (LAUGH_RE.test(text)) return flash($, 'laugh', pick(LAUGH_QUIPS), 2800)
  if (LOVE_RE.test(text)) return flash($, 'love', pick(THANKS_QUIPS), 3000)
  if (SAD_RE.test(text)) return flash($, 'sad', pick(SAD_QUIPS), 3000)
  if (HELLO_RE.test(text)) return flash($, 'excited', pick(HELLO_QUIPS), 2500)
  if (Math.random() < 0.3) return flash($, 'excited', pick(START_QUIPS), 1600)
  await say($, pick(START_QUIPS), 'working')
}

async function onToolStart($: EngineInterface, tool: string, command: string): Promise<void> {
  const last = await read($, quipAtom)
  if (command) {
    if (SCARY_RE.test(command)) return flash($, 'scared', pick(SCARY_QUIPS, last), 3500)
    if (COMMIT_RE.test(command)) return flash($, 'proud', pick(COMMIT_QUIPS, last), 3500)
    if (PUSH_RE.test(command)) return flash($, 'celebrate', pick(PUSH_QUIPS, last), 4000)
    if (INSTALL_RE.test(command)) return say($, pick(INSTALL_QUIPS, last), 'working')
    if (TEST_RE.test(command)) return flash($, 'scared', pick(TEST_QUIPS, last), 2200)
  }
  if ((await read($, moodAtom)) !== 'working' && (await read($, moodAtom)) !== 'idle') return
  await say($, pick(TOOL_QUIPS[tool] ?? TOOL_DEFAULT, last), 'working')
}

async function onToolError($: EngineInterface): Promise<void> {
  errorsThisTurn += 1
  const last = await read($, quipAtom)
  if (errorsThisTurn >= 3) return flash($, 'angry', pick(ANGRY_QUIPS, last), 3000)
  await flash($, 'shocked', pick(TOOL_ERROR_QUIPS, last), 2200)
}

async function onTurnEnd($: EngineInterface, reason: string): Promise<void> {
  const now = await $.clock.now()
  lastActivity = now
  const took = now - turnStartedAt
  doneTimer?.cancel()
  reactTimer?.cancel()
  if (reason === 'aborted') {
    await say($, pick(ABORT_QUIPS), 'sad')
  } else if (reason === 'error' || reason === 'refusal') {
    await say($, pick(TURN_ERROR_QUIPS), 'shocked')
  } else {
    tasksDone += 1
    if (tasksDone % 5 === 0) await say($, `${tasksDone} ${pick(MILESTONE_QUIPS)}`, 'celebrate')
    else if (errorsThisTurn > 0) await say($, pick(RECOVERED_QUIPS), 'proud')
    else if (took > 120_000) await say($, pick(LONG_DONE_QUIPS), 'done')
    else await say($, pick(DONE_QUIPS), 'done')
  }
  doneTimer = $.clock.after(7000, () => {
    void (async () => {
      if (!isBusy && (await read($, moodAtom)) !== 'idle') await update($, moodAtom, () => 'idle' as Mood)
    })()
  })
}

async function onClick($: EngineInterface, x: number, y: number): Promise<void> {
  const now = await $.clock.now()
  lastActivity = now
  const last = await read($, quipAtom)
  const mood = await read($, moodAtom)
  // Краб сидить у лівому нижньому куті: клік там — це по ньому.
  const isOnCrab = x < 0.3 && y > 0.6
  if (!isOnCrab) {
    const gaze: Gaze = y < 0.35 ? 'up' : 'right'
    await wake($)
    await update($, gazeAtom, () => gaze)
    if (mood === 'sleepy' || mood === 'bored') await flash($, 'excited', 'Ой! Я не спав, чесно! 😳', 2000)
    else if (Math.random() < 0.35) await flash($, 'curious', pick(LOOK_QUIPS, last), 3000)
    $.clock.after(3500, () => {
      void update($, gazeAtom, () => 'none' as Gaze)
    })
    return
  }
  await update($, gazeAtom, () => 'none' as Gaze)
  if (mood === 'sleepy') return flash($, 'shocked', 'А?! Що?! Я не сплю! 😳', 2200)
  if (mood === 'dizzy' || mood === 'angry') {
    pokes = []
    return flash($, 'angry', pick(ANGRY_POKE, last), 3500)
  }
  pokes = [...pokes.filter(t => now - t < 4000), now]
  if (pokes.length >= 5) {
    pokes = []
    return flash($, 'dizzy', pick(DIZZY_QUIPS, last), 4500)
  }
  const roll = Math.random()
  if (roll < 0.2) return flash($, 'laugh', pick(POKE_LAUGH, last), 2200)
  if (roll < 0.35) return flash($, 'love', pick(POKE_LOVE, last), 2500)
  await flash($, 'poked', pick(POKE_QUIPS, last), 2200)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    try {
      const set = await $.theme.set({ backdrop: { scene: 'pixel-buddy', glass: { blur: 0, opacity: 0 } } })
      if (!set.isDrawn && set.reason) $.ui.toast(`🦀 фон не малюється: ${set.reason}`)
    } catch {}
    lastActivity = await $.clock.now()
    // Таймери попереднього завантаження загубились: не лишати краба застиглим
    // у тимчасовій емоції чи в дорогому сплеску анімації.
    try {
      await update($, liveAtom, () => false)
      const mood = await read($, moodAtom)
      if (mood !== 'idle' && mood !== 'sleepy') await update($, moodAtom, () => 'idle' as Mood)
      const pos = await read($, posAtom)
      if (pos.from !== pos.to) await update($, posAtom, () => ({ from: pos.to, to: pos.to }))
    } catch {}
    ticker?.cancel()
    ticker = $.clock.every(20000, () => {
      void idleTick($).catch(() => {})
    })
    return result
  })

  on('prompt.submit', async ($, e, next) => {
    isBusy = true
    errorsThisTurn = 0
    lastActivity = await $.clock.now().catch(() => lastActivity)
    turnStartedAt = lastActivity
    doneTimer?.cancel()
    void onPrompt($, (e as { text?: string }).text ?? '').catch(() => {})
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    if (isBusy) {
      const command = (e as { command?: string }).command ?? ''
      void onToolStart($, e.tool, typeof command === 'string' ? command : '').catch(() => {})
    }
    const result = await next(e)
    if (isBusy && (result as { isError?: boolean }).isError === true) {
      void onToolError($).catch(() => {})
    }
    return result
  })

  on('turn.complete', async ($, e, next) => {
    isBusy = false
    void onTurnEnd($, e.reason).catch(() => {})
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    // На робочому столі краб живе на фоні вікна, а не над полем вводу.
    if (e.surface !== 'terminal' || e.props.hasSurvey) return next(e)
    const stored = await read($, moodAtom)
    const quip = await read($, quipAtom)
    const mood: Mood = e.props.isWorking && stored === 'idle' ? 'working' : stored
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box>
        <Text color="#d97757">{ASCII[mood]} </Text>
        <Text dimColor>{quip}</Text>
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.props.plugin !== 'pixel-buddy' || (e.surface !== 'desktop' && e.surface !== 'mobile')) return next(e)
    const mood = await read($, moodAtom)
    const quip = await read($, quipAtom)
    const gaze = await read($, gazeAtom)
    const pos = await read($, posAtom)
    const { Svg } = $.ui.resolve(e)
    const svg = scene(mood, quip, gaze, pos)
    const isLive = await read($, liveAtom)
    return <Svg source={isLive ? svg : still(svg)} alt={`Піксельний краб Claude: ${quip}`} isInteractive />
  })

  on('ui.pointer', async ($, e, next) => {
    if (e.scene !== 'pixel-buddy') return next(e)
    await onClick($, e.x, e.y).catch(() => {})
    return next(e)
  })
}
