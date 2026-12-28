import type { Metadata } from "next";
import Script from "next/script";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Pageview } from "@/components/Pageview";
import { SponsorBar } from "@/components/SponsorBar";
import { currentSponsor } from "@/lib/queries";
import { HOME_DESCRIPTION, HOME_TITLE } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: HOME_TITLE,
    template: "%s · EM AI Tools",
  },
  description: HOME_DESCRIPTION,
  applicationName: "EM AI Tools",
  openGraph: {
    siteName: "EM AI Tools",
    type: "website",
    locale: "en_US",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let sponsor: { name: string; href: string } | null = null;
  try {
    sponsor = await currentSponsor();
  } catch {
    sponsor = null;
  }
  return (
    <html lang="en">
      <body>
        <Script id="sponsor-pref" strategy="beforeInteractive">
          {`try{var u=localStorage.getItem("em-sponsor-bar-hidden-until");if(u&&Date.now()<Number(u))document.documentElement.classList.add("sponsor-hidden")}catch(e){}`}
        </Script>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <Header />
        <SponsorBar href={sponsor?.href ?? "/sponsor"} label={sponsor?.name ?? "Your tool here"} />
        <Pageview />
        {children}
        <Footer />
      </body>
    </html>
  );
}
