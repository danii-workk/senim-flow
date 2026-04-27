import type { Metadata } from "next";
import Script from "next/script";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import "./globals.css";

const themeInitScript = `
  (() => {
    try {
      const storageKey = "senim-theme";
      const storedTheme = window.localStorage.getItem(storageKey);
      const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
      const theme = storedTheme === "dark" || storedTheme === "light" ? storedTheme : preferredTheme;
      document.documentElement.dataset.theme = theme;
    } catch (error) {
      document.documentElement.dataset.theme = "light";
    }
  })();
`;

export const metadata: Metadata = {
  title: "Senim Flow",
  description:
    "Платформа доверия, заказов, поддержки и клиентского сервиса для онлайн-продавцов Казахстана.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body>
        <Script id="senim-theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        <ThemeToggle />
        {children}
      </body>
    </html>
  );
}
