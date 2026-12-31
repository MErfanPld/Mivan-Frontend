import "./fonts/vazirmatn.css";
import "./admin.css";
export const metadata = {
  title: "Mivan Studio",
  icons: { icon: "/media/mivan-crest.webp" },
  robots: { index: false, follow: false },
};
export default function Layout({ children }) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
