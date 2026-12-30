import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { HardwareModule } from '@/components/ui/hardware-module';
import { isValidLocale, localizeHref } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo';
import { SITE_CONFIG } from '@/lib/site-config';
import type { Locale } from '@/types/content';

interface LegalSection {
  index: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

const LEGAL_CONTENT: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    backLabel: string;
    sections: LegalSection[];
  }
> = {
  tr: {
    eyebrow: 'YASAL // KVKK & 5651 / 5846 FSEK',
    title: 'Gizlilik, KVKK Aydınlatma ve Telif Metni',
    subtitle:
      'Bu sayfa kişisel veri işleme ilkelerini, yalnızca zorunlu teknik çerez yaklaşımımızı ve içerik kullanım koşullarını tek bir sade metinde özetler.',
    backLabel: 'Ana sayfaya dön',
    sections: [
      {
        index: '01',
        heading: 'KVKK Aydınlatma Metni (Veri Sorumlusu ve İşleme Esasları)',
        paragraphs: [
          `6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) m.10 uyarınca veri sorumlusu ${SITE_CONFIG.name}'dır (${SITE_CONFIG.location}). Tüm gizlilik talepleri ve başvurular için ${SITE_CONFIG.email} adresi kullanılabilir.`,
          'İletişim formu ve canlı sohbet üzerinden yalnızca talebinizi yanıtlamak için gerekli asgari veriler elektronik ortamda (otomatik yollarla) toplanır; bu veriler pazarlama listelerine eklenmez ve 6563 sayılı ETK kapsamında ticari elektronik ileti gönderimi için kullanılmaz.',
          'Ham IP adresi ve tarayıcı User-Agent bilgisi veritabanına kesinlikle yazılmaz. Kötüye kullanım sınırlaması yalnızca sunucu belleğinde tuz eklenmiş tek yönlü HMAC-SHA256 özeti ile geçici olarak tutulur ve otomatik temizlenir.',
        ],
        bullets: [
          `Veri sorumlusu ve başvuru: ${SITE_CONFIG.name} · ${SITE_CONFIG.email}`,
          'İşlenen veri kategorileri: Kimlik/iletişim (ad soyad, isteğe bağlı takma ad, e-posta adresi), talep/sohbet içeriği (iletişim formu mesajı veya canlı sohbet ChatSession / ChatMessage kayıtları) ve isteğe bağlı ek dosyalar (private chat-attachments bucket).',
          'İşleme amacı: İletişim talebini yanıtlamak, canlı teknik sohbet desteği sağlamak, yazılım mühendisliği/danışmanlık görüşmelerini yürütmek ve hukuki güvenliği sağlamak.',
          'Hukuki sebepler: KVKK m.5/2-c (bir sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması) ve KVKK m.5/2-f (ilgili kişinin temel hak ve özgürlüklerine zarar vermemek kaydıyla meşru menfaat).',
          'Alıcı grupları: Yalnızca altyapı/barındırma, veritabanı ve özel dosya depolama hizmeti sağlayan yurt içi/yurt dışı teknik hizmet sağlayıcılar (Supabase, Vercel). Veriler üçüncü kişilere satılmaz.',
          'Özel nitelikli veri uyarısı (m.6): Lütfen iletişim formunda veya canlı sohbette sağlık verisi, kimlik/pasaport numarası, biyometrik veri veya finansal parola paylaşmayın.',
          'Saklama ve imha süresi: Her iletişim formu mesajı ve canlı sohbet oturumu (ChatSession, bağlı ChatMessage satırları ve chat-attachments ekleri; kvkkNoticeAck zaman damgasıyla birlikte) oluşturulduğu tarihten itibaren 1 yıl (365 gün) süreyle saklanır; süre sonunda veya yönetici panelinden kalıcı silme (hard-delete + Storage temizliği) ile yok edilir. Sohbette “Yeni sohbet başlat” seçeneği yalnızca tarayıcı oturum çerezini temizler; kalıcı silme talebiniz için yukarıdaki e-posta adresine yazabilirsiniz.',
        ],
      },
      {
        index: '02',
        heading: 'Yurt Dışı Veri Aktarımı (2024 KVKK m.9 Reformu)',
        paragraphs: [
          'Uygulamanın veritabanı, özel dosya depolama (chat-attachments) ve barındırma altyapısı yurt dışında konumlu servis sağlayıcılar (Supabase ve Vercel — AB/ABD bölgeleri) üzerinde çalışabilmektedir.',
          '7499 sayılı Kanun ile güncellenen (1 Haziran 2024 yürürlüklü) KVKK m.9 üç kademeli aktarım rejimi öngörür: (1) yeterlilik kararı (m.9/1), (2) uygun güvenceler — özellikle imzalandıktan sonra 5 iş günü içinde KVKK Kurumu’na bildirilen Standart Sözleşme / SCC (m.9/4-c, m.9/5) ve (3) yalnızca tek seferlik/tekrarlı olmayan hallere özgü arızi aktarımlar (m.9/6).',
          'Ayrım ve şeffaflık: İletişim formundaki yurt dışı aktarım açık rıza kutusu aydınlatmadan ayrıdır, isteğe bağlıdır ve hiçbir zaman ön-işaretli gelmez; arızi (tekil) açık rıza (m.9/6-a) beyanı içindir. Kalıcı ve düzenli üretim ölçeğinde iletişim formu veya canlı sohbet için yurt dışı barındırma kullanılması halinde Standart Sözleşme (SCC) imzalanıp Kuruma bildirilecek veya yurt içi barındırma tercih edilecektir.',
          `Yurt dışı altyapı üzerinden veri paylaşmak istemeyen ziyaretçiler, iletişim formu ve canlı sohbet sekmelerinin hemen yanında yer alan doğrudan mailto: (${SITE_CONFIG.email}) veya sosyal iletişim kanallarını kullanabilir. (Not: E-posta servis sağlayıcılarının kendi sunucuları da yurt dışında bulunabilir.)`,
        ],
      },
      {
        index: '03',
        heading: 'İlgili Kişinin Hakları ve Başvuru Usulü (KVKK m.11 & m.14)',
        paragraphs: [
          'KVKK m.11 uyarınca kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi ve işleme amacını talep etme, yurt içi/yurt dışı aktarıldığı üçüncü kişileri bilme, eksik veya yanlış işlenmişse düzeltilmesini isteme, KVKK m.7 şartlarında silinmesini veya yok edilmesini talep etme, münhasıran otomatik sistemlerle analiz sonucu aleyhinize bir durum oluşmasına itiraz etme ve kanuna aykırı işlenme nedeniyle zararın giderilmesini talep etme haklarına sahipsiniz.',
          `Başvurularınızı Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ uyarınca kimlik teyidi sağlayacak biçimde ${SITE_CONFIG.email} adresine iletebilirsiniz. Talepleriniz niteliğine göre en geç 30 (otuz) gün içinde ücretsiz olarak sonuçlandırılır (yazılı yanıtta 10 sayfayı aşan ek maliyetler saklı kalmak üzere). Başvurunuzun reddi veya yetersiz yanıt halinde KVKK m.14 uyarınca Kişisel Verileri Koruma Kurulu’na şikâyet hakkınız saklıdır.`,
        ],
      },
      {
        index: '04',
        heading: 'Çerez ve İzleme Bilgilendirmesi (Yalnızca Zorunlu Oturum Çerezleri)',
        paragraphs: [
          'Bu web sitesi reklam, analitik veya üçüncü taraf davranışsal izleme amaçlı çerez (cookie) kullanmaz; ayrıca ziyaretçi profillemesi veya fingerprinting yapmaz. Bu nedenle ayrıca bir çerez onay banner’ı/popup’ına ihtiyaç duyulmamaktadır.',
          'Yalnızca kesinlikle zorunlu teknik oturum çerezleri kullanılır: ziyaretçinin canlı sohbet geçmişini koruyan cankoroot_chat_session (HttpOnly, SameSite=Lax, üretimde Secure, 1 yıl, izleme amacı taşımaz) ve yalnızca yönetici girişi sırasında oluşan Supabase Auth oturum çerezi.',
          'İsteğe bağlı yerel okuma listesi (yer imleri): Yalnızca kullanıcı kendi isteğiyle “Kaydet” butonuna bastığında, proje/yazı başlığı ve dahili bağlantısı cankoroot_bookmarks_v1 anahtarı altında cihazınızın tarayıcı localStorage belleğinde saklanır. Bu veri sunucuya asla gönderilmez, izleme/reklam amacı taşımaz ve okuma listesi çekmecesinden tek tıkla veya “Tümünü Temizle” ile silinebilir.',
          'Kullanılan tipografi (Space Grotesk, Inter ve JetBrains Mono) Next.js derleme aşamasında yerel olarak paketlenir (self-hosted); tarayıcınız çalışma zamanında harici Google Fonts CDN (fonts.googleapis.com / fonts.gstatic.com) sunucularına istek göndermez.',
        ],
      },
      {
        index: '05',
        heading: 'Privacy-First Anonim Site Analitiği (Çerezsiz Toplu Ölçüm)',
        paragraphs: [
          'Sitedeki teknik içeriklerin okunma performansını iyileştirmek amacıyla yalnızca günlük toplu (anonim) sayaçlarla çalışan, kendi barındırdığımız çerezsiz bir analitik katmanı kullanılır.',
          'Ham IP adresi ve tam tarayıcı User-Agent dizesi veritabanına asla kaydedilmez. Günlük tekil ziyaretçi sayımı yalnızca sunucu belleğinde günlük dönen tuzlu tek yönlü HMAC-SHA256 özeti ile yapılır ve bu geçici özet kayıtları 48 saat içinde otomatik olarak silinir.',
        ],
        bullets: [
          'Ölçülen anonim metrikler: Sayfa/haber/proje görüntülenme sayısı, okuma derinliği (%25–%100 eşikleri), aktif görünür kalma süresi (maks. 30 dk), kaba cihaz sınıfı (masaüstü/mobil/tablet), yalnızca yönlendiren kaynak domain (sorgu dizgesi/query string tamamen atılır) ve barındırma platformu başlıklarından bellek içi türetilen yaklaşık il/ülke dağılımı.',
          'Sıfır izleme teknolojisi: Hiçbir analitik veya izleme çerezi, izleme/analitik amaçlı localStorage/sessionStorage anahtarı ya da tarayıcı parmak izi (fingerprinting) kullanılmaz; bu nedenle ek çerez onay banner’ına gerek yoktur.',
          'Amaçla sınırlılık (KVKK m.4/2-c): Canlı sohbet geçmişi için tutulan cankoroot_chat_session çerezi analitik ölçümde kesinlikle okunmaz ve bu amaçla eşleştirilmez.',
        ],
      },
      {
        index: '06',
        heading: '5651 / 5846 FSEK Telif, Kaynak Atfı ve Sorumluluk Reddi',
        paragraphs: [
          'Sitede yer alan özgün teknik makaleler, mimari diyagramlar ve proje görselleri 5846 sayılı Fikir ve Sanat Eserleri Kanunu (FSEK) kapsamında korunmaktadır ve tüm hakları saklıdır; teknik yazı ve proje notları içindeki kısa kod parçaları ise MIT lisansı altında "olduğu gibi" (AS-IS) sunulur. Haber özeti (NEWS) türündeki kayıtlar kaynak adı ve doğrudan birincil dış bağlantısıyla atıf verilerek özgün biçimde özetlenir (FSEK m.35/m.36 sınırları içinde). Üçüncü taraf marka ve ürün adları ilgili hak sahiplerine aittir.',
          'Bu sitede paylaşılan tüm içerik, değerlendirme ve kod örnekleri kişisel mühendislik görüşlerini yansıtır; yalnızca bilgilendirme amaçlıdır ve "olduğu gibi" (AS-IS) sunulur. Yatırım, hukuki veya tıbbi tavsiye niteliği taşımaz; doğrudan veya dolaylı kullanım kaynaklı zararlardan sorumluluk kabul edilmez. Yan Görevler (Side Quests) altında listelenen oyun sunucusu scriptleri ve mod denemeleri bağımsız hobi çalışmalarıdır; adı geçen üçüncü taraf oyun yayıncılarıyla resmi bir bağlantısı yoktur ve AS-IS sunulur.',
          `5651 sayılı Kanun ve 5846 sayılı FSEK kapsamında telif veya içerik kaldırma (Uyar-Kaldır) bildirimleriniz için ${SITE_CONFIG.email} adresine ilgili URL, hak sahipliği bilgisi ve gerekçenizle birlikte ulaşabilirsiniz.`,
        ],
      },
    ],
  },
  en: {
    eyebrow: 'LEGAL // KVKK & 5651 / 5846 FSEK',
    title: 'Privacy, KVKK Notice & Legal Terms',
    subtitle:
      'A single, readable summary covering personal data handling, our essential-cookies-only stance, and content attribution / disclaimers.',
    backLabel: 'Back to home',
    sections: [
      {
        index: '01',
        heading: 'KVKK Privacy Notice (Controller & Processing Basis)',
        paragraphs: [
          `Under Turkish Law No. 6698 on the Protection of Personal Data (KVKK) Art. 10, the data controller is ${SITE_CONFIG.name} (${SITE_CONFIG.location}). All privacy requests may be sent directly to ${SITE_CONFIG.email}.`,
          'Only the minimum data required to reply to your inquiry is collected electronically (via automated means) through the contact form and live chat. Submitted data is never added to marketing lists or used for commercial electronic messaging under Law No. 6563 (ETK).',
          'Raw IP addresses and browser User-Agent strings are never written to the database; rate limiting relies solely on a salted, one-way HMAC-SHA256 digest held transiently in server memory with automatic eviction.',
        ],
        bullets: [
          `Controller & contact: ${SITE_CONFIG.name} · ${SITE_CONFIG.email}`,
          'Data categories: Identity/contact details (full name, optional alias, email address), inquiry/chat content (contact form messages or live chat ChatSession / ChatMessage records), and optional attachments stored in the private chat-attachments bucket.',
          'Purpose: Responding to inquiries, operating direct live engineering chat, coordinating advisory discussions, and safeguarding service integrity.',
          'Legal bases: KVKK Art. 5/2-c (steps prior to or performance of a contract) and Art. 5/2-f (legitimate interest without harming fundamental rights).',
          'Recipient categories: Strictly technical hosting, database, and private storage providers (Supabase, Vercel). Data is never sold to third parties.',
          'Sensitive data reminder (Art. 6): Do not include health data, national ID/passport numbers, biometrics, or financial credentials in the form or live chat.',
          'Retention & destruction: Each contact submission and live chat session (ChatSession, cascaded ChatMessage rows, and chat-attachments objects; together with kvkkNoticeAck timestamps) is retained for 1 year (365 days) and permanently erased via hard-delete + Storage cleanup upon expiration or admin deletion. Clicking “Start new session” clears only your browser session cookie; send erasure requests to the email above.',
        ],
      },
      {
        index: '02',
        heading: 'Cross-Border Data Transfers (2024 KVKK Art. 9 Reform)',
        paragraphs: [
          'Database, private file storage (chat-attachments), and hosting infrastructure for this site may operate on international service providers (Supabase and Vercel — EU/US regions).',
          'Amended KVKK Article 9 (Law No. 7499, effective 1 June 2024) establishes a three-tier transfer framework: (1) adequacy decisions (Art. 9/1), (2) appropriate safeguards — principally Standard Contractual Clauses (SCC / Standart Sözleşme) notified to the Turkish Data Protection Authority within 5 business days (Art. 9/4-c, Art. 9/5), and (3) occasional/incidental transfers only for non-repetitive cases (Art. 9/6).',
          'Separation & transparency: The cross-border consent checkbox on the contact form is separate from this notice, optional, and never pre-checked, capturing incidental explicit consent (Art. 9/6-a) only. At permanent/regular production scale on foreign hosting for the contact form or live chat, SCC execution and Authority notification (or domestic hosting) will govern transfers.',
          `Visitors who prefer not to submit via international hosting may use the direct mailto: link (${SITE_CONFIG.email}) or social alternatives beside the form and live chat tabs. (Note: external email providers may also route mail through servers outside Turkey.)`,
        ],
      },
      {
        index: '03',
        heading: 'Data Subject Rights & Requests (KVKK Art. 11 & Art. 14)',
        paragraphs: [
          'Under KVKK Article 11 you have the right to learn whether your personal data is processed, request information and purpose of processing, know domestic/foreign recipient categories, request correction of incomplete/inaccurate data, request permanent deletion or destruction under Art. 7, object to adverse outcomes from exclusively automated analysis, and claim compensation for unlawful processing.',
          `Submit requests with reasonable identity verification to ${SITE_CONFIG.email} in accordance with the Communiqué on Principles and Procedures for Applications to Data Controllers. Valid requests are answered free of charge within 30 (thirty) days (subject to statutory fee exceptions for written responses exceeding 10 pages). If rejected or left unanswered, you retain the right to lodge a complaint with the Turkish Personal Data Protection Board under KVKK Art. 14.`,
        ],
      },
      {
        index: '04',
        heading: 'Cookie & Tracking Notice (Essential Session Cookies Only)',
        paragraphs: [
          'This website deploys zero analytics, advertising, or third-party tracking cookies, and performs no visitor profiling or browser fingerprinting, so no cookie consent banner/popup is required.',
          'Strictly essential technical session cookies only are used: cankoroot_chat_session (HttpOnly, SameSite=Lax, Secure in production, 1 year, strictly to preserve your live chat history without tracking) and the Supabase Auth cookie used solely for administrator sign-in.',
          'Optional local reading list (bookmarks): Strictly when you click “Save”, the item title and internal path are stored locally in your browser under the localStorage key cankoroot_bookmarks_v1. It is never sent to any server, serves zero tracking or advertising purpose, and can be deleted individually or via “Clear all” inside the Reading List drawer.',
          'Typefaces (Space Grotesk, Inter, and JetBrains Mono) are self-hosted at build time via Next.js; your browser makes zero runtime requests to Google Fonts CDN servers (fonts.googleapis.com / fonts.gstatic.com).',
        ],
      },
      {
        index: '05',
        heading: 'Privacy-First Anonymous Site Analytics (Cookieless Aggregates)',
        paragraphs: [
          'To understand which engineering write-ups and pages are useful, this site runs a self-hosted, cookieless analytics layer based strictly on daily aggregate anonymous counters.',
          'Raw IP addresses and full browser User-Agent strings are never written to the database. Daily uniqueness counting uses only a daily-rotating salted one-way HMAC-SHA256 digest that is automatically purged within 48 hours.',
        ],
        bullets: [
          'Anonymous metrics collected: Page/article/project view counts, scroll depth milestones (25%–100%), active visible dwell duration (capped at 30 min), coarse device class (desktop/mobile/tablet), referrer domain only (query strings and paths stripped), and approximate city/country derived transiently in memory from platform headers.',
          'Zero tracking mechanisms: No analytics/tracking cookies, no tracking/analytics localStorage/sessionStorage persistence, and no browser fingerprinting are used, so no cookie consent banner is needed.',
          'Purpose limitation (KVKK Art. 4/2-c): The live chat session cookie (cankoroot_chat_session) is never read by or linked to the analytics subsystem.',
        ],
      },
      {
        index: '06',
        heading: '5651 / 5846 FSEK Copyright, Attribution & Disclaimer',
        paragraphs: [
          'Original engineering articles, architectural diagrams, and project visuals are protected under Law No. 5846 (FSEK) with all rights reserved, whereas short code snippets embedded inside technical articles and project notes are provided under the MIT license "as is" (AS-IS). News briefs (NEWS) summarize announcements in original prose alongside explicit source names and outbound primary-source links (within FSEK Art. 35/36). Third-party trademarks belong to their respective owners.',
          'All articles, commentary, and code snippets reflect personal engineering opinions, are provided "as is" (AS-IS) strictly for informational purposes, and do not constitute investment, legal, or medical advice. No liability is accepted for direct or indirect damages arising from their use. Hobby game server scripts and mod experiments listed under Side Quests are independent personal projects unaffiliated with third-party game publishers and provided AS-IS.',
          `For copyright or notice-and-takedown requests (Uyar-Kaldır) under Law No. 5651 and Law No. 5846 (FSEK), contact ${SITE_CONFIG.email} with the relevant URL, ownership proof, and explanation.`,
        ],
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  return buildPageMetadata({
    locale,
    path: '/gizlilik',
    title: LEGAL_CONTENT[locale].title,
    description: LEGAL_CONTENT[locale].subtitle,
  });
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const content = LEGAL_CONTENT[locale];

  return (
    <article className="mx-auto max-w-4xl px-4 pb-28 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <Link
        href={localizeHref(locale, '/')}
        className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[#8a8984] uppercase transition-colors hover:text-[#ff4d00]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{content.backLabel}</span>
      </Link>

      <header className="mt-8 border-b border-[#f0ede6]/14 pb-8">
        <p className="font-mono text-xs tracking-[0.16em] text-[#ff4d00] uppercase">
          {content.eyebrow}
        </p>
        <h1 className="font-display mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#f0ede6] sm:text-5xl">
          {content.title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#8a8984] sm:text-base">
          {content.subtitle}
        </p>
        <div className="mt-6 flex flex-wrap gap-6 font-mono text-[11px] text-[#8a8984]">
          <span>
            {locale === 'tr' ? 'Sürüm' : 'Version'}: {SITE_CONFIG.policyVersion}
          </span>
          <span>
            {locale === 'tr' ? 'İletişim' : 'Contact'}: {SITE_CONFIG.email}
          </span>
        </div>
      </header>

      <div className="mt-10 space-y-6">
        {content.sections.map((section) => (
          <HardwareModule key={section.index} tone="chassis" className="p-6 sm:p-7">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
              {`${section.index} //`}
            </p>
            <h2 className="font-display mt-2 text-lg font-semibold tracking-[-0.015em] text-[#f0ede6]">
              {section.heading}
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#f0ede6]/85">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            {section.bullets ? (
              <ul className="mt-4 space-y-2 border-t border-[#f0ede6]/10 pt-4 text-sm leading-relaxed text-[#8a8984]">
                {section.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1 w-1 shrink-0 bg-[#ff4d00]" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {section.index === '03' ? (
              <div className="mt-5 border-t border-[#f0ede6]/10 pt-4">
                <a
                  href={`mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
                    locale === 'tr'
                      ? 'KVKK m.11 Bilgi / Silme Başvurusu'
                      : 'KVKK Art. 11 Data Subject Request'
                  )}&body=${encodeURIComponent(
                    locale === 'tr'
                      ? 'Ad Soyad:\nİletişim E-posta:\nTalep Türü (Bilgi Alma / Düzeltme / Silme / İtiraz):\nİlgili Kayıt / Açıklama:\n'
                      : 'Full Name:\nContact Email:\nRequest Type (Access / Rectification / Erasure / Objection):\nRelevant Record / Details:\n'
                  )}`}
                  className="inline-flex items-center gap-2 rounded-[2px] border border-[#ff4d00]/65 bg-[#ff4d00]/10 px-3.5 py-2 font-mono text-[11px] font-medium tracking-[0.12em] text-[#ff4d00] uppercase transition-colors hover:bg-[#ff4d00] hover:text-[#0a0b0c]"
                >
                  {locale === 'tr'
                    ? 'KVKK m.11 Başvuru Şablonu (mailto:) →'
                    : 'KVKK Art. 11 Request Template (mailto:) →'}
                </a>
              </div>
            ) : null}
          </HardwareModule>
        ))}
      </div>
    </article>
  );
}
