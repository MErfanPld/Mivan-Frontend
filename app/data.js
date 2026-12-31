import {isRetiredPage} from "./retired-pages.js";
import { pages } from "./editorial.js";
import { articles } from "./articles.js";
export const base = "";
export const media = (n) => typeof n === "string" && (n.startsWith("/media/") || /^\/api\/v1\/media\/[0-9a-f-]{36}\/$/i.test(n)) ? n : typeof n === "string" && n ? base + "/media/" + n : null;
export const productImage = (p) => p?.image || (p?.asset ? media("cut-" + p.asset + ".webp") : null);
export const url = (l, p = "") =>
  base + "/" + l + "/" + (p ? p.replace(/\/$/, "") + "/" : "");
export const brand = {
  en: "Golden Wave Food Industries LLC",
  ar: "الموج الذهبی للصناعات الغذائیة ش م م",
  fr: "Golden Wave Food Industries LLC",
  ru: "Golden Wave Food Industries LLC",
};
export const families = {
  malt: { en: "Malt beverages", ar: "مشروبات الشعير", fr: "Boissons maltées", ru: "Солодовые напитки" },
  sparkling: { en: "Sparkling drinks", ar: "المشروبات الغازية", fr: "Boissons pétillantes", ru: "Газированные напитки" },
};
export const products = [
  [
    "malt",
    "original-malt",
    "original",
    "Original Malt",
    "الشعير الأصلي",
    "Non-alcoholic malt",
    "شراب شعير غير كحولي",
    "A non-alcoholic malt beverage in the original blue-and-gold Mivan packaging.",
    "مشروب شعير غير كحولي في عبوة ميوان الأصلية باللونين الأزرق والذهبي.",
    "Bottle and can",
    "زجاجة وعلبة",
    "#d6c7ad",
    "Original Malt",
    "Original Malt",
    "Boisson maltée sans alcool",
    "Безалкогольный солодовый напиток",
    "Une boisson maltée sans alcool dans son emballage Mivan original bleu et or.",
    "Безалкогольный солодовый напиток в оригинальной сине-золотой упаковке Mivan.",
    "Bouteille et canette",
    "Бутылка и банка",
  ],
  [
    "sparkling",
    "limona",
    "limona",
    "Limona",
    "ليمونا",
    "Sparkling lemonade",
    "ليمونادة غازية",
    "A sparkling lemon-flavoured drink in a glass bottle.",
    "مشروب غازي بنكهة الليمون في زجاجة.",
    "Glass bottle",
    "زجاجة",
    "#dedaac",
    "Limona",
    "Limona",
    "Limonade pétillante",
    "Газированный лимонад",
    "Une boisson pétillante au citron dans une bouteille en verre.",
    "Газированный напиток со вкусом лимона в стеклянной бутылке.",
    "Bouteille en verre",
    "Стеклянная бутылка",
  ],
  [
    "sparkling",
    "menta",
    "menta",
    "Menta",
    "منتا",
    "Non-alcoholic sparkling mojito",
    "موهيتو غازي غير كحولي",
    "A sparkling mint and citrus drink inspired by a classic mojito.",
    "مشروب غازي بالنعناع والحمضيات، مستوحى من الموهيتو الكلاسيكي.",
    "Glass bottle",
    "زجاجة",
    "#bac8a7",
    "Menta",
    "Menta",
    "Mojito pétillant sans alcool",
    "Безалкогольный газированный мохито",
    "Une boisson pétillante à la menthe et aux agrumes, inspirée du mojito classique.",
    "Газированный напиток со вкусом мяты и цитрусовых, вдохновлённый классическим мохито.",
    "Bouteille en verre",
    "Стеклянная бутылка",
  ],
  [
    "sparkling",
    "colamo",
    "colamo",
    "Colamo",
    "كولامو",
    "Cola and lemon",
    "كولا وليمون",
    "A sparkling cola with a lemon twist.",
    "كولا غازية بلمسة من الليمون.",
    "Glass bottle",
    "زجاجة",
    "#d6a790",
    "Colamo",
    "Colamo",
    "Cola et citron",
    "Кола и лимон",
    "Un cola pétillant avec une touche de citron.",
    "Газированный напиток со вкусом колы и ноткой лимона.",
    "Bouteille en verre",
    "Стеклянная бутылка",
  ],
  [
    "sparkling",
    "vitavan",
    "vitavan",
    "VitaVan",
    "فيتافان",
    "Multivitamin sparkling drink",
    "مشروب غازي متعدد الفيتامينات",
    "The multivitamin sparkling beverage in the Mivan collection.",
    "المشروب الغازي متعدد الفيتامينات ضمن مجموعة ميوان.",
    "Bottle",
    "زجاجة",
    "#d1ad8c",
    "VitaVan",
    "VitaVan",
    "Boisson pétillante multivitaminée",
    "Газированный мультивитаминный напиток",
    "La boisson pétillante multivitaminée de la collection Mivan.",
    "Мультивитаминный газированный напиток коллекции Mivan.",
    "Bouteille",
    "Бутылка",
  ],
].map(
  (
    [group, slug, asset, en, ar, sub, subar, desc, descar, pack, packar, color, fr, ru, subfr, subru, descfr, descru, packfr, packru],
    i,
  ) => ({
    group,
    slug,
    asset,
    n: { en, ar, fr, ru },
    sub: { en: sub, ar: subar, fr: subfr, ru: subru },
    desc: { en: desc, ar: descar, fr: descfr, ru: descru },
    pack: { en: pack, ar: packar, fr: packfr, ru: packru },
    color,
    i,
  }),
);
export const productURL = (l, p) => url(l, "drinks/" + p.group + "/" + p.slug);
export const choose = (l, en, ar, fr, ru) => ({ en, ar, fr, ru }[l] ?? en);
export const labels = {
  en: {
    menu: "Menu",
    close: "Close",
    drinks: "Drinks",
    story: "Story",
    articles: "Articles",
    trade: "Trade",
    contact: "Contact",
    explore: "Explore the range",
    all: "View all drinks",
    language: "العربية",
    preview: "Private design preview",
    other: "Explore further",
  },
  ar: {
    menu: "القائمة",
    close: "إغلاق",
    drinks: "المشروبات",
    story: "القصة",
    articles: "المقالات",
    trade: "التعاون التجاري",
    contact: "التواصل",
    explore: "اكتشف المجموعة",
    all: "عرض كل المشروبات",
    language: "English",
    preview: "معاينة تصميم خاصة",
    other: "اكتشف المزيد",
  },
  fr: {
    menu: "Menu",
    close: "Fermer",
    drinks: "Boissons",
    story: "Notre histoire",
    articles: "Articles",
    trade: "Commerce",
    contact: "Contact",
    explore: "Découvrir la gamme",
    all: "Voir toutes les boissons",
    language: "English",
    preview: "Aperçu privé du design",
    other: "Découvrir davantage",
  },
  ru: {
    menu: "Меню",
    close: "Закрыть",
    drinks: "Напитки",
    story: "Наша история",
    articles: "Статьи",
    trade: "Партнёрам",
    contact: "Контакты",
    explore: "Узнать больше о линейке",
    all: "Все напитки",
    language: "English",
    preview: "Закрытый предварительный просмотр дизайна",
    other: "Узнать больше",
  },
};
export const routes = [
  ...Object.keys(pages),
  "",
  "drinks",
  "drinks/malt",
  "drinks/sparkling",
  ...products.map((p) => "drinks/" + p.group + "/" + p.slug),
  "articles",
  ...articles.map((a) => "articles/" + a.slug),
  "gallery",
  "quality",
  "catalogs",
  "story",
  "company-profile",
  "careers",
  "business-partnerships",
  "production",
  "trade",
  "contact",
  "privacy",
  "terms",
  "cookies",
  "sitemap",
].filter(path=>!isRetiredPage(path));

