import { routes, url, origin } from "./data";
export default function sitemap() {
  return routes
    .filter((r) => r !== "trade/thank-you")
    .flatMap((r) =>
      ["en", "ar"].map((l) => ({
        url: origin + url(l, r),
        alternates: {
          languages: { en: origin + url("en", r), ar: origin + url("ar", r) },
        },
      })),
    );
}
