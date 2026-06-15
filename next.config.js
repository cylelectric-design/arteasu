/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // Permite servir imágenes desde el Storage público de Supabase.
      // Sustituye <TU-PROYECTO> si quieres restringirlo a tu proyecto concreto.
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  // PDFKit necesita sus fuentes .afm en tiempo de ejecución. En serverless
  // (Vercel) hay que incluirlas explícitamente o falla con ENOENT.
  experimental: {
    outputFileTracingIncludes: {
      "/api/quote-pdf": ["./node_modules/pdfkit/js/data/**/*"],
    },
  },
};

module.exports = nextConfig;