export const extra = {
  production: ["Factory & production", "المصنع والإنتاج", "Usine et production", "Завод и производство"],
  quality: ["Quality & certificates", "الجودة والشهادات", "Qualité et certificats", "Качество и сертификаты"],
  gallery: ["Gallery", "معرض الصور", "Galerie", "Галерея"],
  catalogs: ["Catalog downloads", "تحميل الكتالوجات", "Téléchargement des catalogues", "Скачать каталоги"],
};
export const more = (l) =>
  Object.entries(extra).map(([k, v]) => [k, v[({ en: 0, ar: 1, fr: 2, ru: 3 }[l] ?? 0)]]);
export const origin =
  (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/,"");

export const homeFilms = [
  {
    id: "story",
    art: "story",
    en: ["Mivan by Golden Wave", "Drinks with character", "Meet Golden Wave"],
    ar: ["ميوان من الموج الذهبي", "مشروبات بطابع مميّز", "تعرّف على الشركة"],
    fr: ["Mivan par Golden Wave", "Des boissons de caractère", "Rencontrer Golden Wave"],
    ru: ["Mivan от Golden Wave", "Напитки с характером", "Познакомиться с Golden Wave"],
  },
  {
    id: "drinks",
    art: "collection",
    en: ["Products", "A World of Flavours", "Explore Products"],
    ar: ["المنتجات", "عالم من النكهات", "استكشف المنتجات"],
    fr: ["Produits", "Un monde de saveurs", "Découvrir les produits"],
    ru: ["Продукция", "Мир вкусов", "Посмотреть продукцию"],
  },
  {
    id: "trade",
    art: "trade",
    en: ["Trade & distribution", "Bring Mivan to your market", "Explore trade"],
    ar: ["التعاون والتوزيع", "ميوان في أسواقكم", "استكشف التعاون"],
    fr: ["Commerce et distribution", "Introduisez Mivan sur votre marché", "Découvrir les partenariats"],
    ru: ["Торговля и дистрибуция", "Представьте Mivan на своём рынке", "Узнать о сотрудничестве"],
  },
];

