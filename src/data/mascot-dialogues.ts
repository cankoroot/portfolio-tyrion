import type { Locale } from '@/types/content';

export type MascotId = 'bit' | 'byte';
export type MascotEmote = 'spark' | 'heart' | 'wave';
export type MascotRouteContext =
  | 'home'
  | 'projects'
  | 'blog'
  | 'changelog'
  | 'cv'
  | 'contact'
  | 'general';

export interface DialogueLine {
  speaker: MascotId;
  text: string;
  emote?: MascotEmote;
}

export interface DialogueScene {
  id: string;
  context: MascotRouteContext;
  lines: DialogueLine[];
}

const SCENES: Record<Locale, DialogueScene[]> = {
  tr: [
    {
      id: 'home-monolith-tr',
      context: 'home',
      lines: [
        {
          speaker: 'bit',
          text: 'Bip! Arka plandaki 42 dilimli karbon türbin hâlâ 60 FPS dönüyor.',
          emote: 'spark',
        },
        {
          speaker: 'byte',
          text: 'Miyav. Fareyle üstünden geçince turuncu çekirdek ısınıyor, denedin mi?',
        },
        {
          speaker: 'bit',
          text: 'CARBON // 01 disiplini: sıfır gökkuşağı gradyan, tek sinyal rengi #ff4d00.',
        },
        {
          speaker: 'byte',
          text: 'Alt sayfalara geçince GPU tüketimini sıfırlıyor. Kedi uykusundan bile tasarruflu.',
          emote: 'heart',
        },
      ],
    },
    {
      id: 'home-shortcuts-tr',
      context: 'home',
      lines: [
        {
          speaker: 'byte',
          text: 'Burak Adana / Sakarya hattında kodlarken biz de aşağıda devriye geziyoruz.',
          emote: 'wave',
        },
        {
          speaker: 'bit',
          text: 'Hızlı rota geçişi için Ctrl+K ile komut paletini açabilirsin.',
        },
        {
          speaker: 'byte',
          text: 'Ya da klavyeden T tuşuna basıp gizli terminale "help" yaz.',
        },
        {
          speaker: 'bit',
          text: 'İpucu: "mascots" yazınca bizi istediğin an geri çağırabilirsin!',
          emote: 'spark',
        },
      ],
    },
    {
      id: 'projects-arch-tr',
      context: 'projects',
      lines: [
        {
          speaker: 'bit',
          text: 'Tarama tamamlandı: her projede etkileşimli React Flow mimari şeması var.',
          emote: 'spark',
        },
        {
          speaker: 'byte',
          text: 'INDEX görünümünde satırların üzerine gelince kapak portalı fareyi takip ediyor.',
        },
        {
          speaker: 'bit',
          text: 'SPLIT moduna geçip detayları tek ekranda kıyaslamak da çok temiz.',
        },
        {
          speaker: 'byte',
          text: 'Düğümlere tıklayıp SLO ve protokol okumayı unutma. Sürpriz yok, ölçüm var.',
        },
      ],
    },
    {
      id: 'projects-stack-tr',
      context: 'projects',
      lines: [
        {
          speaker: 'byte',
          text: 'PostgreSQL SKIP LOCKED kuyruğu mu? Broker kurmaya gerek kalmayan favori numaram.',
        },
        {
          speaker: 'bit',
          text: 'Yanında Next.js App Router, Prisma 7 ve offline-first Flutter/SQLite eşitlemesi.',
          emote: 'spark',
        },
        {
          speaker: 'byte',
          text: 'Sanki kedi maması kutusu gibi her katman yerli yerinde.',
        },
        {
          speaker: 'bit',
          text: 'Her projenin altında ADR karar kayıtları da duruyor — ödünleşimleri saklamıyoruz.',
        },
      ],
    },
    {
      id: 'blog-reading-tr',
      context: 'blog',
      lines: [
        {
          speaker: 'byte',
          text: 'Burak bu yazıları kahve ve derin okuma eşliğinde yazdı. Reklam yok, popup yok.',
          emote: 'heart',
        },
        {
          speaker: 'bit',
          text: 'Kod bloklarının üstünde tek tık kopyala butonu aktif; Shiki ile renklendirildi.',
        },
        {
          speaker: 'byte',
          text: 'Şu an vaktin yoksa "Kaydet"e bas; B tuşuyla okuma listenden geri açarsın.',
        },
        {
          speaker: 'bit',
          text: 'Tamamen tarayıcında saklanıyor, sunucuya hiçbir okuma listen gönderilmiyor!',
          emote: 'spark',
        },
      ],
    },
    {
      id: 'changelog-now-tr',
      context: 'changelog',
      lines: [
        {
          speaker: 'bit',
          text: 'Üstteki Now kartları canlı: kitap, film ve öğrenilen dil doğrudan veritabanından geliyor.',
        },
        {
          speaker: 'byte',
          text: 'Her sürüm notu küçük ama gerçek bir iyileştirme. Şişirme PR yok.',
          emote: 'spark',
        },
        {
          speaker: 'bit',
          text: 'Shipping disiplini böyle çalışır: küçük adım, doğrula, yayına al.',
        },
        {
          speaker: 'byte',
          text: 'Bir sonraki sürümde bana piksel balık ikram edilsin lütfen.',
          emote: 'heart',
        },
      ],
    },
    {
      id: 'cv-profile-tr',
      context: 'cv',
      lines: [
        {
          speaker: 'bit',
          text: 'SUBÜ Ön-Yüz Yazılım Geliştirme — beklenen mezuniyet Haziran 2027.',
          emote: 'spark',
        },
        {
          speaker: 'byte',
          text: 'Reopiya’da tek başına ERP-Lite ön yüzü, Software Persona’da 4 MVP...',
        },
        {
          speaker: 'bit',
          text: 'Ve NASA Space Apps Hackathon’da Takım 316+1 Vice Captain!',
        },
        {
          speaker: 'byte',
          text: 'Sağ üstteki "PDF / Yazdır" butonu tertemiz A4 çıktı veriyor, ekstra boşluk yok.',
          emote: 'wave',
        },
      ],
    },
    {
      id: 'contact-human-tr',
      context: 'contact',
      lines: [
        {
          speaker: 'byte',
          text: 'Önemli duyuru: yukarıdaki canlı sohbette yapay zekâ botu yok.',
          emote: 'wave',
        },
        {
          speaker: 'bit',
          text: 'Doğrulandı. Mesajın doğrudan gerçek insan Burak’ın ekranına düşüyor.',
          emote: 'spark',
        },
        {
          speaker: 'byte',
          text: 'Klasik form istersen sekmeden geçebilir, 10 MB’a kadar dosya da bırakabilirsin.',
        },
        {
          speaker: 'bit',
          text: 'Hatırlatma: parola veya özel kimlik numarası paylaşma, KVKK’ya saygılıyız.',
        },
      ],
    },
    {
      id: 'general-engineering-tr',
      context: 'general',
      lines: [
        {
          speaker: 'bit',
          text: 'Bip! İpucu: her yeni bağımlılık aslında uzun vadeli bir bakım borcudur.',
        },
        {
          speaker: 'byte',
          text: 'Ama ben sıfır bağımlılıklı 18x18 piksel kediyim. Bakımım sadece biraz tık.',
          emote: 'heart',
        },
        {
          speaker: 'bit',
          text: 'TypeScript strict modu açık mı? Açık.',
        },
        {
          speaker: 'byte',
          text: 'Güzel, o zaman "any" canavarları bu sitede uyuyamaz.',
          emote: 'spark',
        },
      ],
    },
    {
      id: 'general-theme-tr',
      context: 'general',
      lines: [
        {
          speaker: 'byte',
          text: 'Düz siyah #000 değil, mat karbon #0a0b0c. Gözlerim rahat etti.',
        },
        {
          speaker: 'bit',
          text: 'Piksel SVG sprite’larımız crispEdges ile keskin; sıfır bulanıklık, sıfır ekstra ağ isteği.',
          emote: 'spark',
        },
        {
          speaker: 'byte',
          text: 'İstersen üstümüze tıklayıp dürtebilirsin. Isırmam.',
        },
        {
          speaker: 'bit',
          text: 'Ben de kısa devre yapmam. Söz.',
          emote: 'wave',
        },
      ],
    },
    {
      id: 'general-shortcuts-tr',
      context: 'general',
      lines: [
        {
          speaker: 'bit',
          text: 'Klavye kısayollarını görmek için herhangi bir anda "?" tuşuna basabilirsin.',
        },
        {
          speaker: 'byte',
          text: '1-5 arası rakamlarla ana sayfalar arasında ışınlanılıyor.',
          emote: 'spark',
        },
        {
          speaker: 'bit',
          text: 'T ile terminali açıp "perf" yazarsan canlı FPS ve WebGL durumunu da görürsün.',
        },
        {
          speaker: 'byte',
          text: 'Rahatsız olursan balondaki × tuşuna bas; bu oturumda sessizce uyuruz.',
        },
      ],
    },
  ],
  en: [
    {
      id: 'home-monolith-en',
      context: 'home',
      lines: [
        {
          speaker: 'bit',
          text: 'Beep! That 42-slice carbon turbine behind us is spinning smoothly at 60 FPS.',
          emote: 'spark',
        },
        {
          speaker: 'byte',
          text: 'Meow. Hover across it and the orange core lights up — did you try clicking?',
        },
        {
          speaker: 'bit',
          text: 'CARBON // 01 rule: zero rainbow gradients, one signal color: #ff4d00.',
        },
        {
          speaker: 'byte',
          text: 'On subpages it pauses GPU frames completely. Quieter than a cat nap.',
          emote: 'heart',
        },
      ],
    },
    {
      id: 'home-shortcuts-en',
      context: 'home',
      lines: [
        {
          speaker: 'byte',
          text: 'While Burak builds from Adana / Sakarya, we patrol the bottom bezel.',
          emote: 'wave',
        },
        {
          speaker: 'bit',
          text: 'Hit Ctrl+K anytime to summon the command palette and jump routes fast.',
        },
        {
          speaker: 'byte',
          text: 'Or press T to open the interactive shell and run "help".',
        },
        {
          speaker: 'bit',
          text: 'Pro tip: run "mascots" in the shell whenever you want us back!',
          emote: 'spark',
        },
      ],
    },
    {
      id: 'projects-arch-en',
      context: 'projects',
      lines: [
        {
          speaker: 'bit',
          text: 'Scan complete: every project ships with an interactive React Flow topology.',
          emote: 'spark',
        },
        {
          speaker: 'byte',
          text: 'In INDEX view, hovering rows summons a spring-driven cover preview portal.',
        },
        {
          speaker: 'bit',
          text: 'Switch to SPLIT mode if you prefer comparing architecture metrics side by side.',
        },
        {
          speaker: 'byte',
          text: 'Click any node to inspect protocols and SLO targets. Measurements over buzzwords.',
        },
      ],
    },
    {
      id: 'projects-stack-en',
      context: 'projects',
      lines: [
        {
          speaker: 'byte',
          text: 'PostgreSQL SKIP LOCKED queues? My favorite brokerless trick.',
        },
        {
          speaker: 'bit',
          text: 'Paired with Next.js App Router, Prisma 7, and offline-first Flutter/SQLite sync.',
          emote: 'spark',
        },
        {
          speaker: 'byte',
          text: 'Every layer fits neatly like a fresh cardboard box.',
        },
        {
          speaker: 'bit',
          text: 'Check the ADR records below each build — real trade-offs are documented too.',
        },
      ],
    },
    {
      id: 'blog-reading-en',
      context: 'blog',
      lines: [
        {
          speaker: 'byte',
          text: 'Written with coffee and deep focus. Zero ads, zero cookie popups.',
          emote: 'heart',
        },
        {
          speaker: 'bit',
          text: 'Code snippets are highlighted with Shiki and include one-click copy buttons.',
        },
        {
          speaker: 'byte',
          text: 'Short on time? Save it and reopen your reading list anytime with B.',
        },
        {
          speaker: 'bit',
          text: 'Stored strictly in your browser — never sent to any server!',
          emote: 'spark',
        },
      ],
    },
    {
      id: 'changelog-now-en',
      context: 'changelog',
      lines: [
        {
          speaker: 'bit',
          text: 'Those Now cards at the top are live: book, film, and language straight from DB.',
        },
        {
          speaker: 'byte',
          text: 'Small, real shipped upgrades. No vanity commits.',
          emote: 'spark',
        },
        {
          speaker: 'bit',
          text: 'Ship, verify, measure, repeat.',
        },
        {
          speaker: 'byte',
          text: 'Next release note better include pixel salmon treats.',
          emote: 'heart',
        },
      ],
    },
    {
      id: 'cv-profile-en',
      context: 'cv',
      lines: [
        {
          speaker: 'bit',
          text: 'Sakarya University of Applied Sciences — expected graduation June 2027.',
          emote: 'spark',
        },
        {
          speaker: 'byte',
          text: 'Solo ERP-Lite frontend at Reopiya, four MVPs shipped at Software Persona...',
        },
        {
          speaker: 'bit',
          text: 'Plus Vice Captain of Team 316+1 at NASA Space Apps Hackathon!',
        },
        {
          speaker: 'byte',
          text: 'The "PDF / Print" button produces a razor-clean A4 layout.',
          emote: 'wave',
        },
      ],
    },
    {
      id: 'contact-human-en',
      context: 'contact',
      lines: [
        {
          speaker: 'byte',
          text: 'Heads up: there is zero AI bot behind the live chat above.',
          emote: 'wave',
        },
        {
          speaker: 'bit',
          text: 'Confirmed. Your message lands straight in Burak’s actual human inbox.',
          emote: 'spark',
        },
        {
          speaker: 'byte',
          text: 'Prefer classic email forms? Switch tabs or drop attachments up to 10 MB.',
        },
        {
          speaker: 'bit',
          text: 'Friendly reminder: never send passwords or sensitive ID data in chat.',
        },
      ],
    },
    {
      id: 'general-engineering-en',
      context: 'general',
      lines: [
        {
          speaker: 'bit',
          text: 'Beep! Reminder: every extra dependency is future maintenance debt.',
        },
        {
          speaker: 'byte',
          text: 'Meanwhile I am a zero-dependency 18x18 pixel cat. Just poke gently.',
          emote: 'heart',
        },
        {
          speaker: 'bit',
          text: 'Is TypeScript strict mode enabled? Affirmative.',
        },
        {
          speaker: 'byte',
          text: 'Good — no stray "any" gremlins allowed around here.',
          emote: 'spark',
        },
      ],
    },
    {
      id: 'general-theme-en',
      context: 'general',
      lines: [
        {
          speaker: 'byte',
          text: 'Matte carbon #0a0b0c instead of harsh #000. Easy on cat eyes.',
        },
        {
          speaker: 'bit',
          text: 'Our inline SVG sprites render with crispEdges — zero blur, zero network calls.',
          emote: 'spark',
        },
        {
          speaker: 'byte',
          text: 'Try clicking either of us for a quick reaction. I do not bite.',
        },
        {
          speaker: 'bit',
          text: 'And I promise not to short-circuit.',
          emote: 'wave',
        },
      ],
    },
    {
      id: 'general-shortcuts-en',
      context: 'general',
      lines: [
        {
          speaker: 'bit',
          text: 'Press "?" anytime to pop open the full keyboard shortcuts guide.',
        },
        {
          speaker: 'byte',
          text: 'Number keys 1–5 teleport straight across the core pages.',
          emote: 'spark',
        },
        {
          speaker: 'bit',
          text: 'Open the shell with T and type "perf" for live FPS and WebGL status.',
        },
        {
          speaker: 'byte',
          text: 'Need quiet focus? Hit × on this bubble and we sleep for the session.',
        },
      ],
    },
  ],
};

