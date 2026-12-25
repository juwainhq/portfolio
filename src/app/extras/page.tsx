import type { Metadata } from "next";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";

const SITE_URL = "https://juwainhq.github.io/portfolio";
const TITLE = "Juwain Haque — Graphic Designer & Business Consultant";
const DESCRIPTION =
  "Independent graphic designer and business consultant focused on creating strong visual identities and practical strategies that help businesses communicate, position themselves, and grow.";

export const metadata: Metadata = {
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    url: `${SITE_URL}/extras`,
    images: [`${SITE_URL}/images/work-1.jpg`],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    images: [`${SITE_URL}/images/work-1.jpg`],
  },
};

/**
 * /extras — photography, GitHub and the watchlist, moved off the home page.
 *
 * The blocks themselves are rendered by scripts/redesign.js into the
 * #rj-extras-host section below (the same layer that powers the home page),
 * so the content stays config-driven and identical everywhere.
 */
export default function ExtrasPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main>
        <section
          id="rj-extras-host"
          aria-label="Extras"
          className="pt-28 md:pt-32"
        >
          {/* #rj-extras is injected here by the redesign layer. */}
        </section>
      </main>
      <Footer />
    </div>
  );
}
