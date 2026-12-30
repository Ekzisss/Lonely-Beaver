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
  ruStoreUrl?: string
  website?: string
  genres?: string[]
  summary: string
  highlights: GameHighlight[]
}

function createGames(language: 'ru' | 'en'): GameEntry[] {
  const t = (ru: string, en: string) => language === 'ru' ? ru : en
  return [
    {
      id: 'tap-forge',
      genres: ['Idle RPG', t('Симулятор', 'Simulator'), t('Казуальная игра', 'Casual')],
      num: '1',
      label: 'TAP FORGE',
      subtitle: t('Кузнец · Android', 'Idle Blacksmith · Android'),
      accent: '#E86F2C',
      secondaryAccent: '#F8B944',
      darkAccent: '#8F240D',
      status: 'RELEASE',
      platform: 'ANDROID',
      year: '2026',
      icon: '/assets/games/tap-forge-icon.png',
      cover: '/assets/games/tap-forge-feature.png',
      screenshots: [
        { src: '/assets/games/tap-forge-forge.png', caption: t('Мини-игра кузницы', 'Forging minigame') },
        { src: '/assets/games/tap-forge-battle.png', caption: t('Штурм башни', 'Storming the tower') },
        { src: '/assets/games/tap-forge-mine.png', caption: t('Добыча в шахте', 'Mining ore') },
      ],
      storeUrl: 'https://play.google.com/store/apps/details?id=com.flawed_cut.tap_forge',
      storeLabel: t('Открыть в Google Play', 'View on Google Play'),
      ruStoreUrl: 'https://www.rustore.ru/catalog/app/com.flawed_cut.tap_forge',
      website: 'https://tap-forge-game.web.app/',
      summary:
        t('Пиксельный idle-симулятор кузнеца: добывай редкую руду в шахте, куй оружие и броню в ритм-мини-игре на наковальне, штурмуй башню, приручай питомцев и торгуй на аукционе.', 'Mine rare ore, forge weapons and armor in a rhythm minigame, storm the tower, tame pets and trade at auction in this pixel art idle blacksmith sim.'),
      highlights: [
        {
          title: t('Шахта и переплавка', 'Mining and smelting'),
          meta: 'CORE LOOP',
          description:
            t('Кирка, вагонетки, уголь и редкие жилы — пробивай врата глубин и открывай новые тиры металла.', 'Load your carts with coal and rare ores, break through the gates in the depths and unlock new metals.'),
        },
        {
          title: t('Мини-игра на наковальне', 'At the anvil'),
          meta: 'CRAFT',
          description:
            t('Точные удары повышают качество и редкость клинка — от обычной стали до проклятых легендарок.', 'Time each strike to improve the quality and rarity of your blade, from common steel to cursed legendary weapons.'),
        },
        {
          title: t('Башня, питомцы и аукцион', 'Tower, pets and auction'),
          meta: 'ENDGAME',
          description:
            t('Сражайся собственным оружием, оставляй питомцев на пройденных этажах и продавай лишнюю ковку за золото.', 'Fight with your own weapons, leave pets on cleared floors and sell spare gear for gold.'),
        },
      ],
    },
    {
      id: 'timber-rift',
      num: '2',
      label: 'TIMBER RIFT',
      subtitle: t('Тестовая игра · Прототип', 'Test game · Prototype'),
      accent: '#38BDF8',
      secondaryAccent: '#A5E9FF',
      darkAccent: '#125782',
      status: 'TEST DEMO',
      platform: 'PC / WEB',
      year: '2026',
      icon: '/assets/beaver-icon.png',
      summary:
        t('Тестовая карточка-заглушка для проверки переключения игр, динамической дуги меню и смены цветовой атмосферы. Замени её на свой следующий проект в один клик.', 'A sample game card for testing game selection, the curved menu and color changes. Replace it with your next project in one click.'),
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
}

export const GAMES = createGames('ru')
export const englishGames = createGames('en')

export function gamePath(game: GameEntry) {
  return game.status === 'RELEASE' ? `/game/${game.id}/` : `/#/game/${game.id}`
}
