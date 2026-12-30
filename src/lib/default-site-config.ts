import type {
  CopyOverrideKey,
  CopyOverrides,
  ProjectStickerColor,
  SideQuestKind,
  SiteConfigData,
  TerminalCustomCommand,
} from '@/types/content';

export const COPY_OVERRIDE_KEYS: readonly CopyOverrideKey[] = [
  'hero.eyebrow',
  'hero.titleLine1',
  'hero.titleLine2',
  'hero.subtitle',
  'hero.primaryCta',
  'hero.secondaryCta',
  'hero.scrollHint',
  'whoami.title',
  'whoami.body',
  'about.title',
  'about.lead',
  'projects.title',
  'projects.description',
  'projects.viewAll',
  'projects.emptyState',
  'blog.title',
  'blog.description',
  'blog.viewAll',
  'blog.emptyState',
  'changelog.title',
  'changelog.description',
  'changelog.viewAll',
  'changelog.emptyState',
  'contact.title',
  'contact.description',
  'contact.form.submitIdle',
  'sideQuests.title',
  'sideQuests.description',
  'sideQuests.emptyState',
] as const;

export const COPY_OVERRIDE_KEY_SET = new Set<string>(COPY_OVERRIDE_KEYS);

export const RESERVED_TERMINAL_COMMANDS = [
  'help',
  'ls',
  'cd',
  'chat',
  'perf',
  'vitals',
  'mascots',
  'clear',
  'exit',
  'quit',
] as const;

export const RESERVED_TERMINAL_COMMAND_SET = new Set<string>(
  RESERVED_TERMINAL_COMMANDS
);

export const VALID_STICKER_COLORS: readonly ProjectStickerColor[] = [
  'signal',
  'amber',
  'bone',
  'emerald',
] as const;

export const VALID_SIDE_QUEST_KINDS: readonly SideQuestKind[] = [
  'GAME_SERVER',
  'MOD',
  'SCRIPT',
  'EXPERIMENT',
] as const;

