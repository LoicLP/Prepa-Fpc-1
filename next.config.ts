import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Couvertures des articles (Supabase Storage). Chaque envoi crée un nouveau nom de fichier :
  // on peut garder les versions réduites 31 jours et rester loin du quota de Vercel.
  images: {
    remotePatterns: [new URL("https://yznteuutupennrkseylv.supabase.co/storage/v1/object/public/articles-images/**")],
    minimumCacheTTL: 2678400,
  },
  async redirects() {
    return [
      // Redirige les URLs *.vercel.app vers le domaine principal
      {
        source: "/:path*",
        has: [{ type: "host", value: ".*\\.vercel\\.app" }],
        destination: "https://www.prepa-fpc.fr/:path*",
        permanent: true,
      },
      // Le hub calculs de doses mène directement à la première fiche (308 : transmet l'autorité SEO)
      {
        source: "/calculs-doses",
        destination: "/calculs-doses/produit-en-croix",
        permanent: true,
      },
      // L'ancien univers /maquette est devenu le site : redirections permanentes
      {
        source: "/maquette",
        destination: "/",
        permanent: true,
      },
      {
        source: "/maquette/:path*",
        destination: "/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