export const POKE_REACTIONS: Record<Locale, Record<MascotId, string[]>> = {
  tr: {
    bit: ['Bip-bop! Sistemler %100!', 'Vizör parladı!', 'Hata yok, yola devam!'],
    byte: ['Miyav! Gıdıklandım.', 'Prr... kodlar güzel görünüyor.', 'Patime dokundun!'],
  },
  en: {
    bit: ['Beep-boop! Systems nominal!', 'Visor calibrated!', 'Zero warnings detected!'],
    byte: ['Meow! That tickles.', 'Purr... clean codebase.', 'High-five paw!'],
  },
};

export function resolveMascotRouteContext(pathname: string): MascotRouteContext {
  const normalized = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const withoutLocale = normalized.replace(/^\/(tr|en)(?=\/|$)/, '') || '/';

  if (withoutLocale === '/') return 'home';
  if (withoutLocale.startsWith('/projeler')) return 'projects';
  if (withoutLocale.startsWith('/blog')) return 'blog';
  if (withoutLocale.startsWith('/gunluk')) return 'changelog';
  if (withoutLocale.startsWith('/cv')) return 'cv';
  if (withoutLocale.startsWith('/iletisim')) return 'contact';
  return 'general';
}

export function pickDialogueScene(
  locale: Locale,
  context: MascotRouteContext,
  seenIds: Set<string>,
  lastSceneId?: string | null
): DialogueScene {
  const pool = SCENES[locale];
  const routeUnseen = pool.filter(
    (scene) => scene.context === context && !seenIds.has(scene.id)
  );
  if (routeUnseen.length > 0) {
    return routeUnseen[Math.floor(Math.random() * routeUnseen.length)]!;
  }

  const generalUnseen = pool.filter(
    (scene) => scene.context === 'general' && !seenIds.has(scene.id)
  );
  if (generalUnseen.length > 0) {
    return generalUnseen[Math.floor(Math.random() * generalUnseen.length)]!;
  }

  seenIds.clear();
  const candidates = pool.filter(
    (scene) =>
      (scene.context === context || scene.context === 'general') &&
      scene.id !== lastSceneId
  );
  if (candidates.length > 0) {
    return candidates[Math.floor(Math.random() * candidates.length)]!;
  }
  const fallback = pool.filter((scene) => scene.id !== lastSceneId);
  return fallback[Math.floor(Math.random() * fallback.length)] ?? pool[0]!;
}