export const DEFAULT_TERMINAL_COMMANDS: TerminalCustomCommand[] = [
  {
    command: 'whoami',
    descriptionTr: 'kısa & samimi tanıtım',
    descriptionEn: 'short & casual bio',
    responseTr:
      'burak@cankoroot.dev\nFull-stack geliştirici, Docker gece kuşu, arada tarihi mod kurcalayıcısı.\nYakıt: filtre kahve · Durum: "çalışıyorsa dokunma ama yine de refactor et"',
    responseEn:
      'burak@cankoroot.dev\nFull-stack builder, late-night Docker tinkerer, occasional historical modder.\nFuel: filter coffee · Status: "if it works, refactor it anyway"',
    enabled: true,
  },
  {
    command: 'history',
    descriptionTr: 'küçük bir geliştirici kronolojisi',
    descriptionEn: 'a quick developer timeline',
    responseTr:
      '2023  ilk "çalışan ama korkunç" web scriptleri\n2024  Linux, Docker ve veritabanı şemalarıyla gece mesaileri\n2025  NASA Space Apps Local Event — Vice Captain (Takım 316+1)\n2026  Reopiya (ERP-Lite) & Software Persona stajları + canlı SaaS denemeleri',
    responseEn:
      '2023  first "works-on-my-machine" web scripts\n2024  late nights with Linux, Docker, and relational schemas\n2025  NASA Space Apps Local Event — Vice Captain (Team 316+1)\n2026  Reopiya (ERP-Lite) & Software Persona internships + shipped apps',
    enabled: true,
  },
  {
    command: 'game',
    descriptionTr: 'şu aralar neler oynuyorum',
    descriptionEn: 'what I have been playing lately',
    responseTr:
      'Rotasyon:\n  • Project Zomboid  — kendi dedicated sunucumda sessiz sakin hayatta kalma\n  • CS2              — "son bir el" yalanıyla uzayan akşamlar\n  • Strateji / Mod   — tarihi harita & denge scriptleri denemek',
    responseEn:
      'Current rotation:\n  • Project Zomboid  — quiet survival on my own dedicated server\n  • CS2              — evenings stretched by "just one more match"\n  • Strategy / Mods  — tweaking historical maps & balance scripts',
    enabled: true,
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  slug: 'default',
  copyOverrides: {},
  showNowWidget: true,
  compactNow: {
    locationTr: 'Sakarya / Karasu',
    locationEn: 'Sakarya / Karasu, TR',
    focusTr: 'SentinelMQ & DGS hazırlığı',
    focusEn: 'SentinelMQ & DGS prep',
    energyTr: 'Filtre kahve',
    energyEn: 'Filter coffee',
    gameTr: 'Project Zomboid / CS2',
    gameEn: 'Project Zomboid / CS2',
  },
  avatar: {
    path: '/avatar.png',
    tooltipTr: 'Selam! Kahve tazeliyorum, kodlara göz at.',
    tooltipEn: 'Hey! Refilling coffee — feel free to poke around.',
  },
  terminalCommands: DEFAULT_TERMINAL_COMMANDS,
  updatedAt: '2026-12-30T00:00:00.000Z',
};

export interface SeedSiteQuote {
  id: string;
  textTr: string;
  textEn: string;
  author: string;
  active: boolean;
  sortOrder: number;
}

export const DEFAULT_SITE_QUOTES: SeedSiteQuote[] = [
  {
    id: '0194b200-0001-7000-8000-000000000001',
    textTr: 'Yolun önündeki engel, yolun kendisi olur; hatayı oku, sakince düzelt.',
    textEn: 'The obstacle in the path becomes the path; read the trace, fix it calmly.',
    author: 'Marcus Aurelius (uyarlama)',
    active: true,
    sortOrder: 0,
  },
  {
    id: '0194b200-0002-7000-8000-000000000002',
    textTr: 'Başlamaya cesaret etmediğimiz için zor sanırız; önce en küçük çalışan sürümü çıkar.',
    textEn: 'Things seem hard because we hesitate to begin; ship the smallest working slice first.',
    author: 'Seneca (uyarlama)',
    active: true,
    sortOrder: 1,
  },
  {
    id: '0194b200-0003-7000-8000-000000000003',
    textTr: 'Kontrol edebildiğin şeye odaklan: şeman, testlerin ve uyku düzenin.',
    textEn: 'Focus on what is within your control: your schema, your tests, and your sleep.',
    author: 'Epiktetos (uyarlama)',
    active: true,
    sortOrder: 2,
  },
  {
    id: '0194b200-0004-7000-8000-000000000004',
    textTr: 'Gece 02:00’de yapılan deploy ile kahvesiz debug aynı risk sınıfındadır.',
    textEn: 'A 2 AM deploy and debugging without coffee share the exact same risk class.',
    author: 'cankoroot notu',
    active: true,
    sortOrder: 3,
  },
  {
    id: '0194b200-0005-7000-8000-000000000005',
    textTr: 'Az söyle, temiz kod yaz, iyi dokümante et.',
    textEn: 'Say less, write clean code, document the why.',
    author: 'Saha notu',
    active: true,
    sortOrder: 4,
  },
];

export interface SeedSideQuest {
  id: string;
  slug: string;
  titleTr: string;
  titleEn: string;
  summaryTr: string;
  summaryEn: string;
  kind: SideQuestKind;
  badge: string | null;
  techStack: string[];
  linkUrl: string | null;
  published: boolean;
  sortOrder: number;
}

export const DEFAULT_SIDE_QUESTS: SeedSideQuest[] = [
  {
    id: '0194b300-0001-7000-8000-000000000001',
    slug: 'zomboid-server-watchdog',
    titleTr: 'Zomboid Sunucu Watchdog',
    titleEn: 'Zomboid Server Watchdog',
    summaryTr:
      'Mod güncellemesi sonrası sunucuyu otomatik yedekleyen, bellek sızıntısını izleyip güvenli yeniden başlatma yapan hafif Bash & Docker scripti.',
    summaryEn:
      'Lightweight Bash & Docker watchdog that backs up saves after mod updates, tracks memory spikes, and restarts the server cleanly.',
    kind: 'GAME_SERVER',
    badge: 'Self-hosted',
    techStack: ['Bash', 'Docker', 'Cron', 'Linux'],
    linkUrl: 'https://github.com/cankoroot',
    published: true,
    sortOrder: 0,
  },
  {
    id: '0194b300-0002-7000-8000-000000000002',
    slug: 'historical-mod-sandbox',
    titleTr: 'Tarihi Mod & Denge Denemeleri',
    titleEn: 'Historical Mod & Balance Sandbox',
    summaryTr:
      'Strateji oyunları için dönem olay ağaçları, ekonomi katsayıları ve senaryo metinlerini test ettiğim kişisel not ve script havuzu.',
    summaryEn:
      'Personal notes and scripting sandbox for tweaking historical event trees, economy weights, and scenario localization in strategy games.',
    kind: 'MOD',
    badge: 'WIP',
    techStack: ['Lua', 'JSON', 'Git'],
    linkUrl: null,
    published: true,
    sortOrder: 1,
  },
  {
    id: '0194b300-0003-7000-8000-000000000003',
    slug: 'cs2-practice-autoexec',
    titleTr: 'CS2 Antrenman Autoexec Seti',
    titleEn: 'CS2 Practice Autoexec Toolkit',
    summaryTr:
      'Özel sunucuda smoke/flash tekrarı, sınırsız ısınma ve tick/net_graph kontrolü için tek komutla devreye giren cfg paketi.',
    summaryEn:
      'One-command practice cfg bundle for smoke/flash lineups, clean warmup resets, and quick local server checks.',
    kind: 'SCRIPT',
    badge: 'v1.2',
    techStack: ['CFG', 'Keybinds'],
    linkUrl: null,
    published: true,
    sortOrder: 2,
  },
];

export function sanitizeCopyOverrides(raw: unknown): CopyOverrides {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return {};
  }
  const source = raw as Record<string, unknown>;
  const result: CopyOverrides = {};

  for (const localeKey of ['tr', 'en'] as const) {
    const bucket = source[localeKey];
    if (typeof bucket !== 'object' || bucket === null || Array.isArray(bucket)) {
      continue;
    }
    const clean: Partial<Record<CopyOverrideKey, string>> = {};
    const record = bucket as Record<string, unknown>;
    for (const key of COPY_OVERRIDE_KEYS) {
      if (!Object.hasOwn(record, key)) continue;
      const val = record[key];
      if (typeof val === 'string') {
        const trimmed = val.trim();
        if (trimmed.length > 0 && trimmed.length <= 400) {
          clean[key] = trimmed;
        }
      }
    }
    if (Object.keys(clean).length > 0) {
      result[localeKey] = clean;
    }
  }

  return result;
}

