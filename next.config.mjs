export default {
  trailingSlash: true,
  experimental: { cpus: 2, globalNotFound: true },
  devIndicators: false,
  async redirects() {
    return [
      { source: "/", destination: "/en/", permanent: false },
      {
        source: "/next-preview/:path*/",
        destination: "/:path*/",
        permanent: true,
      },
    ];
  },
};
