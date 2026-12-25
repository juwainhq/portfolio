import type { Metadata } from "next";

const SITE_URL = "https://juwainhq.github.io/portfolio";
const TITLE = "Juwain Haque — Graphic Designer & Business Consultant";
const DESCRIPTION =
  "Independent graphic designer and business consultant focused on creating strong visual identities and practical strategies that help businesses communicate, position themselves, and grow.";

export const metadata: Metadata = {
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    url: `${SITE_URL}/preview`,
    images: [`${SITE_URL}/images/work-1.jpg`],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    images: [`${SITE_URL}/images/work-1.jpg`],
  },
};

export default function PreviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
