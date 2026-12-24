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
            Page not found · <span lang="ar">الصفحة غير موجودة</span>
          </p>
          <div>
            <a className="button" href="/en/">
              Home
            </a>{" "}
            <a className="button" lang="ar" href="/ar/">
              الرئيسية
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
