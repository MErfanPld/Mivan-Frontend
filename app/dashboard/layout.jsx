import "@fontsource-variable/vazirmatn";
import "./admin.css";
export const metadata = {
  title: "Mivan Studio",
  icons: { icon: "/media/mivan-crest.webp" },
  robots: { index: false, follow: false },
};
export default function Layout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
