export interface GameHighlight {
  title: string
  meta: string
  description: string
}

export interface GameEntry {
  id: string
  num: string
  label: string
  subtitle: string
  accent: string
  secondaryAccent: string
  darkAccent: string
  status: string
  platform: string
  year: string
  icon: string
  cover?: string
  screenshots?: { src: string; caption: string }[]
  storeUrl?: string
  storeLabel?: string
  summary: string
  highlights: GameHighlight[]
}

export const GAMES: GameEntry[] = [
  {
    id: 'tap-forge',
    num: '1',
    label: 'TAP FORGE',
    subtitle: 'Idle Blacksmith · Android',
    accent: '#E86F2C',
    secondaryAccent: '#F8B944',
    darkAccent: '#8F240D',
    status: 'RELEASE',
    platform: 'ANDROID',
    year: '2026',
    icon: '/assets/games/tap-forge-icon.png',
    cover: '/assets/games/tap-forge-feature.png',
    screenshots: [
      { src: '/assets/games/tap-forge-forge.png', caption: 'Мини-игра кузницы' },
      { src: '/assets/games/tap-forge-battle.png', caption: 'Штурм башни' },
      { src: '/assets/games/tap-forge-mine.png', caption: 'Добыча в шахте' },
    ],
    storeUrl: 'https://play.google.com/store/apps/details?id=com.flawed_cut.tap_forge',
    storeLabel: 'Открыть в Google Play',
    summary:
      'Пиксельный idle-симулятор кузнеца: добывай редкую руду в шахте, куй оружие и броню в ритм-мини-игре на наковальне, штурмуй башню, приручай питомцев и торгуй на аукционе.',
    highlights: [
      {
        title: 'Шахта и переплавка',
        meta: 'CORE LOOP',
        description:
          'Кирка, вагонетки, уголь и редкие жилы — пробивай врата глубин и открывай новые тиры металла.',
      },
      {
        title: 'Мини-игра на наковальне',
        meta: 'CRAFT',
        description:
          'Точные удары повышают качество и редкость клинка — от обычной стали до проклятых легендарок.',
      },
      {
        title: 'Башня, питомцы и аукцион',
        meta: 'ENDGAME',
        description:
          'Сражайся собственным оружием, оставляй питомцев на пройденных этажах и продавай лишнюю ковку за золото.',
      },
    ],
  },
  {
    id: 'timber-rift',
    num: '2',
    label: 'TIMBER RIFT',
    subtitle: 'Тестовая игра · Прототип',
    accent: '#2EC49E',
    secondaryAccent: '#7DF0C4',
    darkAccent: '#115E52',
    status: 'TEST DEMO',
    platform: 'PC / WEB',
    year: '2026',
    icon: '/assets/beaver-icon.png',
    summary:
      'Тестовая карточка-заглушка для проверки переключения игр, динамической дуги меню и смены цветовой атмосферы. Замени её на свой следующий проект в один клик.',
    highlights: [
      {
        title: 'Процедурная река',
        meta: 'PROTOTYPE',
        description:
          'Тактический рогалик про сплав по северному течению, строительство плотин и оборону от ночного тумана.',
      },
      {
        title: 'Физика брёвен',
        meta: 'SANDBOX',
        description:
          'Каждая преграда меняет русло и открывает неожиданные маршруты к редким артефактам.',
      },
      {
        title: 'Готово под замену',
        meta: 'PLACEHOLDER',
        description:
          'Добавляй новые игры в массив GAMES — меню слева автоматически пересчитает дугу, углы и масштаб.',
      },
    ],
  },
]