export function sanitizeTerminalCommands(raw: unknown): TerminalCustomCommand[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_TERMINAL_COMMANDS;
  }
  const seen = new Set<string>();
  const out: TerminalCustomCommand[] = [];

  for (const item of raw) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      continue;
    }
    const rec = item as Record<string, unknown>;
    const command =
      typeof rec.command === 'string' ? rec.command.trim().toLowerCase() : '';
    if (
      !/^[a-z0-9_-]{1,24}$/.test(command) ||
      RESERVED_TERMINAL_COMMAND_SET.has(command) ||
      seen.has(command)
    ) {
      continue;
    }
    const responseTr =
      typeof rec.responseTr === 'string' ? rec.responseTr.slice(0, 1500) : '';
    const responseEn =
      typeof rec.responseEn === 'string' ? rec.responseEn.slice(0, 1500) : '';
    if (!responseTr.trim() && !responseEn.trim()) {
      continue;
    }
    seen.add(command);
    out.push({
      command,
      descriptionTr:
        typeof rec.descriptionTr === 'string'
          ? rec.descriptionTr.trim().slice(0, 80)
          : '',
      descriptionEn:
        typeof rec.descriptionEn === 'string'
          ? rec.descriptionEn.trim().slice(0, 80)
          : '',
      responseTr,
      responseEn,
      enabled: rec.enabled !== false,
    });
    if (out.length >= 20) break;
  }

  return out;
}

export function normalizeStickerColor(raw: unknown): ProjectStickerColor {
  if (raw === 'signal' || raw === 'amber' || raw === 'bone' || raw === 'emerald') {
    return raw;
  }
  return 'amber';
}

export function normalizeSideQuestKind(raw: unknown): SideQuestKind {
  if (
    raw === 'GAME_SERVER' ||
    raw === 'MOD' ||
    raw === 'SCRIPT' ||
    raw === 'EXPERIMENT'
  ) {
    return raw;
  }
  return 'MOD';
}
