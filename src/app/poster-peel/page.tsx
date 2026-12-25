import type { Metadata } from "next";
import { PosterPeel } from "@/components/poster-peel";

const SITE_URL = "https://juwainhq.github.io/portfolio";

export const metadata: Metadata = {
  title: "Poster Peel — Juwain Haque",
  description:
    "An interactive poster study: drag through the raw photo, cutout, oversized type, and grain layers.",
  openGraph: {
    title: "Poster Peel — Juwain Haque",
    description: "Drag a poster apart and inspect the decisions underneath.",
    type: "website",
    url: `${SITE_URL}/poster-peel`,
    images: [`${SITE_URL}/images/poster-peel/raw-car.jpg`],
  },
  twitter: {
    card: "summary_large_image",
    title: "Poster Peel — Juwain Haque",
    description: "An interactive poster study in four layers.",
    images: [`${SITE_URL}/images/poster-peel/raw-car.jpg`],
  },
};

export default function PosterPeelPage() {
  return <PosterPeel />;
}
