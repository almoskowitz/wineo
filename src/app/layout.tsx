import "@fontsource-variable/instrument-sans";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Nav } from "@/components/nav";
import { StoreProvider } from "@/components/store";

export const metadata: Metadata = {
  title: "Wineo",
  description: "Find the bottle you’ll both like.",
  appleWebApp: { capable: true, title: "Wineo", statusBarStyle: "black" },
};
export const viewport: Viewport = { themeColor: "#12211d", viewportFit: "cover" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main><StoreProvider>{children}</StoreProvider></main>
        <Nav />
      </body>
    </html>
  );
}
