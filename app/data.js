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
};
export const families = {
  malt: { en: "Malt beverages", ar: "مشروبات الشعير" },
  sparkling: { en: "Sparkling drinks", ar: "المشروبات الغازية" },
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
  ],
].map(
  (
    [group, slug, asset, en, ar, sub, subar, desc, descar, pack, packar, color],
    i,
  ) => ({
    group,
    slug,
    asset,
    n: { en, ar },
    sub: { en: sub, ar: subar },
    desc: { en: desc, ar: descar },
    pack: { en: pack, ar: packar },
    color,
    i,
  }),
);
export const productURL = (l, p) => url(l, "drinks/" + p.group + "/" + p.slug);
export const choose = (l, en, ar) => (l === "ar" ? ar : en);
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
  "production",
  "trade",
  "contact",
  "privacy",
  "terms",
  "cookies",
  "sitemap",
];

export const extra = {
  production: ["Factory & production", "المصنع والإنتاج"],
  quality: ["Quality & certificates", "الجودة والشهادات"],
  gallery: ["Gallery", "معرض الصور"],
  catalogs: ["Catalog downloads", "تحميل الكتالوجات"],
};
export const more = (l) =>
  Object.entries(extra).map(([k, v]) => [k, v[Number(l === "ar")]]);
export const origin =
  (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/,"");

export const homeFilms = [
  {
    id: "story",
    art: "story",
    en: ["Mivan by Golden Wave", "Drinks with character", "Meet Golden Wave"],
    ar: ["ميوان من الموج الذهبي", "مشروبات بطابع مميّز", "تعرّف على الشركة"],
  },
  {
    id: "drinks",
    art: "collection",
    en: ["Our drinks", "Explore the Mivan collection", "Discover the drinks"],
    ar: ["مشروباتنا", "اكتشف مجموعة ميوان", "عرض المشروبات"],
  },
  {
    id: "trade",
    art: "trade",
    en: ["Trade & distribution", "Bring Mivan to your market", "Explore trade"],
    ar: ["التعاون والتوزيع", "ميوان في أسواقكم", "استكشف التعاون"],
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
      pick(l, "The company behind Mivan", "الشركة وراء ميوان"),
      pick(
        l,
        "Golden Wave Food Industries LLC introduces the Mivan range of non-alcoholic malt and sparkling beverages.",
        "تقدّم شركة الموج الذهبي للصناعات الغذائية مجموعة ميوان من مشروبات الشعير غير الكحولية والمشروبات الغازية.",
      ),
      "production",
      pick(l, "Explore production", "استكشف الإنتاج"),
    ],
    production: [
      "film-trade.webp",
      pick(l, "From flavour to bottle", "من النكهة إلى العبوة"),
      pick(
        l,
        "A look at beverage production: flavour development, blending, filling and packaging.",
        "نظرة على مراحل إنتاج المشروبات: تطوير النكهة والخلط والتعبئة والتغليف.",
      ),
      "drinks",
      labels[l].explore,
    ],
    trade: [
      "film-trade.webp",
      pick(l, "Trade & distribution", "التعاون والتوزيع"),
      pick(
        l,
        "For distributors and trade partners interested in the Mivan range.",
        "لموزّعي وشركاء الأعمال المهتمين بمجموعة ميوان.",
      ),
      "contact",
      pick(l, "Trade contact", "التواصل التجاري"),
    ],
    contact: [
      "mivan-citrus-editorial.webp",
      pick(l, "Contact Golden Wave", "تواصل مع الموج الذهبي"),
      pick(
        l,
        "For product questions, include the drink name and packaging format.",
        "للاستفسارات عن المنتجات، اذكر اسم المشروب ونوع العبوة.",
      ),
      "drinks",
      labels[l].explore,
    ],

    quality: [
      "film-trade.webp",
      more(l)[1][1],
      pick(
        l,
        "For quality documentation, specify the product, packaging and destination market in your request.",
        "لطلب وثائق الجودة، حدّد المنتج والعبوة والسوق المستهدفة.",
      ),
      "contact",
      labels[l].contact,
    ],
    gallery: [
      "film-collection.webp",
      more(l)[2][1],
      pick(l, "The Mivan collection in pictures", "مجموعة ميوان بالصور"),
      "drinks",
      labels[l].drinks,
    ],
    catalogs: [
      "mivan-original-editorial.webp",
      more(l)[3][1],
      pick(
        l,
        "Browse the online collection while the downloadable catalog is being prepared.",
        "تصفّح المجموعة عبر الإنترنت إلى حين توفر الكتالوج للتحميل.",
      ),
      "drinks",
      labels[l].drinks,
    ],
  }[route];
}
export const notices = {
  privacy: [
    "The inquiry form allows you to contact Golden Wave. Share only information relevant to your inquiry.",
    "يتيح لك نموذج الاستفسار التواصل مع الموج الذهبي. شارك المعلومات المتعلقة باستفسارك فقط.",
  ],
  terms: [
    "This website is for product discovery. Confirm specifications and availability with Golden Wave before making trade decisions.",
    "هذا الموقع للتعرّف على المنتجات. تحقّق من المواصفات والتوفر مع الموج الذهبي قبل اتخاذ قرارات تجارية.",
  ],
  cookies: [
    "This website uses essential browser cookies for session and security functionality.",
    "يستخدم هذا الموقع ملفات تعريف الارتباط الأساسية للجلسة ووظائف الأمان.",
  ],
};
