import type { Metadata } from "next";
import { defaultConfig } from "@/data/site-config";
import { ProjectPageClient } from "./ProjectPageClient";

const SITE_URL = "https://juwainhq.github.io/portfolio";
const TITLE = "Juwain Haque — Graphic Designer & Business Consultant";
const DESCRIPTION =
  "Independent graphic designer and business consultant focused on creating strong visual identities and practical strategies that help businesses communicate, position themselves, and grow.";

export function generateStaticParams() {
  return defaultConfig.projects.filter((p) => !p.hidden).map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      type: "website",
      url: `${SITE_URL}/work/${slug}`,
      images: [`${SITE_URL}/images/work-1.jpg`],
    },
    twitter: {
      card: "summary_large_image",
      title: TITLE,
      images: [`${SITE_URL}/images/work-1.jpg`],
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProjectPageClient slug={slug} />;
}
