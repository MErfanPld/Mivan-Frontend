"use client";
import { useRef, useState } from "react";
import InquiryResult from "./InquiryResult";
import { api } from "./api";
import { choose } from "./data";

export default function Inquiry({ l, route }) {
  const t = (...values) => choose(l, ...values);
  const [result, setResult] = useState(null);
  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
    <form
      className="inquiry"
      onSubmit={async (event) => {
        event.preventDefault();
        if (submitting.current) return;
        submitting.current = true;
        const form = event.currentTarget;
        const data = Object.fromEntries(new FormData(form));
        setBusy(true);setResult(null);
        try {
          await api.inquire({ ...data, language: l });
          setResult({kind:"success"});
          form.reset();
        } catch (error) {
          setResult({kind:"error",rateLimited:error?.status===429});
        } finally { submitting.current=false;setBusy(false); }
      }}
    >
      <p>{t("Use this form to send your inquiry to Golden Wave. Provide only the information needed for your request.", "استخدم هذا النموذج لإرسال استفسارك إلى الموج الذهبي. قدّم فقط المعلومات اللازمة لطلبك.", "Utilisez ce formulaire pour adresser votre demande à Golden Wave. Ne fournissez que les informations nécessaires.", "Отправьте запрос в Golden Wave через эту форму. Укажите только необходимые сведения.")}</p>
      <label>
        {t("Topic", "الموضوع", "Sujet", "Тема")}
        <select name="topic" defaultValue={route} disabled={busy}>
          <option value="contact">{t("General", "عام", "Général", "Общие вопросы")}</option>
          <option value="trade">{t("Trade & export", "التجارة والتصدير", "Commerce et exportation", "Торговля и экспорт")}</option>
          <option value="distribution">{t("Distribution", "التوزيع", "Distribution", "Дистрибуция")}</option>
        </select>
      </label>
      <label>
        {t("Name", "الاسم", "Nom", "Имя")}
        <input name="name" required pattern=".*\S.*" maxLength="90" disabled={busy} autoComplete="name" />
      </label>
      <label>
        {t("Email", "البريد الإلكتروني", "Adresse e-mail", "Электронная почта")}
        <input name="email" type="email" maxLength="254" required dir="ltr" disabled={busy} autoComplete="email" />
      </label>
      <label>
        {t("Message", "الرسالة", "Message", "Сообщение")}
        <textarea name="message" minLength="5" maxLength="2000" required disabled={busy} />
      </label>
      <button className="button" disabled={busy} type="submit">{busy?t("Sending…", "جارٍ الإرسال…", "Envoi…", "Отправка…"):t("Send inquiry", "إرسال الاستفسار", "Envoyer la demande", "Отправить запрос")}</button>
    </form>
    <InquiryResult l={l} result={result} onClose={()=>setResult(null)}/>
    </>
  );
}
