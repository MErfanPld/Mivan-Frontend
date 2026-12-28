import "../style.css";
import "../editorial.css";
import "../navigation-refined.css";
import "../collection-refined.css";
import "../brand-refined.css";
import "../site-refined.css";
import "../news.css";
import { media } from "../data";
export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  icons: { icon: "/media/mivan-crest.webp" },
};
export default async function Layout({ children, params }) {
  const { lang } = await params;
  return (
    // Browser writing assistants can add attributes to the document element before hydration.
    <html
      suppressHydrationWarning
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <head>
        <link
          rel="preload"
          href={media(lang === "ar" ? "arabic.ttf" : "jost.ttf")}
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