export function information(l, route) {
  const page = pages[route];
  if (page)
    return [
      page.image,
      page.title[l],
      page.body[l],
      "contact",
      labels[l].contact,
    ];
  const pick = choose;
  return {
    story: [
      "mivan-original-editorial.webp",
      pick(l, "The company behind Mivan", "الشركة وراء ميوان", "L’entreprise derrière Mivan", "Компания, стоящая за Mivan"),
      pick(
        l,
        "Golden Wave Food Industries LLC introduces the Mivan range of non-alcoholic malt and sparkling beverages.",
        "تقدّم شركة الموج الذهبي للصناعات الغذائية مجموعة ميوان من مشروبات الشعير غير الكحولية والمشروبات الغازية.", "Golden Wave Food Industries LLC présente la gamme Mivan de boissons maltées sans alcool et de boissons pétillantes.", "Golden Wave Food Industries LLC представляет линейку Mivan — безалкогольные солодовые и газированные напитки."),
      "production",
      pick(l, "Explore production", "استكشف الإنتاج", "Découvrir la production", "Узнать о производстве"),
    ],
    production: [
      "film-trade.webp",
      pick(l, "From flavour to bottle", "من النكهة إلى العبوة", "De la saveur à la bouteille", "От вкуса до бутылки"),
      pick(
        l,
        "A look at beverage production: flavour development, blending, filling and packaging.",
        "نظرة على مراحل إنتاج المشروبات: تطوير النكهة والخلط والتعبئة والتغليف.", "Un aperçu de la production de boissons : élaboration des saveurs, mélange, remplissage et conditionnement.", "Обзор производства напитков: разработка вкусов, смешивание, розлив и упаковка."),
      "drinks",
      labels[l].explore,
    ],
    trade: [
      "film-trade.webp",
      pick(l, "Trade & distribution", "التعاون والتوزيع", "Commerce et distribution", "Торговля и дистрибуция"),
      pick(
        l,
        "For distributors and trade partners interested in the Mivan range.",
        "لموزّعي وشركاء الأعمال المهتمين بمجموعة ميوان.", "Pour les distributeurs et partenaires commerciaux intéressés par la gamme Mivan.", "Для дистрибьюторов и торговых партнёров, заинтересованных в линейке Mivan."),
      "contact",
      pick(l, "Trade contact", "التواصل التجاري", "Contact commercial", "Контакты для партнёров"),
    ],
    contact: [
      "mivan-citrus-editorial.webp",
      pick(l, "Contact Golden Wave", "تواصل مع الموج الذهبي", "Contacter Golden Wave", "Связаться с Golden Wave"),
      pick(
        l,
        "For product questions, include the drink name and packaging format.",
        "للاستفسارات عن المنتجات، اذكر اسم المشروب ونوع العبوة.", "Pour toute question sur un produit, indiquez le nom de la boisson et le format de l’emballage.", "Если у вас вопрос о продукции, укажите название напитка и формат упаковки."),
      "drinks",
      labels[l].explore,
    ],

    quality: [
      "film-trade.webp",
      more(l)[1][1],
      pick(
        l,
        "For quality documentation, specify the product, packaging and destination market in your request.",
        "لطلب وثائق الجودة، حدّد المنتج والعبوة والسوق المستهدفة.", "Pour toute demande de documents relatifs à la qualité, précisez le produit, son emballage et le marché de destination.", "Запрашивая документацию о качестве, укажите продукт, формат упаковки и рынок назначения."),
      "contact",
      labels[l].contact,
    ],
    gallery: [
      "film-collection.webp",
      more(l)[2][1],
      pick(l, "The Mivan collection in pictures", "مجموعة ميوان بالصور", "La collection Mivan en images", "Коллекция Mivan в фотографиях"),
      "drinks",
      labels[l].drinks,
    ],
    catalogs: [
      "mivan-original-editorial.webp",
      more(l)[3][1],
      pick(
        l,
        "Browse the online collection while the downloadable catalog is being prepared.",
        "تصفّح المجموعة عبر الإنترنت إلى حين توفر الكتالوج للتحميل.", "Parcourez la collection en ligne pendant la préparation du catalogue téléchargeable.", "Пока каталог для скачивания готовится, познакомьтесь с коллекцией онлайн."),
      "drinks",
      labels[l].drinks,
    ],
  }[route];
}
export const notices = {
  privacy: [
    "The inquiry form allows you to contact Golden Wave. Share only information relevant to your inquiry.",
    "يتيح لك نموذج الاستفسار التواصل مع الموج الذهبي. شارك المعلومات المتعلقة باستفسارك فقط.",
    "Le formulaire de demande vous permet de contacter Golden Wave. Ne communiquez que les informations utiles à votre demande.",
    "Форма запроса позволяет связаться с Golden Wave. Предоставляйте только сведения, относящиеся к вашему запросу.",
  ],
  terms: [
    "This website is for product discovery. Confirm specifications and availability with Golden Wave before making trade decisions.",
    "هذا الموقع للتعرّف على المنتجات. تحقّق من المواصفات والتوفر مع الموج الذهبي قبل اتخاذ قرارات تجارية.",
    "Ce site permet de découvrir les produits. Avant toute décision commerciale, confirmez les caractéristiques et la disponibilité auprès de Golden Wave.",
    "Этот сайт предназначен для знакомства с продукцией. Перед принятием коммерческих решений уточняйте характеристики и наличие у Golden Wave.",
  ],
  cookies: [
    "This website uses essential browser cookies for session and security functionality.",
    "يستخدم هذا الموقع ملفات تعريف الارتباط الأساسية للجلسة ووظائف الأمان.",
    "Ce site utilise des cookies essentiels du navigateur pour les fonctions de session et de sécurité.",
    "На этом сайте используются необходимые файлы cookie браузера для поддержки сеансов и функций безопасности.",
  ],
};
