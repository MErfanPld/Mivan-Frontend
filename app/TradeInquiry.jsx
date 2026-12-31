"use client";
import { useRef, useState } from "react";
import InquiryResult from "./InquiryResult";
import { api } from "./api";
import { choose } from "./data";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function TradeInquiry({ l, product, sku }) {
  const t = (...values) => choose(l, ...values);
  const local = (value) => typeof value === "string" ? value : value?.[l] || value?.en || "";
  const [result, setResult] = useState(null);
  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);
  if (!UUID.test(product?.id || "") || !UUID.test(sku?.id || "")) return null;
  const packaging = [local(sku.name), local(sku.packaging), sku.volume ? `${sku.volume} mL` : "", sku.code].filter(Boolean).join(" · ");
  const field = (name, label, props) => (
    <label key={name}>
      {label}
      <input name={name} required disabled={busy} {...props} />
    </label>
  );
  return (
    <>
    <form className="inquiry trade-inquiry" onSubmit={async (event) => {
      event.preventDefault();
      if (submitting.current) return;
        submitting.current = true;
      const form = event.currentTarget;
      const data = Object.fromEntries(new FormData(form));
      const { name, email, message, ...details } = data;
      setBusy(true);setResult(null);
      try {
        const result = await api.inquire({name, email, message, topic:"trade", language:l,
          tradeDetails:{...details, productId:product.id, skuId:sku.id}});
        if (!UUID.test(result?.id || "")) throw new Error("Missing receipt");
        setResult({kind:"success"});
        form.reset();
      } catch (error) {
          setResult({kind:"error",rateLimited:error?.status===429});
      } finally { submitting.current=false;setBusy(false); }
    }}>
      <p>{t("Contact our sales team about international trade and wholesale supply. This is an enquiry, not an online order.", "تواصل مع فريق المبيعات بشأن التجارة الدولية والتوريد بالجملة. هذا استفسار وليس طلب شراء عبر الإنترنت.", "Contactez notre équipe commerciale au sujet du commerce international et de la vente en gros. Il s’agit d’une demande, pas d’une commande en ligne.", "Свяжитесь с отделом продаж по вопросам международной торговли и оптовых поставок. Это запрос, а не онлайн-заказ.")}</p>
      <label>
        {t("Product / Packaging", "المنتج والتعبئة", "Produit / Conditionnement", "Продукт / Упаковка")}
        <input readOnly value={[local(product.name), packaging].filter(Boolean).join(" — ")} />
      </label>
      {field("companyName", t("Company name", "اسم الشركة", "Nom de l’entreprise", "Название компании"), { maxLength:160, autoComplete:"organization" })}
      {field("name", t("Contact name", "اسم الشخص المسؤول", "Nom du contact", "Контактное лицо"), { maxLength:90, autoComplete:"name" })}
      {field("position", t("Position", "المنصب", "Fonction", "Должность"), { maxLength:100, autoComplete:"organization-title" })}
      {field("countryMarket", t("Country / Market", "الدولة والسوق", "Pays / Marché", "Страна / Рынок"), { maxLength:100, autoComplete:"country-name" })}
      {field("businessType", t("Business type", "نوع النشاط التجاري", "Type d’activité", "Тип бизнеса"), { maxLength:120 })}
      {field("email", t("Business email", "البريد الإلكتروني للشركة", "E-mail professionnel", "Рабочая эл. почта"), { type:"email", maxLength:254, autoComplete:"email", dir:"ltr" })}
      {field("phoneNumber", t("Phone number", "رقم الهاتف", "Téléphone", "Телефон"), { type:"tel", maxLength:40, minLength:3, autoComplete:"tel", dir:"ltr" })}
      {field("estimatedOrderQuantity", t("Estimated order quantity", "الكمية التقديرية للطلب", "Quantité estimée", "Ориентировочный объём заказа"), {maxLength:100, placeholder:t("e.g. 100 cases", "مثلاً: 100 صندوق", "ex. 100 caisses", "например, 100 коробок")})}
      <label>
        {t("Enquiry details", "تفاصيل الاستفسار", "Détails de la demande", "Детали запроса")}
        <textarea name="message" minLength={5} maxLength={2000} required disabled={busy} />
      </label>
      <button className="button" type="submit" disabled={busy}>{busy
        ? t("Sending…", "جارٍ الإرسال…", "Envoi…", "Отправка…")
        : t("Send trade enquiry", "إرسال الاستفسار التجاري", "Envoyer la demande commerciale", "Отправить коммерческий запрос")}</button>
    </form>
    <InquiryResult l={l} result={result} onClose={()=>setResult(null)}/>
    </>
  );
}
