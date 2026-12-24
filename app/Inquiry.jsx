"use client";
import { useState } from "react";
import { api } from "./api";
import { choose } from "./data";

export default function Inquiry({ l, route }) {
  const t = (a, b) => choose(l, a, b);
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
            ? t("Too many requests. Please try again later.", "تم إرسال طلبات كثيرة. يرجى المحاولة لاحقًا.")
            : t("Your request was not received. Please check the details and try again.", "لم يتم استلام طلبك. تحقق من التفاصيل وحاول مرة أخرى."));
        } finally { setBusy(false); }
      }}
    >
      <p>{t(
        "Use this form to send your inquiry to Golden Wave. Provide only the information needed for your request.",
        "استخدم هذا النموذج لإرسال استفسارك إلى الموج الذهبي. قدّم فقط المعلومات اللازمة لطلبك."
      )}</p>
      <label>
        {t("Topic", "الموضوع")}
        <select name="topic" defaultValue={route} disabled={busy}>
          <option value="contact">{t("General", "عام")}</option>
          <option value="trade">{t("Trade & export", "التجارة والتصدير")}</option>
          <option value="distribution">{t("Distribution", "التوزيع")}</option>
        </select>
      </label>
      <label>
        {t("Name", "الاسم")}
        <input name="name" required pattern=".*\S.*" maxLength="90" disabled={busy} autoComplete="name" />
      </label>
      <label>
        {t("Email", "البريد الإلكتروني")}
        <input name="email" type="email" maxLength="254" required dir="ltr" disabled={busy} autoComplete="email" />
      </label>
      <label>
        {t("Message", "الرسالة")}
        <textarea name="message" minLength="5" maxLength="2000" required disabled={busy} />
      </label>
      <button className="button" disabled={busy} type="submit">{busy?t("Sending…","جارٍ الإرسال…"):t("Send inquiry","إرسال الاستفسار")}</button>
      {receipt && <p role="status">{t("Your inquiry was received. Receipt:", "تم استلام استفسارك. رقم الإيصال:")} <bdi>{receipt}</bdi></p>}
      {message && <p role="alert">{message}</p>}
    </form>
  );
}
