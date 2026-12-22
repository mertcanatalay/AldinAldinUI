/**
 * Statik bilgi / yasal sayfa içerikleri.
 * DİKKAT: Yasal metinler (sözleşmeler, KVKK, çerez) örnek taslaktır; yayına almadan önce
 * hukuk danışmanınızca şirket bilgileriyle güncellenmelidir. İleride CMS/API'den gelebilir.
 */
export interface InfoSection {
  heading: string;
  paragraphs: string[];
}

export interface InfoPageContent {
  title: string;
  description: string;
  updatedAt?: string;
  sections: InfoSection[];
}

export const INFO_PAGES = {
  delivery: {
    title: 'Teslimat Koşulları',
    description: 'Siparişlerinizin ne zaman ve nasıl teslim edileceğine dair bilmeniz gerekenler.',
    updatedAt: '01 Aralık 2026',
    sections: [
      {
        heading: 'Teslimat süreleri',
        paragraphs: [
          'Hafta içi saat 14:00\'e kadar verilen ve "Bugün Kargoda" etiketi taşıyan siparişler aynı gün kargoya teslim edilir.',
          'Standart teslimat süresi kargoya verildikten sonra 1-3 iş günüdür. Uzak bölgelerde bu süre 5 iş gününe kadar uzayabilir.',
        ],
      },
      {
        heading: 'Kargo ücreti',
        paragraphs: [
          '500 TL ve üzeri siparişlerde standart kargo ücretsizdir. Bu tutarın altındaki siparişler için 49 TL kargo ücreti uygulanır.',
          'İstanbul, Ankara ve İzmir\'de aynı gün teslimat seçeneği 49 TL ek ücretle sunulur.',
        ],
      },
      {
        heading: 'Teslim alma',
        paragraphs: [
          'Paketinizi teslim alırken kargo görevlisinin yanında kontrol etmenizi öneririz. Hasarlı paketler için tutanak tutturmanız iade sürecini hızlandırır.',
          'Adreste bulunamamanız halinde paketiniz 3 gün boyunca ilgili kargo şubesinde bekletilir.',
        ],
      },
    ],
  },
  returns: {
    title: 'İade ve Değişim',
    description: 'Ürün iadesi ve değişimi için izlemeniz gereken adımlar.',
    updatedAt: '01 Aralık 2026',
    sections: [
      {
        heading: 'Cayma hakkı',
        paragraphs: [
          'Ürünü teslim aldığınız tarihten itibaren 14 gün içinde herhangi bir gerekçe göstermeksizin iade edebilirsiniz.',
          'Kişisel hijyen ürünleri, ambalajı açılmış yazılım ve kişiye özel üretilen ürünler cayma hakkı kapsamında değildir.',
        ],
      },
      {
        heading: 'İade nasıl yapılır?',
        paragraphs: [
          'Hesabım > Siparişlerim sayfasından ilgili siparişin detayına girip "İade Talebi Oluştur" butonunu kullanın.',
          'Talebiniz onaylandığında size iletilen iade kodu ile ürünü anlaşmalı kargo firmasına ücretsiz teslim edebilirsiniz.',
        ],
      },
      {
        heading: 'Para iadesi',
        paragraphs: [
          'İade edilen ürün satıcıya ulaşıp kontrol edildikten sonra ücret 3 iş günü içinde ödeme yaptığınız karta iade edilir.',
          'Bankanıza bağlı olarak tutarın hesabınıza yansıması 7 iş gününe kadar sürebilir.',
        ],
      },
    ],
  },
  'distance-sales-agreement': {
    title: 'Mesafeli Satış Sözleşmesi',
    description: '6502 sayılı Tüketicinin Korunması Hakkında Kanun kapsamında ön bilgilendirme ve mesafeli satış koşulları.',
    updatedAt: '01 Aralık 2026',
    sections: [
      {
        heading: '1. Taraflar',
        paragraphs: [
          'İşbu sözleşme, AldinAldin platformu üzerinden ürün satan SATICI ile ürünü satın alan ALICI arasında, aşağıda belirtilen hüküm ve şartlar çerçevesinde elektronik ortamda kurulmuştur.',
        ],
      },
      {
        heading: '2. Konu',
        paragraphs: [
          'Sözleşmenin konusu, ALICI\'nın platform üzerinden elektronik ortamda siparişini verdiği ürünün satışı ve teslimi ile tarafların hak ve yükümlülüklerinin belirlenmesidir.',
        ],
      },
      {
        heading: '3. Teslimat',
        paragraphs: [
          'Ürün, ALICI\'nın sipariş sırasında belirttiği adrese yasal 30 günlük süreyi aşmamak kaydıyla teslim edilir.',
        ],
      },
      {
        heading: '4. Cayma hakkı',
        paragraphs: [
          'ALICI, ürünün kendisine tesliminden itibaren 14 gün içinde herhangi bir gerekçe göstermeksizin ve cezai şart ödemeksizin sözleşmeden cayma hakkına sahiptir.',
        ],
      },
      {
        heading: '5. Uyuşmazlıkların çözümü',
        paragraphs: [
          'Bu sözleşmeden doğan uyuşmazlıklarda, Ticaret Bakanlığınca ilan edilen değere kadar Tüketici Hakem Heyetleri, bu değeri aşan durumlarda Tüketici Mahkemeleri yetkilidir.',
        ],
      },
    ],
  },
  terms: {
    title: 'Üyelik Sözleşmesi',
    description: 'AldinAldin üyeliğinize ilişkin kullanım koşulları.',
    updatedAt: '01 Aralık 2026',
    sections: [
      {
        heading: 'Üyelik',
        paragraphs: [
          'Üye, kayıt sırasında verdiği bilgilerin doğru ve güncel olduğunu kabul eder. Hesap güvenliğinden ve şifrenin gizliliğinden üye sorumludur.',
        ],
      },
      {
        heading: 'Platformun kullanımı',
        paragraphs: [
          'Üye, platformu hukuka ve genel ahlaka aykırı amaçlarla kullanmayacağını, diğer kullanıcıların haklarını ihlal etmeyeceğini kabul eder.',
        ],
      },
      {
        heading: 'Satıcı üyeliği',
        paragraphs: [
          'Satıcı olarak kayıt olan üyeler, ayrıca Satıcı İş Ortaklığı koşullarına tabidir ve listeledikleri ürünlerin yasal uygunluğundan sorumludur.',
        ],
      },
    ],
  },
  privacy: {
    title: 'KVKK Aydınlatma Metni',
    description: '6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında kişisel verilerinizin işlenmesine ilişkin bilgilendirme.',
    updatedAt: '01 Aralık 2026',
    sections: [
      {
        heading: 'Veri sorumlusu',
        paragraphs: ['Kişisel verileriniz, veri sorumlusu sıfatıyla AldinAldin tarafından aşağıda açıklanan kapsamda işlenmektedir.'],
      },
      {
        heading: 'İşlenen veriler',
        paragraphs: [
          'Kimlik (ad, soyad), iletişim (e-posta, telefon, adres), müşteri işlem (sipariş, iade) ve işlem güvenliği (IP, oturum) bilgileriniz işlenmektedir.',
          'Kart bilgileriniz tarafımızca saklanmaz; ödemeler lisanslı ödeme kuruluşu aracılığıyla alınır.',
        ],
      },
      {
        heading: 'İşleme amaçları',
        paragraphs: [
          'Siparişlerinizin alınması ve teslimi, müşteri hizmetlerinin yürütülmesi, yasal yükümlülüklerin yerine getirilmesi ve açık rızanız bulunması halinde kampanya bildirimlerinin gönderilmesi.',
        ],
      },
      {
        heading: 'Haklarınız',
        paragraphs: [
          'KVKK\'nın 11. maddesi uyarınca verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini veya silinmesini talep etme ve işlemeye itiraz etme haklarına sahipsiniz. Taleplerinizi İletişim sayfası üzerinden iletebilirsiniz.',
        ],
      },
    ],
  },
  cookies: {
    title: 'Çerez Politikası',
    description: 'Sitemizde kullanılan çerezler ve tercihlerinizi nasıl yönetebileceğiniz.',
    updatedAt: '01 Aralık 2026',
    sections: [
      {
        heading: 'Zorunlu çerezler',
        paragraphs: ['Oturumunuzun açık kalması ve sepetinizin saklanması için gereklidir; devre dışı bırakılamaz.'],
      },
      {
        heading: 'Analitik çerezler',
        paragraphs: ['Siteyi nasıl kullandığınızı anonim olarak ölçmemize ve deneyimi iyileştirmemize yardımcı olur.'],
      },
      {
        heading: 'Tercihlerinizi yönetme',
        paragraphs: ['Tarayıcı ayarlarınızdan çerezleri silebilir veya engelleyebilirsiniz. Zorunlu çerezlerin engellenmesi bazı özelliklerin çalışmamasına neden olabilir.'],
      },
    ],
  },
  about: {
    title: 'Hakkımızda',
    description: 'AldinAldin, günlük yaşam için özenle seçilmiş ürünleri güvenilir satıcılarla buluşturan bir pazar yeridir.',
    sections: [
      {
        heading: 'Hikayemiz',
        paragraphs: [
          'Alışverişin hızlı, şeffaf ve keyifli olması gerektiğine inanıyoruz. Bu yüzden her satıcıyı ve ürünü titizlikle değerlendiriyoruz.',
        ],
      },
      {
        heading: 'Sözümüz',
        paragraphs: [
          'Aynı gün kargo, 14 gün koşulsuz iade ve 7/24 ulaşabileceğiniz müşteri hizmetleri ile her siparişin arkasında duruyoruz.',
        ],
      },
    ],
  },
} satisfies Record<string, InfoPageContent>;

