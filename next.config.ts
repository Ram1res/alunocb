import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A pasta fica dentro do projeto do site principal, que tem o próprio package-lock.
  // Fixar a raiz evita que o Turbopack escolha a pasta de cima.
  turbopack: { root: path.join(__dirname) },
  images: { qualities: [75, 80, 85] },
  poweredByHeader: false,
};

export default nextConfig;
