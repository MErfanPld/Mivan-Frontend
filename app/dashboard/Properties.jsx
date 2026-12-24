"use client";
import { useContext } from "react";
import { Locale } from "./ui";
const choices = {
  group: ["", "malt", "sparkling"],
  language: ["en", "ar"],
  role: ["Admin", "Editor", "Viewer"],
  topic: ["contact", "trade", "distribution"],
};
function Fields({ value, set, path = [] }) {
  const { t, num } = useContext(Locale);
  const key = path.at(-1),
    title = typeof key === "number" ? num(key + 1) : t(key ?? "details");
  if (Array.isArray(value))
    return (
      <fieldset>
        <legend>{title}</legend>
        {value.map((v, i) => (
          <div key={i}>
            <Fields
              value={v}
              path={[...path, i]}
              set={(next) =>
                set(value.map((item, j) => (j === i ? next : item)))
              }
            />
            <button
              type="button"
              onClick={() => set(value.filter((_, j) => j !== i))}
            >
              {t("removeItem")}
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => set([...value, key === "sections" ? ["", ""] : ""])}
        >
          {t("add")}
        </button>
      </fieldset>
    );
  if (value && typeof value === "object")
    return (
      <fieldset>
        <legend>{title}</legend>
        {Object.entries(value).map(([k, v]) => (
          <Fields
            key={k}
            value={v}
            path={[...path, k]}
            set={(next) => set({ ...value, [k]: next })}
          />
        ))}
      </fieldset>
    );
  if (typeof value === "boolean")
    return (
      <label>
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => set(e.target.checked)}
        />
        {title}
      </label>
    );
  if (choices[key] && (!value || choices[key].includes(value)))
    return (
      <label>
        {title}
        <select value={value} onChange={(e) => set(e.target.value)}>
          {choices[key].map((x) => (
            <option key={x} value={x}>
              {x ? t(x) : "—"}
            </option>
          ))}
        </select>
      </label>
    );
  const props = {
    dir: path.includes("ar") ? "rtl" : "ltr",
    value: value ?? "",
    onChange: (e) =>
      set(typeof value === "number" ? Number(e.target.value) : e.target.value),
  };
  return (
    <label>
      {title}
      {String(value).length > 85 || key === "message" ? (
        <textarea {...props} />
      ) : (
        <input
          {...props}
          type={
            key === "email"
              ? "email"
              : typeof value === "number"
                ? "number"
                : "text"
          }
          required={["email", "slug", "product"].includes(key)}
          pattern={key === "slug" ? "[a-z0-9]+(-[a-z0-9]+)*" : undefined}
        />
      )}
    </label>
  );
}
export default function Properties({ text, onChange }) {
  const { t } = useContext(Locale);
  let obj;
  try {
    obj = JSON.parse(text);
  } catch {}
  return (
    <div className="properties">
      {obj && typeof obj === "object" && Object.keys(obj).length > 0 && (
        <Fields value={obj} set={(x) => onChange(JSON.stringify(x, null, 2))} />
      )}
      <details>
        <summary>{t("json")}</summary>
        <textarea
          aria-label="JSON"
          dir="ltr"
          className="json"
          required
          value={text}
          onChange={(e) => onChange(e.target.value)}
        />
      </details>
    </div>
  );
}