export type InfoPageSlug = keyof typeof INFO_PAGES;

export const FAQ: { category: string; items: { q: string; a: string }[] }[] = [
  {
    category: 'Sipariş ve Teslimat',
    items: [
      { q: 'Siparişim ne zaman kargoya verilir?', a: '"Bugün Kargoda" etiketli ürünler hafta içi 14:00\'e kadar verilen siparişlerde aynı gün kargoya teslim edilir. Diğer ürünlerde süre ürün sayfasında belirtilir.' },
      { q: 'Kargomu nasıl takip ederim?', a: 'Hesabım > Siparişlerim sayfasından ilgili siparişin "Kargo Takibi" butonuna tıklayabilirsiniz.' },
      { q: 'Siparişimi iptal edebilir miyim?', a: 'Siparişiniz "Hazırlanıyor" durumundayken sipariş detay sayfasından iptal edebilirsiniz. Kargoya verilen siparişler için iade süreci uygulanır.' },
    ],
  },
  {
    category: 'İade ve Değişim',
    items: [
      { q: 'İade süresi ne kadar?', a: 'Teslim tarihinden itibaren 14 gün içinde iade talebi oluşturabilirsiniz.' },
      { q: 'İade kargo ücreti ödeyecek miyim?', a: 'Anlaşmalı kargo firmasıyla gönderilen iadeler ücretsizdir.' },
    ],
  },
  {
    category: 'Ödeme',
    items: [
      { q: 'Hangi ödeme yöntemlerini kabul ediyorsunuz?', a: 'Visa, Mastercard ve Troy logolu kredi ve banka kartları ile ödeme yapabilirsiniz.' },
      { q: 'Kart bilgilerim güvende mi?', a: 'Kart bilgileriniz sistemimizde saklanmaz; ödemeler 3D Secure ile lisanslı ödeme kuruluşu üzerinden alınır.' },
    ],
  },
];

/** Bilgi sayfalarının adresleri (router ve linkler buradan okur) */
export const INFO_ROUTES: { slug: InfoPageSlug; path: string }[] = [
  { slug: 'about', path: '/about' },
  { slug: 'delivery', path: '/delivery' },
  { slug: 'returns', path: '/returns-policy' },
  { slug: 'distance-sales-agreement', path: '/distance-sales-agreement' },
  { slug: 'terms', path: '/terms' },
  { slug: 'privacy', path: '/privacy' },
  { slug: 'cookies', path: '/cookies' },
];

export const infoPath = (slug: InfoPageSlug) => INFO_ROUTES.find((r) => r.slug === slug)!.path;
