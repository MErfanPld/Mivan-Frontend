import SiteLink from "./SiteLink";
export const metadata = { title: "404 | MIVAN", robots: { index: false } };
import "./style.css";
export default function Missing() {
  return (
    <html lang="en">
      <body>
        <main
          className="section center"
          style={{
            minHeight: "100svh",
            display: "grid",
            alignContent: "center",
            justifyItems: "center",
            gap: 20,
          }}
        >
          <img
            style={{ margin: "auto" }}
            width="100"
            alt="Mivan"
            src="/media/mivan-crest.webp"
          />
          <h1 className="eyebrow">404</h1>
          <p>
            Page not found · <span lang="ar">الصفحة غير موجودة</span> · <span lang="fr">Page introuvable</span> · <span lang="ru">Страница не найдена</span>
          </p>
          <div>
            <SiteLink className="button" href="/en/">
              Home
            </SiteLink>{" "}
            <SiteLink className="button" lang="ar" href="/ar/">
              الرئيسية
            </SiteLink>{" "}<SiteLink className="button" lang="fr" href="/fr/">Accueil</SiteLink>{" "}<SiteLink className="button" lang="ru" href="/ru/">Главная</SiteLink>
          </div>
        </main>
      </body>
    </html>
  );
}
