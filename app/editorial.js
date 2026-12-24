const pair = (en, ar) => ({ en, ar });
export const copy = {
  distribution: pair("Distribution", "التوزيع"),
  export: pair("Exports", "التصدير"),
  experience: pair("Find your flavour", "اختر نكهتك"),
  thanks: pair("Thank you", "شكراً لك"),
  inbox: pair(
    "Thank you for your interest in Mivan. To contact Golden Wave, use the inquiry form.",
    "شكراً لاهتمامكم بميوان. للتواصل مع الموج الذهبي، استخدموا نموذج الاستفسار.",
  ),
  contact: pair("Talk to Golden Wave", "تواصل مع الموج الذهبي"),
  trade: pair("Trade & distribution", "التجارة والتوزيع"),
  overview: pair("Overview", "نظرة عامة"),
  discover: pair("Discover", "اكتشف"),
  start: pair("Business inquiries", "استفسارات الأعمال"),
  choose: pair(
    "Choose a flavour to explore the Mivan collection, from original malt to sparkling citrus.",
    "اكتشف مجموعة ميوان باختيار نكهتك، من الشعير الأصلي إلى الحمضيات الفوّارة.",
  ),
  malt: pair(
    "Explore Mivan Original Malt, our non-alcoholic malt drink, in a bottle or a can.",
    "تعرّف على مشروب ميوان بالشعير الأصلي الخالي من الكحول، في زجاجة أو علبة.",
  ),
  sparkling: pair(
    "Explore the sparkling range, from Limona’s lemon and Menta’s mint to Colamo and VitaVan.",
    "اكتشف مشروباتنا الغازية، من ليمون ليمونا ونعناع منتا إلى كولامو وفيتافان.",
  ),
  story: pair(
    "The Mivan range brings together two families. Original Malt comes in a bottle or can. Our sparkling drinks explore lemon, mint, cola and fruit flavours.",
    "تضم مجموعة ميوان عائلتين. يتوفر مشروب الشعير الأصلي في زجاجة أو علبة، وتتنوع نكهات المشروبات الغازية بين الليمون والنعناع والكولا والفواكه.",
  ),
  process: pair(
    "Blending brings the ingredients together. The drink is then filled into its bottle or can and packaged. For a specific format, check the individual product page.",
    "تبدأ العملية بخلط المكونات، ثم يُعبّأ المشروب في الزجاجة أو العلبة ويُغلّف. لمعرفة نوع العبوة، راجع صفحة كل منتج.",
  ),
  formats: pair("From blending to packaging", "من الخلط إلى التغليف"),
  request: pair("What to include", "ما الذي يجب ذكره؟"),
  quality: pair(
    "Include the name of the drink, the pack format and the market where it will be sold. For a question about an existing pack, include the batch code printed on it.",
    "اذكر اسم المشروب ونوع العبوة والسوق المستهدفة. إذا كان سؤالك عن عبوة لديك، فأضف رمز الدفعة المطبوع عليها.",
  ),
  introduction: pair(
    "Introduce your business, the territory you cover and your sales channels. List the drinks and packaging you would like to discuss.",
    "عرّفنا بنشاطك التجاري والمناطق التي تغطيها وقنوات البيع لديك، وحدّد المشروبات والعبوات التي تودّ مناقشتها.",
  ),
  shipping: pair(
    "Tell us the destination country, preferred pack format and expected order volume. List any labelling or documentation requirements for your market.",
    "حدّد بلد الوجهة ونوع العبوة والكمية المتوقعة، واذكر متطلبات الملصقات أو المستندات الخاصة بسوقك.",
  ),
  format: pair("Packaging", "العبوة"),
  related: pair("More from Mivan", "المزيد من ميوان"),
  home: pair("Home", "الرئيسية"),
  local: pair("Local preview", "معاينة محلية"),
  privacy: pair("Form data", "بيانات النموذج"),
  terms: pair("Product information", "معلومات المنتج"),
  cookies: pair("Browser storage", "التخزين في المتصفح"),
  privacyNote: pair(
    "The inquiry form processes the name, email address, topic and message you submit. Please provide only information relevant to your inquiry. Contact Golden Wave for questions about your information.",
    "يعالج نموذج الاستفسار الاسم والبريد الإلكتروني والموضوع والرسالة التي ترسلها. يرجى تقديم المعلومات المتعلقة باستفسارك فقط. تواصل مع الموج الذهبي لأي أسئلة حول معلوماتك.",
  ),
  termsNote: pair(
    "The collection shows the packaging pictured for each drink. The website does not accept orders or payments. Check the current label for ingredients and nutritional information.",
    "تعرض المجموعة العبوات المصوّرة لكل مشروب. لا يستقبل الموقع الطلبات أو المدفوعات. راجع ملصق العبوة الحالي للمكونات والقيم الغذائية.",
  ),
  cookiesNote: pair(
    "Essential session and security cookies support the dashboard and protect form submissions. Clearing your browser cookies can sign you out.",
    "تساعد ملفات تعريف الارتباط الأساسية للجلسة والأمان في تشغيل لوحة التحكم وحماية إرسال النماذج. قد يؤدي حذف ملفات تعريف الارتباط في المتصفح إلى تسجيل خروجك.",
  ),
};
export const pages = {
  "trade/distribution": {
    name: copy.distribution,
    title: pair("Bring Mivan to your market", "ميوان في أسواقكم"),
    body: copy.introduction,
    image: "film-trade.webp",
  },
  "trade/export": {
    name: copy.export,
    title: pair("Export inquiries", "استفسارات التصدير"),
    body: copy.shipping,
    image: "cut-original.webp",
  },
  "trade/thank-you": {
    name: copy.thanks,
    title: copy.thanks,
    body: copy.inbox,
    image: "film-story.webp",
  },
  experience: {
    name: copy.experience,
    title: copy.experience,
    body: copy.choose,
    image: "film-story.webp",
  },
};
export const taste = {
  original: pair("Malt", "شعير"),
  limona: pair("Lemon", "ليمون"),
  menta: pair("Mint · Citrus", "نعناع · حمضيات"),
  colamo: pair("Cola · Lemon", "كولا · ليمون"),
  vitavan: pair("Multivitamin", "متعدد الفيتامينات"),
};
export const featurePaths = [
  "trade/distribution",
  "trade/export",
  "quality",
  "catalogs",
];
export const familyImage = (g) =>
  g === "malt"
    ? "mivan-original-editorial.webp"
    : "mivan-citrus-editorial.webp";
