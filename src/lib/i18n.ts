import type {
  ChangelogType,
  Locale,
  PostType,
  ProjectCategory,
} from '@/types/content';

export const LOCALES = ['tr', 'en'] as const satisfies readonly Locale[];
export const DEFAULT_LOCALE: Locale = 'tr';

export function isValidLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

function sanitizePathSegments(rawPath: string): string[] {
  const withoutControls = rawPath.replace(/[\u0000-\u001f\u007f]/g, '');
  const pathOnly = withoutControls.split(/[?#]/, 1)[0] ?? '';

  return pathOnly
    .split(/[\\/]+/)
    .filter((segment) => segment.length > 0 && segment !== '.' && segment !== '..');
}

export function localizeHref(locale: Locale, path = '/'): string {
  const withoutControls = path.replace(/[\u0000-\u001f\u007f]/g, '');
  const match = withoutControls.match(/^([^?#]*)([?#].*)?$/);
  const segments = sanitizePathSegments(match?.[1] ?? '');
  const suffix = (match?.[2] ?? '').replace(/\\/g, '');

  if (segments.length === 0) {
    return `/${locale}${suffix}`;
  }

  return `/${locale}/${segments.join('/')}${suffix}`;
}

export function switchLocalePath(pathname: string, targetLocale: Locale): string {
  const segments = sanitizePathSegments(pathname);

  if (segments.length === 0) {
    return `/${targetLocale}`;
  }

  if (isValidLocale(segments[0])) {
    segments[0] = targetLocale;
    return `/${segments.join('/')}`;
  }

  return `/${targetLocale}/${segments.join('/')}`;
}

export interface Dictionary {
  meta: {
    siteTitle: string;
    siteDescription: string;
    localeLabel: string;
  };
  nav: {
    home: string;
    about: string;
    projects: string;
    blog: string;
    changelog: string;
    contact: string;
    privacy: string;
    commandHint: string;
    openMenu: string;
    closeMenu: string;
    skipToContent: string;
    switchLanguage: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    availabilityLabel: string;
    scrollHint: string;
  };
  about: {
    eyebrow: string;
    title: string;
    lead: string;
    paragraphs: string[];
    principlesTitle: string;
    principles: Array<{ index: string; title: string; body: string }>;
    stackTitle: string;
    stackGroups: Array<{ label: string; items: string[] }>;
    experienceTitle: string;
    timeline: Array<{ period: string; role: string; org: string; note: string }>;
  };
  cursor: {
    view: string;
    read: string;
    copy: string;
    copied: string;
    pulse: string;
    drag: string;
  };
  projects: {
    eyebrow: string;
    title: string;
    description: string;
    viewAll: string;
    allFilter: string;
    categories: Record<ProjectCategory, string>;
    viewModes: {
      index: string;
      split: string;
    };
    schematic: {
      title: string;
      hint: string;
      protocol: string;
      role: string;
      metric: string;
    };
    featuredLabel: string;
    detailTitle: string;
    architectureTitle: string;
    highlightsTitle: string;
    metricsTitle: string;
    techStackTitle: string;
    yearLabel: string;
    statusLabel: string;
    liveLink: string;
    sourceLink: string;
    backToProjects: string;
    emptyState: string;
  };
  blog: {
    eyebrow: string;
    title: string;
    description: string;
    viewAll: string;
    allFilter: string;
    types: Record<PostType, string>;
    leadStory: string;
    articlesLabel: string;
    telegraphLabel: string;
    readingTimeSuffix: string;
    tocTitle: string;
    sourceLabel: string;
    readSource: string;
    publishedLabel: string;
    backToBlog: string;
    copyCode: string;
    copiedCode: string;
    emptyState: string;
  };
  changelog: {
    eyebrow: string;
    title: string;
    description: string;
    viewAll: string;
    allFilter: string;
    types: Record<ChangelogType, string>;
    emptyState: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    description: string;
    directEmailLabel: string;
    locationLabel: string;
    responseTimeLabel: string;
    responseTimeValue: string;
    form: {
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      subjectLabel: string;
      subjectPlaceholder: string;
      messageLabel: string;
      messagePlaceholder: string;
      kvkkLabelPrefix: string;
      kvkkLinkLabel: string;
      kvkkLabelSuffix: string;
      crossBorderLabel: string;
      submitIdle: string;
      submitPending: string;
      successMessage: string;
      genericError: string;
      rateLimitError: string;
      validationError: string;
    };
    validation: {
      nameMin: string;
      nameMax: string;
      emailInvalid: string;
      subjectMax: string;
      messageMin: string;
      messageMax: string;
      kvkkRequired: string;
      honeypot: string;
    };
    tabs: {
      liveChat: string;
      classicForm: string;
    };
    socialBand: {
      eyebrow: string;
      title: string;
      directEmail: string;
      copyEmail: string;
      copiedEmail: string;
    };
  };
  chat: {
    eyebrow: string;
    title: string;
    subtitle: string;
    demoBadge: string;
    liveBadge: string;
    visitorNameLabel: string;
    visitorNamePlaceholder: string;
    firstMessageLabel: string;
    firstMessagePlaceholder: string;
    kvkkPrefix: string;
    kvkkLinkLabel: string;
    kvkkSuffix: string;
    kvkkRequiredHint: string;
    directHumanBadge: string;
    welcomeTitle: string;
    welcomeSubtitle: string;
    quickPrompts: string[];
    scrollToBottom: string;
    startButton: string;
    startingButton: string;
    composerPlaceholder: string;
    sendButton: string;
    attachFile: string;
    uploadingFile: string;
    fileLimitHint: string;
    archivedBanner: string;
    newSessionButton: string;
    typingLabel: string;
    statusSent: string;
    statusRead: string;
    emptyMessages: string;
    errorGeneric: string;
    errorFile: string;
  };
  adminChat: {
    eyebrow: string;
    title: string;
    filterAll: string;
    filterOpen: string;
    filterArchived: string;
    emptySessions: string;
    selectPrompt: string;
    archiveAction: string;
    reopenAction: string;
    deleteAction: string;
    deleteConfirm: string;
    replyPlaceholder: string;
    sendReply: string;
    demoNotice: string;
    unreadLabel: string;
    signOut: string;
  };
  privacy: {
    eyebrow: string;
    title: string;
    updatedLabel: string;
    versionLabel: string;
    sections: Array<{ heading: string; body: string[] }>;
  };
  commandPalette: {
    placeholder: string;
    empty: string;
    groups: {
      navigation: string;
      projects: string;
      posts: string;
      changelog: string;
      actions: string;
    };
    switchToOtherLocale: string;
    copyEmail: string;
    emailCopied: string;
  };
  footer: {
    rights: string;
    builtWith: string;
    navigationTitle: string;
    socialTitle: string;
    legalLink: string;
    statusText: string;
  };
  notFound: {
    code: string;
    title: string;
    description: string;
    backHome: string;
  };
  admin: {
    eyebrow: string;
    title: string;
    notice: string;
    statusLabel: string;
    statusValue: string;
    backHome: string;
  };
}

const tr: Dictionary = {
  meta: {
    siteTitle: 'Burak "cankoroot" Yaldız — Yazılım Mühendisi',
    siteDescription:
      'Sistem mimarisi, full-stack web ve mobil geliştirme üzerine çalışmalar, teknik yazılar ve gelişim günlüğü.',
    localeLabel: 'TR',
  },
  nav: {
    home: 'Ana Sayfa',
    about: 'Hakkımda',
    projects: 'Projeler',
    blog: 'Yazılar',
    changelog: 'Günlük',
    contact: 'İletişim',
    privacy: 'Gizlilik',
    commandHint: 'Ara...',
    openMenu: 'Menüyü aç',
    closeMenu: 'Menüyü kapat',
    skipToContent: 'İçeriğe geç',
    switchLanguage: 'EN',
  },
  hero: {
    eyebrow: 'CARBON // 01 — İSTANBUL, TR',
    titleLine1: 'Sert mimari,',
    titleLine2: 'sıfır gürültü.',
    subtitle:
      'Web, sistem mimarisi ve mobilde hesaplanabilir mühendislik. Gösterişsiz yüzeyler, deterministik veri yolları ve gerçek zamanlı WebGL sistemleri.',
    primaryCta: 'Projeleri aç',
    secondaryCta: 'İletişim kanalı',
    availabilityLabel: 'Durum',
    scrollHint: 'KAYDIR ↓',
  },
  about: {
    eyebrow: '01 / Profil',
    title: 'Mühendislik yaklaşımı ve deneyim',
    lead: 'Bir yazılım ürününün değeri, lansman günündeki görünümünden çok altı ay sonra ne kadar rahat değiştirilebildiğiyle ölçülür.',
    paragraphs: [
      'Ağırlıklı olarak TypeScript, Next.js, PostgreSQL, Node.js ve Flutter ekosistemlerinde çalışıyorum. Şema tasarımından önbellek stratejisine, arayüz mikro-etkileşimlerinden CI/CD boru hatlarına kadar ürünün uçtan uca sorumluluğunu almayı tercih ediyorum.',
      'Her yeni bağımlılığı uzun vadeli bir bakım maliyeti olarak görüyorum. Standart kütüphanelerle ve temiz veri sözleşmeleriyle çözülebilen problemleri gereksiz soyutlamalara boğmadan, yalın ve okunabilir tutuyorum.',
    ],
    principlesTitle: 'Çalışma ilkeleri',
    principles: [
      {
        index: '01',
        title: 'Önce veri modeli',
        body: 'İyi kurgulanmış bir ilişkisel şema ve net kısıtlamalar, uygulama katmanındaki onlarca savunmacı kontrolü ortadan kaldırır.',
      },
      {
        index: '02',
        title: 'Varsayılan olarak güvenlik',
        body: 'Girdi doğrulama, en az yetki ilkesi, RLS politikaları ve kişisel veri minimizasyonu sonradan eklenen yamalar değil, mimarinin parçasıdır.',
      },
      {
        index: '03',
        title: 'Sade ve erişilebilir arayüz',
        body: 'Okunabilir tipografi, dengeli boşluk kullanımı ve klavye ile rahat gezilebilirlik her projede önceliklidir.',
      },
    ],
    stackTitle: 'Teknik yığın',
    stackGroups: [
      {
        label: 'Web & Arayüz',
        items: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'Three.js / R3F'],
      },
      {
        label: 'Arka Uç & Veri',
        items: ['PostgreSQL', 'Prisma', 'Node.js', 'Redis', 'REST / SSE'],
      },
      {
        label: 'Mobil',
        items: ['Flutter', 'Dart', 'React Native', 'Offline Sync', 'SQLite'],
      },
      {
        label: 'Altyapı & Araçlar',
        items: ['Docker', 'Linux', 'GitHub Actions', 'OpenTelemetry', 'Vercel'],
      },
    ],
    experienceTitle: 'Seçilmiş deneyim',
    timeline: [
      {
        period: '2024 — Günümüz',
        role: 'Bağımsız Yazılım Mühendisi & Mimar',
        org: 'cankoroot Studio',
        note: 'B2B SaaS panelleri, yüksek hacimli PostgreSQL veri modelleri ve çapraz platform mobil uygulamalar.',
      },
      {
        period: '2022 — 2024',
        role: 'Kıdemli Full-Stack Mühendis',
        org: 'Kuzey Dijital Sistemler',
        note: 'Çok kiracılı gözlemlenebilirlik platformunun Next.js göçü ve sorgu gecikmelerinde %60 iyileşme.',
      },
      {
        period: '2020 — 2022',
        role: 'Yazılım Geliştirici (Mobil & API)',
        org: 'Vela Teknoloji',
        note: 'Çevrimdışı öncelikli saha operasyon uygulamasının Flutter ile sıfırdan geliştirilmesi ve eşitleme protokolü.',
      },
    ],
  },
  cursor: {
    view: 'İNCELE',
    read: 'OKU',
    copy: 'KOPYALA',
    copied: 'KOPYALANDI',
    pulse: 'PULSE',
    drag: 'SÜRÜKLE',
  },
  projects: {
    eyebrow: '02 // SEÇİLİ İŞLER',
    title: 'Sistemler ve ürünler',
    description:
      'Üretim baskısı altında doğrulanmış şema kararları, ölçülmüş gecikme metrikleri ve sadeleştirilmiş arayüzler.',
    viewAll: 'Tüm dizin',
    allFilter: 'Tümü',
    categories: {
      FULLSTACK: 'Full-Stack',
      SYSTEMS: 'Sistem',
      MOBILE: 'Mobil',
      AI: 'Yapay Zekâ',
      CREATIVE_3D: '3D & Shader',
    },
    viewModes: {
      index: 'INDEX',
      split: 'SPLIT',
    },
    schematic: {
      title: 'MİMARİ ŞEMA',
      hint: 'Düğümlere tıklayarak katman detaylarını incele',
      protocol: 'PROTOKOL',
      role: 'SORUMLULUK',
      metric: 'HEDEF / SLO',
    },
    featuredLabel: 'Öne Çıkan',
    detailTitle: 'Teknik özet',
    architectureTitle: 'Mimari notlar',
    highlightsTitle: 'Mühendislik kararları',
    metricsTitle: 'Ölçümler',
    techStackTitle: 'Yığın',
    yearLabel: 'Yıl',
    statusLabel: 'Durum',
    liveLink: 'Canlı sistem',
    sourceLink: 'Kaynak kod',
    backToProjects: 'Dizine dön',
    emptyState: 'Bu kategoride henüz yayınlanmış kayıt yok.',
  },
  blog: {
    eyebrow: '03 // YAZILAR & TELGRAF',
    title: 'Teknik notlar ve kaynaklı özetler',
    description:
      'PostgreSQL iç mekanikleri, çevrimdışı mobil eşitleme, güvenlik sınırları ve ekosistemden damıtılmış sinyaller.',
    viewAll: 'Tüm yayınlar',
    allFilter: 'Tümü',
    types: {
      ARTICLE: 'Makale',
      NEWS: 'Telgraf / Haber',
    },
    leadStory: 'MANŞET // DERİN İNCELEME',
    articlesLabel: 'MAKALELER',
    telegraphLabel: 'HABER TELGRAFI',
    readingTimeSuffix: 'dk',
    tocTitle: 'İçindekiler',
    sourceLabel: 'Kaynak',
    readSource: 'Birincil kaynak',
    publishedLabel: 'Yayın',
    backToBlog: 'Yayına dön',
    copyCode: 'Kopyala',
    copiedCode: 'Kopyalandı',
    emptyState: 'Bu filtreye uyan yayınlanmış kayıt bulunmuyor.',
  },
  changelog: {
    eyebrow: '04 / Gelişim Günlüğü',
    title: 'Değişiklik ve öğrenim kayıtları',
    description:
      'Sitede, araç setimde ve günlük mühendislik çalışmalarımda kaydedilen teknik adımlar.',
    viewAll: 'Tüm kayıtlar',
    allFilter: 'Tümü',
    types: {
      FEATURE: 'Özellik',
      IMPROVEMENT: 'İyileştirme',
      FIX: 'Düzeltme',
      LEARNING: 'Öğrenim',
    },
    emptyState: 'Bu türde henüz kayıt bulunmuyor.',
  },
  contact: {
    eyebrow: '05 / İletişim',
    title: 'Bir proje veya teknik konu üzerine konuşalım',
    description:
      'Mimari inceleme, ürün geliştirme ya da teknik danışmanlık talepleriniz için formu doldurabilir veya doğrudan e-posta gönderebilirsiniz.',
    directEmailLabel: 'Doğrudan e-posta',
    locationLabel: 'Konum',
    responseTimeLabel: 'Tahmini dönüş',
    responseTimeValue: 'Genellikle 1–2 iş günü',
    form: {
      nameLabel: 'Ad Soyad',
      namePlaceholder: 'Adınız ve soyadınız',
      emailLabel: 'E-posta',
      emailPlaceholder: 'ornek@alanadi.com',
      subjectLabel: 'Konu (isteğe bağlı)',
      subjectPlaceholder: 'Proje, danışmanlık veya teknik soru',
      messageLabel: 'Mesaj',
      messagePlaceholder: 'Kapsam, zaman planı veya teknik bağlamdan kısaca bahsedin.',
      kvkkLabelPrefix: '',
      kvkkLinkLabel: 'KVKK Aydınlatma Metni',
      kvkkLabelSuffix:
        '’ni okudum; paylaştığım bilgilerin yalnızca talebimi yanıtlamak amacıyla işleneceğini anlıyorum.',
      crossBorderLabel:
        'İsteğe bağlı (KVKK m.9): Mesajımın yurt dışında barındırılan altyapıda (Supabase / Vercel) saklanmasına ve işlenmesine açık rıza veriyorum.',
      submitIdle: 'Mesajı gönder',
      submitPending: 'Gönderiliyor...',
      successMessage:
        'Mesajınız alındı. En kısa sürede belirttiğiniz e-posta adresi üzerinden dönüş yapacağım.',
      genericError:
        'Mesaj gönderilirken beklenmeyen bir sorun oluştu. Lütfen daha sonra tekrar deneyin.',
      rateLimitError:
        'Kısa süre içinde çok fazla istek gönderildi. Lütfen birkaç dakika bekleyip tekrar deneyin.',
      validationError: 'Lütfen işaretli alanları kontrol ederek tekrar gönderin.',
    },
    validation: {
      nameMin: 'Ad en az 2 karakter olmalıdır.',
      nameMax: 'Ad en fazla 80 karakter olabilir.',
      emailInvalid: 'Geçerli bir e-posta adresi girin.',
      subjectMax: 'Konu en fazla 120 karakter olabilir.',
      messageMin: 'Mesaj en az 10 karakter olmalıdır.',
      messageMax: 'Mesaj en fazla 2000 karakter olabilir.',
      kvkkRequired: 'Devam etmek için aydınlatma metnini onaylamanız gerekir.',
      honeypot: 'Geçersiz form gönderimi.',
    },
    tabs: {
      liveChat: 'Canlı Hat',
      classicForm: 'Klasik Form',
    },
    socialBand: {
      eyebrow: 'DOĞRUDAN KANALLAR',
      title: 'Diğer iletişim hatları',
      directEmail: 'E-posta gönder',
      copyEmail: 'Adresi kopyala',
      copiedEmail: 'Kopyalandı',
    },
  },
  chat: {
    eyebrow: 'CANLI HAT // ANLIK',
    title: 'Doğrudan teknik sohbet',
    subtitle:
      'HttpOnly anonim oturum çereziyle sohbet geçmişiniz tarayıcınızda korunur. En fazla 10 MB görsel veya belge ekleyebilirsiniz.',
    demoBadge: 'DEMO MODU (BELLEK)',
    liveBadge: 'CANLI REALTIME',
    visitorNameLabel: 'Ad / Takma ad (isteğe bağlı)',
    visitorNamePlaceholder: 'Boş bırakırsanız otomatik atanır',
    firstMessageLabel: 'İlk mesaj (isteğe bağlı)',
    firstMessagePlaceholder: 'Proje, mimari soru veya kapsamdan bahsedin...',
    kvkkPrefix: '',
    kvkkLinkLabel: 'KVKK Aydınlatma Metni',
    kvkkSuffix:
      '’ni okudum; canlı sohbet için yalnızca oturum çerezi ve mesaj içeriğimin işleneceğini anlıyorum.',
    kvkkRequiredHint: 'İlk mesajı göndermek için önce KVKK kutusunu onaylayın.',
    directHumanBadge: 'Doğrudan İnsan İletişimi',
    welcomeTitle: 'Doğrudan Burak ile konuşuyorsun.',
    welcomeSubtitle:
      'Karşında bir yapay zeka botu yok — mesajın doğrudan bana düşer. Proje, sistem mimarisi, mobil geliştirme veya iş birliği hakkında yazabilir ya da dosya paylaşabilirsin.',
    quickPrompts: [
      'Yeni proje / mimari görüşmesi',
      'Full-Stack / Mobil danışmanlık',
      'Kısa bir merhaba & soru',
    ],
    scrollToBottom: 'En alta kaydır',
    startButton: 'Canlı sohbeti başlat',
    startingButton: 'Oturum açılıyor...',
    composerPlaceholder: "Burak'a mesaj yazın...",
    sendButton: 'Gönder',
    attachFile: 'Dosya ekle',
    uploadingFile: 'Yükleniyor...',
    fileLimitHint: 'PNG, JPG, WEBP, GIF, PDF, TXT, MD, ZIP — maks. 10 MB',
    archivedBanner:
      'Bu konuşma arşivlendi. Yeni bir mesaj göndermek için yeni oturum başlatabilirsiniz.',
    newSessionButton: 'Yeni sohbet başlat',
    typingLabel: 'Yazıyor...',
    statusSent: 'İletildi',
    statusRead: 'Okundu',
    emptyMessages: 'İlk mesajınızı yazarak konuşmayı başlatın.',
    errorGeneric: 'İşlem tamamlanamadı. Lütfen tekrar deneyin.',
    errorFile: 'Dosya doğrulanamadı veya 10 MB sınırını aşıyor.',
  },
  adminChat: {
    eyebrow: 'ADMIN // CANLI GELEN KUTUSU',
    title: 'Canlı Sohbet Konsolu',
    filterAll: 'Tümü',
    filterOpen: 'Açık',
    filterArchived: 'Arşiv',
    emptySessions: 'Gösterilecek sohbet oturumu yok.',
    selectPrompt: 'Mesajları görmek için soldan bir oturum seçin.',
    archiveAction: 'Arşivle',
    reopenAction: 'Yeniden aç',
    deleteAction: 'Kalıcı sil',
    deleteConfirm:
      'Bu oturum, tüm mesajlar ve ek dosyalar kalıcı olarak silinecek. Onaylıyor musunuz?',
    replyPlaceholder: 'Ziyaretçiye yanıt yazın...',
    sendReply: 'Yanıtla',
    demoNotice:
      'Yerel demo modu aktif (Supabase env tanımlı değil). Üretimde Supabase Auth zorunludur.',
    unreadLabel: 'okunmamış',
    signOut: 'Çıkış',
  },
  privacy: {
    eyebrow: 'Yasal / KVKK',
    title: 'Gizlilik ve Aydınlatma Metni',
    updatedLabel: 'Son güncelleme',
    versionLabel: 'Metin sürümü',
    sections: [
      {
        heading: '1. Veri Sorumlusu ve Kapsam',
        body: [
          'Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında cankoroot.dev iletişim formu ve canlı sohbet (ChatSession / ChatMessage / chat-attachments) verilerinin işlenmesine ilişkin bilgi verir.',
          'Veri sorumlusu: Burak "cankoroot" Yaldız. Başvurularınız için doğrudan iletisim@cankoroot.dev adresini kullanabilirsiniz.',
        ],
      },
      {
        heading: '2. İşlenen Veriler ve Çerezler',
        body: [
          'Yalnızca ad/takma ad, e-posta (formda), isteğe bağlı konu, mesaj/sohbet içeriği ve isteğe bağlı dosya ekleri işlenir. Reklam/analitik izleme çerezi yoktur; yalnızca zorunlu teknik çerezler (cankoroot_chat_session HttpOnly/SameSite=Lax/1 yıl ve /admin için Supabase Auth) kullanılır.',
          'Ham IP adresi veya tarayıcı User-Agent bilgisi veritabanına kaydedilmez. Kötüye kullanımı önlemek amacıyla uygulanan geçici istek sınırlaması yalnızca sunucu belleğinde tuz eklenmiş tek yönlü HMAC-SHA256 özeti ile tutulur ve otomatik olarak temizlenir.',
        ],
      },
      {
        heading: '3. İşleme Amacı ve Saklama Süresi',
        body: [
          'Paylaşılan bilgiler yalnızca tarafınıza dönüş yapmak ve proje veya iletişim talebinizi yönetmek amacıyla işlenir. Pazarlama listelerine eklenmez ve üçüncü taraflara satılmaz.',
          'Her iletişim kaydı ve canlı sohbet oturumu (bağlı mesajlar ve chat-attachments ekleri dahil) 365 gün (1 yıl) sonunda veya admin kalıcı silme (hard-delete + Storage temizliği) ile yok edilir.',
        ],
      },
      {
        heading: '4. Yurt Dışı Aktarım (2024 KVKK m.9 Reformu)',
        body: [
          'Veritabanı ve barındırma altyapısı yurt dışında (Supabase / Vercel) çalışabilir. Formdaki açık rıza kutusu aydınlatmadan ayrı, isteğe bağlı ve ön-işaretsiz olup yalnızca arızi açık rıza (m.9/6-a) beyanı içindir; kalıcı/düzenli ölçekte 5 iş günü içinde KVKK Kurumu’na bildirilen Standart Sözleşme (SCC) veya yurt içi barındırma esas alınır. Dilerseniz yandaki mailto: kanalını kullanabilirsiniz.',
        ],
      },
      {
        heading: '5. Haklarınız ve Başvuru',
        body: [
          'KVKK m.11 kapsamındaki haklarınıza ilişkin başvurularınızı Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ uyarınca iletisim@cankoroot.dev adresine iletebilirsiniz; talepler en geç 30 gün içinde ücretsiz sonuçlandırılır (m.14 şikâyet hakkı saklıdır).',
        ],
      },
    ],
  },
  commandPalette: {
    placeholder: 'Sayfa, proje veya yazı ara...',
    empty: 'Eşleşen sonuç bulunamadı.',
    groups: {
      navigation: 'Gezinme',
      projects: 'Projeler',
      posts: 'Yazılar',
      changelog: 'Günlük',
      actions: 'Hızlı İşlemler',
    },
    switchToOtherLocale: 'Dili İngilizce yap (EN)',
    copyEmail: 'E-posta adresini kopyala',
    emailCopied: 'E-posta panoya kopyalandı',
  },
  footer: {
    rights: 'Tüm hakları saklıdır.',
    builtWith: 'Next.js, TypeScript, Tailwind CSS ve Prisma ile geliştirildi.',
    navigationTitle: 'Dizin',
    socialTitle: 'Bağlantılar',
    legalLink: 'KVKK & Gizlilik',
    statusText: 'İstanbul · UTC+3',
  },
  notFound: {
    code: '404',
    title: 'Aradığınız sayfa bulunamadı',
    description: 'Bağlantı taşınmış, kaldırılmış veya yanlış yazılmış olabilir.',
    backHome: 'Ana sayfaya dön',
  },
  admin: {
    eyebrow: 'Yönetim / Kısıtlı Alan',
    title: 'Yönetim paneli şu an kapalı',
    notice:
      'Supabase Auth oturum katmanı henüz bağlanmadığı için tüm yönetim aksiyonları varsayılan olarak reddediliyor (fail-closed, HTTP 401).',
    statusLabel: 'Kimlik doğrulama durumu',
    statusValue: 'Bağlı değil (401)',
    backHome: 'Siteye dön',
  },
};

const en: Dictionary = {
  meta: {
    siteTitle: 'Burak "cankoroot" Yaldız — Software Engineer',
    siteDescription:
      'Selected work, technical notes, and engineering changelog across systems architecture, full-stack web, and mobile.',
    localeLabel: 'EN',
  },
  nav: {
    home: 'Home',
    about: 'About',
    projects: 'Projects',
    blog: 'Writing',
    changelog: 'Changelog',
    contact: 'Contact',
    privacy: 'Privacy',
    commandHint: 'Search...',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    skipToContent: 'Skip to content',
    switchLanguage: 'TR',
  },
  hero: {
    eyebrow: 'CARBON // 01 — ISTANBUL, TR',
    titleLine1: 'Hard geometry,',
    titleLine2: 'zero noise.',
    subtitle:
      'Measurable engineering across web, distributed backends, and mobile. Unvarnished surfaces, deterministic data paths, and real-time WebGL systems.',
    primaryCta: 'Open index',
    secondaryCta: 'Direct channel',
    availabilityLabel: 'Status',
    scrollHint: 'SCROLL ↓',
  },
  about: {
    eyebrow: '01 / Profile',
    title: 'Engineering approach & background',
    lead: 'The quality of a software system is measured less by launch day than by how calmly it can be changed six months later.',
    paragraphs: [
      'I primarily work across TypeScript, Next.js, PostgreSQL, Node.js, and Flutter. I prefer owning features end to end — from relational schema constraints and caching strategy down to interface choreography and CI/CD.',
      'Every new dependency carries a long-term maintenance cost. When a problem can be solved cleanly with standard primitives and explicit contracts, I keep the abstraction shallow and readable.',
    ],
    principlesTitle: 'Working principles',
    principles: [
      {
        index: '01',
        title: 'Data model first',
        body: 'A well-normalized relational schema with explicit constraints eliminates dozens of defensive checks in application code.',
      },
      {
        index: '02',
        title: 'Security by default',
        body: 'Input validation, least privilege, Row Level Security, and strict data minimization are architectural baselines, not patches.',
      },
      {
        index: '03',
        title: 'Legible & keyboard-first UI',
        body: 'Clear typographic hierarchy, disciplined spacing, and responsive keyboard navigation come before ornament.',
      },
    ],
    stackTitle: 'Technical stack',
    stackGroups: [
      {
        label: 'Web & UI',
        items: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'Three.js / R3F'],
      },
      {
        label: 'Backend & Data',
        items: ['PostgreSQL', 'Prisma', 'Node.js', 'Redis', 'REST / SSE'],
      },
      {
        label: 'Mobile',
        items: ['Flutter', 'Dart', 'React Native', 'Offline Sync', 'SQLite'],
      },
      {
        label: 'Infra & Tooling',
        items: ['Docker', 'Linux', 'GitHub Actions', 'OpenTelemetry', 'Vercel'],
      },
    ],
    experienceTitle: 'Selected experience',
    timeline: [
      {
        period: '2024 — Present',
        role: 'Independent Software Engineer & Architect',
        org: 'cankoroot Studio',
        note: 'B2B SaaS dashboards, high-throughput PostgreSQL data models, and cross-platform mobile applications.',
      },
      {
        period: '2022 — 2024',
        role: 'Senior Full-Stack Engineer',
        org: 'Kuzey Digital Systems',
        note: 'Led the Next.js migration of a multi-tenant observability suite and reduced query latency by 60%.',
      },
      {
        period: '2020 — 2022',
        role: 'Software Developer (Mobile & API)',
        org: 'Vela Technology',
        note: 'Built an offline-first field operations app in Flutter along with a deterministic delta-sync protocol.',
      },
    ],
  },
  cursor: {
    view: 'VIEW',
    read: 'READ',
    copy: 'COPY',
    copied: 'COPIED',
    pulse: 'PULSE',
    drag: 'DRAG',
  },
  projects: {
    eyebrow: '02 // SELECTED WORK',
    title: 'Systems & products',
    description:
      'Schema decisions tested under load, measured latency budgets, and stripped-back operational interfaces.',
    viewAll: 'Full index',
    allFilter: 'All',
    categories: {
      FULLSTACK: 'Full-Stack',
      SYSTEMS: 'Systems',
      MOBILE: 'Mobile',
      AI: 'AI',
      CREATIVE_3D: '3D & Shader',
    },
    viewModes: {
      index: 'INDEX',
      split: 'SPLIT',
    },
    schematic: {
      title: 'ARCHITECTURE SCHEMATIC',
      hint: 'Click any node to inspect layer responsibilities',
      protocol: 'PROTOCOL',
      role: 'RESPONSIBILITY',
      metric: 'TARGET / SLO',
    },
    featuredLabel: 'Featured',
    detailTitle: 'Technical overview',
    architectureTitle: 'Architecture notes',
    highlightsTitle: 'Engineering calls',
    metricsTitle: 'Metrics',
    techStackTitle: 'Stack',
    yearLabel: 'Year',
    statusLabel: 'Status',
    liveLink: 'Live system',
    sourceLink: 'Source code',
    backToProjects: 'Back to index',
    emptyState: 'No published records match this category yet.',
  },
  blog: {
    eyebrow: '03 // WRITING & TELEGRAPH',
    title: 'Technical notes & attributed briefs',
    description:
      'PostgreSQL internals, offline-first mobile sync, runtime security boundaries, and distilled ecosystem signals.',
    viewAll: 'All dispatches',
    allFilter: 'All',
    types: {
      ARTICLE: 'Article',
      NEWS: 'Telegraph',
    },
    leadStory: 'LEAD // DEEP DIVE',
    articlesLabel: 'ARTICLES',
    telegraphLabel: 'NEWS TELEGRAPH',
    readingTimeSuffix: 'min',
    tocTitle: 'On this page',
    sourceLabel: 'Source',
    readSource: 'Primary source',
    publishedLabel: 'Published',
    backToBlog: 'Back to index',
    copyCode: 'Copy',
    copiedCode: 'Copied',
    emptyState: 'No published dispatches match this filter yet.',
  },
  changelog: {
    eyebrow: '04 / Changelog',
    title: 'Development & learning log',
    description:
      'A chronological record of shipped updates, tooling improvements, bug fixes, and study notes.',
    viewAll: 'Full log',
    allFilter: 'All',
    types: {
      FEATURE: 'Feature',
      IMPROVEMENT: 'Improvement',
      FIX: 'Fix',
      LEARNING: 'Learning',
    },
    emptyState: 'No entries match this filter yet.',
  },
  contact: {
    eyebrow: '05 / Contact',
    title: 'Start a technical conversation',
    description:
      'Reach out regarding architecture reviews, product builds, or engineering advisory using the form below or direct email.',
    directEmailLabel: 'Direct email',
    locationLabel: 'Location',
    responseTimeLabel: 'Response time',
    responseTimeValue: 'Usually within 1–2 business days',
    form: {
      nameLabel: 'Full Name',
      namePlaceholder: 'Your name',
      emailLabel: 'Email',
      emailPlaceholder: 'you@domain.com',
      subjectLabel: 'Subject (optional)',
      subjectPlaceholder: 'Project, advisory, or technical question',
      messageLabel: 'Message',
      messagePlaceholder: 'Briefly share scope, timeline, or technical context.',
      kvkkLabelPrefix: 'I have read the ',
      kvkkLinkLabel: 'Privacy & KVKK Notice',
      kvkkLabelSuffix:
        ' and understand my details will be used solely to respond to this inquiry.',
      crossBorderLabel:
        'Optional (KVKK Art. 9): I explicitly consent to storage and processing on international hosting infrastructure (Supabase / Vercel).',
      submitIdle: 'Send message',
      submitPending: 'Sending...',
      successMessage:
        'Your message has been received. I will reply via the email address provided.',
      genericError:
        'Something went wrong while sending your message. Please try again shortly.',
      rateLimitError:
        'Too many requests in a short window. Please wait a few minutes and try again.',
      validationError: 'Please review the highlighted fields and resubmit.',
    },
    validation: {
      nameMin: 'Name must be at least 2 characters.',
      nameMax: 'Name must be 80 characters or fewer.',
      emailInvalid: 'Please enter a valid email address.',
      subjectMax: 'Subject must be 120 characters or fewer.',
      messageMin: 'Message must be at least 10 characters.',
      messageMax: 'Message must be 2000 characters or fewer.',
      kvkkRequired: 'Please acknowledge the privacy notice to continue.',
      honeypot: 'Invalid form submission.',
    },
    tabs: {
      liveChat: 'Live Line',
      classicForm: 'Classic Form',
    },
    socialBand: {
      eyebrow: 'DIRECT CHANNELS',
      title: 'Alternative contact lines',
      directEmail: 'Send email',
      copyEmail: 'Copy address',
      copiedEmail: 'Copied',
    },
  },
  chat: {
    eyebrow: 'LIVE LINE // REALTIME',
    title: 'Direct engineering chat',
    subtitle:
      'Your session persists via a strictly scoped HttpOnly cookie. Attach images or documents up to 10 MB.',
    demoBadge: 'DEMO MODE (MEMORY)',
    liveBadge: 'LIVE REALTIME',
    visitorNameLabel: 'Name / Handle (optional)',
    visitorNamePlaceholder: 'Leave blank for auto alias',
    firstMessageLabel: 'Opening message (optional)',
    firstMessagePlaceholder: 'Share scope, architecture question, or context...',
    kvkkPrefix: 'I have read the ',
    kvkkLinkLabel: 'Privacy & KVKK Notice',
    kvkkSuffix:
      ' and understand only the session cookie and message content are processed for live chat.',
    kvkkRequiredHint: 'Please check the KVKK box before sending your first message.',
    directHumanBadge: 'Direct Human Line',
    welcomeTitle: 'You are talking directly to Burak.',
    welcomeSubtitle:
      'No AI bot here — your message lands straight in my inbox. Ask about projects, systems architecture, mobile builds, collaboration, or share a file.',
    quickPrompts: [
      'New project / architecture discussion',
      'Full-Stack / Mobile advisory',
      'Quick hello & question',
    ],
    scrollToBottom: 'Scroll to bottom',
    startButton: 'Start live session',
    startingButton: 'Opening session...',
    composerPlaceholder: 'Message Burak...',
    sendButton: 'Send',
    attachFile: 'Attach file',
    uploadingFile: 'Uploading...',
    fileLimitHint: 'PNG, JPG, WEBP, GIF, PDF, TXT, MD, ZIP — max 10 MB',
    archivedBanner:
      'This conversation is archived. Start a new session to send further messages.',
    newSessionButton: 'Start new session',
    typingLabel: 'Typing...',
    statusSent: 'Sent',
    statusRead: 'Read',
    emptyMessages: 'Send your first message to begin.',
    errorGeneric: 'Action could not be completed. Please try again.',
    errorFile: 'File failed verification or exceeds the 10 MB limit.',
  },
  adminChat: {
    eyebrow: 'ADMIN // LIVE INBOX',
    title: 'Live Chat Console',
    filterAll: 'All',
    filterOpen: 'Open',
    filterArchived: 'Archived',
    emptySessions: 'No chat sessions match this filter.',
    selectPrompt: 'Select a session on the left to inspect messages.',
    archiveAction: 'Archive',
    reopenAction: 'Reopen',
    deleteAction: 'Hard delete',
    deleteConfirm:
      'Permanently delete this session, all messages, and attachments?',
    replyPlaceholder: 'Write a reply to the visitor...',
    sendReply: 'Reply',
    demoNotice:
      'Local demo mode active (Supabase env not configured). Supabase Auth is strictly enforced in production.',
    unreadLabel: 'unread',
    signOut: 'Sign out',
  },
  privacy: {
    eyebrow: 'Legal / Privacy',
    title: 'Privacy & KVKK Notice',
    updatedLabel: 'Last updated',
    versionLabel: 'Policy version',
    sections: [
      {
        heading: '1. Data Controller & Scope',
        body: [
          'This notice explains how personal information submitted through the contact form and live chat (ChatSession / ChatMessage / chat-attachments) on cankoroot.dev is processed under Law No. 6698 (KVKK).',
          'Data controller: Burak "cankoroot" Yaldız. For privacy inquiries, contact iletisim@cankoroot.dev.',
        ],
      },
      {
        heading: '2. Data Minimization & Essential Cookies',
        body: [
          'Only name/alias, email (contact form), optional subject, message/chat content, and optional attachments are stored. Zero tracking/analytics cookies are used; only essential session cookies (cankoroot_chat_session HttpOnly/SameSite=Lax/1 year and Supabase Auth for /admin) are set.',
          'Raw IP addresses and browser User-Agent strings are never persisted to the database. Transient abuse rate-limiting keeps only a salted one-way HMAC-SHA256 digest in server memory and evicts expired entries automatically.',
        ],
      },
      {
        heading: '3. Purpose & Retention',
        body: [
          'Submitted information is processed solely to reply to your inquiry and coordinate potential collaboration. It is never sold or added to marketing lists.',
          'Each contact record and live chat session (including cascaded messages and chat-attachments objects) is retained for 365 days (1 year) and permanently erased via hard-delete + Storage cleanup.',
        ],
      },
      {
        heading: '4. Cross-Border Infrastructure (2024 KVKK Art. 9 Reform)',
        body: [
          'Database and hosting infrastructure may operate on international providers (Supabase / Vercel). The optional, never-pre-checked consent checkbox is separate from this notice and captures incidental explicit consent (Art. 9/6-a) only; at permanent/regular production scale, Standard Contractual Clauses (SCC) notified to the Authority within 5 business days or domestic hosting govern transfers. Direct mailto: remains available beside the form.',
        ],
      },
      {
        heading: '5. Your Rights & Requests',
        body: [
          'Under KVKK Article 11 you may submit identity-verified requests to iletisim@cankoroot.dev pursuant to the Communiqué on Applications to Data Controllers; valid inquiries are answered free of charge within 30 days (Art. 14 complaint right reserved).',
        ],
      },
    ],
  },
  commandPalette: {
    placeholder: 'Search pages, projects, or writing...',
    empty: 'No matching results found.',
    groups: {
      navigation: 'Navigation',
      projects: 'Projects',
      posts: 'Writing',
      changelog: 'Changelog',
      actions: 'Quick Actions',
    },
    switchToOtherLocale: 'Switch language to Turkish (TR)',
    copyEmail: 'Copy email address',
    emailCopied: 'Email copied to clipboard',
  },
  footer: {
    rights: 'All rights reserved.',
    builtWith: 'Built with Next.js, TypeScript, Tailwind CSS, and Prisma.',
    navigationTitle: 'Index',
    socialTitle: 'Links',
    legalLink: 'Privacy & KVKK',
    statusText: 'Istanbul · UTC+3',
  },
  notFound: {
    code: '404',
    title: 'Page not found',
    description: 'The requested route may have moved, been removed, or been mistyped.',
    backHome: 'Back to home',
  },
  admin: {
    eyebrow: 'Admin / Restricted Area',
    title: 'Administration console is currently locked',
    notice:
      'Supabase Auth session verification is not connected yet, so all administrative actions fail closed by default (HTTP 401).',
    statusLabel: 'Authentication status',
    statusValue: 'Disconnected (401)',
    backHome: 'Return to site',
  },
};

const DICTIONARIES: Record<Locale, Dictionary> = { tr, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
