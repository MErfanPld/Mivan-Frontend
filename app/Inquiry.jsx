"use client";
import { useState } from "react";
import { api } from "./api";
import { choose } from "./data";

export default function Inquiry({ l, route }) {
  const t = (...values) => choose(l, ...values);
  const [message, setMessage] = useState("");
  const [receipt, setReceipt] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="inquiry"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy) return;
        const form = event.currentTarget;
        const data = Object.fromEntries(new FormData(form));
        setBusy(true);setMessage("");setReceipt("");
        try {
          const result = await api.inquire({ ...data, language: l });
          setReceipt(result.id);
          form.reset();
        } catch (error) {
          setMessage(error?.status === 429
            ? t("Too many requests. Please try again later.", "تم إرسال طلبات كثيرة. يرجى المحاولة لاحقًا.", "Trop de demandes. Veuillez réessayer ultérieurement.", "Слишком много запросов. Повторите попытку позже.")
            : t("Your request was not received. Please check the details and try again.", "لم يتم استلام طلبك. تحقق من التفاصيل وحاول مرة أخرى.", "Votre demande n’a pas été reçue. Vérifiez les informations et réessayez.", "Ваш запрос не получен. Проверьте данные и повторите попытку."));
        } finally { setBusy(false); }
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
      {receipt && <p role="status">{t("Your inquiry was received. Receipt:", "تم استلام استفسارك. رقم الإيصال:", "Votre demande a été reçue. Référence :", "Ваш запрос получен. Номер обращения:")} <bdi>{receipt}</bdi></p>}
      {message && <p role="alert">{message}</p>}
    </form>
  );
}
