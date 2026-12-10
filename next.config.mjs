/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The storefront pages in this repo are a demo with mock data; the real store is on Nuvemshop.
  // Only /api (stock robot, Hiper webhook, invoice service) stays served here.
  async redirects() {
    return [
      { source: "/", destination: "https://www.facilitamakes.com.br/", permanent: false },
      { source: "/:path((?!api(?:/|$)).*)", destination: "https://www.facilitamakes.com.br/", permanent: false },
    ];
  },
};

export default nextConfig;
