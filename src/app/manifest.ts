import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Wineo",
    short_name: "Wineo",
    start_url: "/",
    display: "standalone",
    background_color: "#12211d",
    theme_color: "#12211d",
    icons: [{ src: "/apple-icon.png", sizes: "180x180", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
  };
}
