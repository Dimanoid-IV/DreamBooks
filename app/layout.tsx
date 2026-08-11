import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://dreambooks.ee"),
  title: "Персональная раскраска по фото | DreamBooks.ee",
  description: "Создайте бесплатное превью персональной раскраски: цветную обложку и одну страницу до покупки. PDF или печатная книга с доставкой Unisend.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    title: "Персональная раскраска по фото | DreamBooks.ee",
    description: "Два изображения бесплатно до покупки: цветная обложка и одна страница раскраски.",
    images: [{ url: "/og.png", width: 1730, height: 909, alt: "Персональная раскраска по фото" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Персональная раскраска по фото",
    description: "Два изображения бесплатно до покупки",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body className={openSans.variable}>{children}</body></html>;
}
