"use client";
import { useState } from "react";
import { api } from "./api";
import { choose } from "./data";
export default function Inquiry({ l, route }) {
  const t = (a, b) => choose(l, a, b),
    [msg, set] = useState("");
  return (
    <form
      className="inquiry"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = e.currentTarget,
          d = Object.fromEntries(new FormData(f));
        try {
          await api.inquire({ ...d, language: l });
          f.reset();
          set(
            t(
              "Saved on this device only. Nothing was sent.",
              "حُفظ على هذا الجهاز فقط ولم يُرسل.",
            ),
          );
        } catch {
          set(t("Unable to save", "تعذر الحفظ"));
        }
      }}
    >
      <p>
        {t(
          "Local preview only. Use sample data. Messages stay in this browser.",
          "معاينة محلية فقط. استخدم بيانات تجريبية. تبقى الرسائل في هذا المتصفح.",
        )}
      </p>
      <label>
        {t("Topic", "الموضوع")}
        <select name="topic" defaultValue={route}>
          <option value="contact">{t("General", "عام")}</option>
          <option value="trade">
            {t("Trade & export", "التجارة والتصدير")}
          </option>
          <option value="distribution">{t("Distribution", "التوزيع")}</option>
        </select>
      </label>
      <label>
        {t("Name", "الاسم")}
        <input name="name" required pattern=".*\S.*" maxLength="90" />
      </label>
      <label>
        {t("Email", "البريد الإلكتروني")}
        <input name="email" type="email" required dir="ltr" />
      </label>
      <label>
        {t("Message", "الرسالة")}
        <textarea name="message" minLength="5" maxLength="2000" required />
      </label>
      <button className="button">{t("Save locally", "حفظ محلي")}</button>
      <output>{msg}</output>
    </form>
  );
}
