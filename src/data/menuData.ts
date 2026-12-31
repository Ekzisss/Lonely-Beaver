export interface GameHighlight {
  title: string
  meta: string
  description: string
}

export interface GameChapter {
  label: string
  highlight: number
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
  coverWidth?: number
  coverHeight?: number
  screenshots?: { src: string; caption: string }[]
  chapters?: GameChapter[]
  storeUrl?: string
  storeLabel?: string
  ruStoreUrl?: string
  website?: string
  genres?: string[]
  pitch?: string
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
      coverWidth: 1024,
      coverHeight: 500,
      screenshots: [
        { src: '/assets/games/tap-forge-forge.webp', caption: t('Мини-игра кузницы', 'Forging minigame') },
        { src: '/assets/games/tap-forge-battle.webp', caption: t('Штурм башни', 'Storming the tower') },
        { src: '/assets/games/tap-forge-mine.webp', caption: t('Добыча в шахте', 'Mining ore') },
      ],
      chapters: [
        { label: t('Кузница', 'Forge'), highlight: 1 },
        { label: t('Башня', 'Tower'), highlight: 2 },
        { label: t('Шахта', 'Mine'), highlight: 0 },
      ],
      storeUrl: 'https://play.google.com/store/apps/details?id=com.flawed_cut.tap_forge',
      storeLabel: t('Открыть в Google Play', 'View on Google Play'),
      ruStoreUrl: 'https://www.rustore.ru/catalog/app/com.flawed_cut.tap_forge',
      website: 'https://tap-forge-game.web.app/',
      pitch: t(
        'Добывай руду, куй оружие в ритм ударов и штурмуй башню в пиксельном симуляторе кузнеца.',
        'Mine ore, forge weapons to the beat and storm the tower in this pixel art blacksmith sim.'
      ),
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
      id: 'knife-evolution',
      genres: [t('Аркада', 'Arcade'), t('Экшен', 'Action'), t('Казуальная игра', 'Casual')],
      num: '2',
      label: 'KNIFE EVOLUTION',
      subtitle: t('Аркада · Android', 'Blade Arcade · Android'),
      accent: '#38D66B',
      secondaryAccent: '#A6F77B',
      darkAccent: '#0F5C33',
      status: 'SOON',
      platform: 'ANDROID',
      year: '2026',
      icon: '/assets/games/knife-evolution-icon.webp',
      screenshots: [
        {
          src: `/assets/games/knife-evolution-action-${language}.webp`,
          caption: t('Бросай в ритм', 'Throw on beat'),
        },
        {
          src: `/assets/games/knife-evolution-boss-${language}.webp`,
          caption: t('Побеждай боссов', 'Crush bosses'),
        },
        {
          src: `/assets/games/knife-evolution-weapons-${language}.webp`,
          caption: t('Эволюция клинков', 'Evolve your blades'),
        },
      ],
      chapters: [
        { label: t('Бросок', 'Throw'), highlight: 0 },
        { label: t('Боссы', 'Bosses'), highlight: 1 },
        { label: t('Арсенал', 'Arsenal'), highlight: 2 },
      ],
      website: 'https://knife-evolution-game.web.app/',
      pitch: t(
        'Метай клинки в ритм, побеждай боссов и прокачай 6 видов оружия через 30 ступеней — от дерева до Абсолюта.',
        'Throw blades on beat, crush bosses, and evolve 6 unique weapons across 30 tiers from Wood to Absolute.'
      ),
      summary:
        t('Аркада на точность и чувство ритма с глубокой прокачкой: метай клинки между лезвиями, побеждай боссов с особыми фазами и куй 6 видов оружия через 30 ступеней — от дерева до звёзд и Абсолюта.', 'A one-tap precision arcade game with deep weapon progression: slip blades between stuck knives, crush bosses with shifting phases, and evolve 6 weapons across 30 tiers from Wood to Stars and Absolute.'),
      highlights: [
        {
          title: t('Броски в ритм и 150 этапов', 'Rhythm throws & 150 stages'),
          meta: 'CORE LOOP',
          description:
            t('Мишень ускоряется и резко меняет направление — лови зазор одним тапом, раскалывай цели в щепки и открывай Hard-циклы.', 'The target speeds up and snaps into reverse — hit the gap with one tap, shatter targets into splinters, and unlock Hard cycles.'),
        },
        {
          title: t('Боссы с чертами и фазами', 'Bosses with traits & phases'),
          meta: 'BOSSES',
          description:
            t('Каждые 5 этапов ждёт босс со своей механикой — Щит, Шипы, Зеркало или Трещины — и непредсказуемым ритмом вращения.', 'Every 5th stage brings a boss with distinct traits — Shield, Spikes, Mirror, or Cracks — and shifting spin patterns.'),
        },
        {
          title: t('6 видов оружия и 30 материалов', '6 weapons & 30 material tiers'),
          meta: 'EVOLUTION',
          description:
            t('Нож, сюрикен, топор, кунай, молот и гвоздь со своими навыками: прокачивай арсенал, героя и Атлас от дерева до Абсолюта.', 'Knife, shuriken, axe, kunai, hammer, and nail with unique skills: upgrade your arsenal, hero, and Material Atlas from Wood to Absolute.'),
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
