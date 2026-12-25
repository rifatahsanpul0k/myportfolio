import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/header";
import { Contact, Footer } from "@/components/contact";
import { profile } from "@/data/portfolio";
import { siteUrl, isPublicSite } from "@/lib/site";
import "./globals.css";

const uiFont = localFont({
  src: "../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  variable: "--font-ui",
  display: "swap",
  weight: "100 900",
});
const editorialFont = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2",
      weight: "200 800",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-italic.woff2",
      weight: "200 800",
      style: "italic",
    },
  ],
  variable: "--font-editorial",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "Rifat Pulock — Engineering, curiosity & everything in between",
    template: "%s — Rifat Pulock",
  },
  description:
    "The digital home of Rifat Pulock. Backend engineering, a CSE journey, and life beyond the screen in Bangladesh.",
  robots: { index: isPublicSite, follow: isPublicSite },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Rifat Pulock",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", images: ["/opengraph-image"] },
};
const themeScript = `(function(){try{document.documentElement.dataset.theme=localStorage.getItem('theme')==='dark'?'dark':'light'}catch(e){document.documentElement.dataset.theme='light'}})();`;
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    alternateName: profile.displayName,
    url: siteUrl.toString(),
    sameAs: [profile.github, profile.linkedin],
    email: profile.email,
  };
  return (
    <html
      lang="en"
      className={`${uiFont.variable} ${editorialFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <Header />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <Contact />
        <Footer />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(person).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
