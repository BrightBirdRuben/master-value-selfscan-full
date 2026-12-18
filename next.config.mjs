/** @type {import('next').NextConfig} */
const nextConfig = {
  // Op de site van de volledige scan (STARTPAGINA=beheer in Vercel) gaat de startpagina naar het beheer.
  // Op de site van de kleine scan blijft de startpagina de kleine scan.
  async redirects() {
    return process.env.STARTPAGINA === "beheer" ? [{ source: "/", destination: "/beheer", permanent: false }] : [];
  },
};
export default nextConfig;
