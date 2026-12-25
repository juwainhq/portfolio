"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useSiteConfig } from "@/context/site-config";
import { withBase } from "@/lib/utils";

export function Hero() {
  const { config } = useSiteConfig();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const elements = containerRef.current?.querySelectorAll(".animate-in");
    if (!elements) return;

    elements.forEach((el, index) => {
      setTimeout(() => {
        el.classList.add("active");
      }, 200 + index * 180);
    });
  }, []);

  const nameParts = config.name.split(" ");
  const secondary = config.heroSecondaryButtonTarget;
  const secondaryText = config.heroSecondaryButtonText;

  return (
    <section
      id="hero"
      ref={containerRef}
      className="rj-hero relative min-h-[100svh] flex flex-col justify-between px-6 md:px-10 lg:px-16 pt-28 md:pt-32 pb-8 md:pb-10 overflow-hidden"
    >
      {/* Top meta row */}
      <div className="relative z-10 flex items-start justify-between gap-6">
        <div
          className="animate-in flex items-center gap-3"
          style={{ opacity: 0, transitionDelay: "100ms" }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] md:text-[11px] uppercase tracking-[0.3em] font-medium">
            {config.heroStatusText}
          </span>
        </div>

        <div
          className="animate-in hidden md:flex flex-col items-end gap-1"
          style={{ opacity: 0, transitionDelay: "150ms" }}
        >
          <span className="text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
            {config.heroTopRight[0]}
          </span>
          <span className="text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
            {config.heroTopRight[1]}
          </span>
        </div>
      </div>

      {/* Center — the name + featured poster */}
      <div className="rj-hero-center relative z-10 flex-1 flex flex-col lg:flex-row lg:items-center gap-8 lg:gap-10 xl:gap-14 my-4 sm:my-8 md:my-0">
        <div className="flex flex-col justify-center flex-1 min-w-0">
          {nameParts.map((part, i) => (
            <div key={i} className="overflow-hidden">
              <h1
                className="animate-in font-display text-[22vw] sm:text-[20vw] md:text-[16vw] lg:text-[14vw] xl:text-[12.5vw] leading-[0.82] tracking-[-0.055em] uppercase font-medium"
                style={{ opacity: 0, transitionDelay: i === 0 ? "0ms" : "120ms" }}
              >
                {part}
              </h1>
            </div>
          ))}

          {/* Subtitle row directly under the name */}
          <div
            className="rj-hero-subtitle animate-in mt-8 md:mt-10 flex items-center gap-4 md:gap-6"
            style={{ opacity: 0, transitionDelay: "320ms" }}
          >
            <span className="h-px w-8 md:w-12 bg-foreground/60" aria-hidden="true" />
            <p className="text-[11px] md:text-[12px] uppercase tracking-[0.3em] font-medium">
              {config.tagline}
            </p>
          </div>
        </div>

        {/* Featured poster — “Always The Best” (g-1). The Poster Peel
            layers attach here in a later phase. */}
        <div
          className="rj-hero-poster animate-in w-[60vw] sm:w-[52vw] md:w-[42vw] lg:w-[30vw] xl:w-[26vw] max-w-[420px] shrink-0"
          style={{ opacity: 0, transitionDelay: "440ms" }}
        >
          <div className="relative aspect-[4/5] overflow-hidden bg-white/5">
            <img
              src={withBase("/images/gallery/g-1.webp")}
              alt="Always The Best poster featuring silver sports cars"
              width={900}
              height={1125}
              loading="eager"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Bottom row — meta + CTAs */}
      <div className="rj-hero-bottom relative z-10 flex items-end justify-between gap-6">
        <div
          className="animate-in flex flex-col gap-1"
          style={{ opacity: 0, transitionDelay: "500ms" }}
        >
          <span className="text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
            {config.heroBottomLeft[0]}
          </span>
          <span className="text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-muted-foreground hidden md:block">
            {config.heroBottomLeft[1]}
          </span>
        </div>

        <div
          className="animate-in flex flex-col items-end gap-4 md:flex-row md:items-center md:justify-end md:gap-8"
          style={{ opacity: 0, transitionDelay: "500ms" }}
        >
          <Link
            href="/work"
            className="group flex items-center gap-3 hover:opacity-60 transition-opacity duration-300"
            aria-label={config.heroButtonText}
          >
            <span className="text-[10px] md:text-[11px] uppercase tracking-[0.3em] font-medium">
              {config.heroButtonText}
            </span>
            <span
              className="block w-8 md:w-12 h-px bg-foreground/60 group-hover:w-16 transition-all duration-500"
              aria-hidden="true"
            />
          </Link>

          {secondaryText && secondary?.href && secondary.kind === "external" ? (
            <a
              href={secondary.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 hover:opacity-60 transition-opacity duration-300"
              aria-label={`${secondaryText} (opens in a new tab)`}
            >
              <span className="text-[10px] md:text-[11px] uppercase tracking-[0.3em] font-medium">
                {secondaryText}
              </span>
              <ArrowUpRight
                size={12}
                strokeWidth={1.5}
                className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300"
                aria-hidden="true"
              />
              <span
                className="block w-8 md:w-12 h-px bg-foreground/60 group-hover:w-16 transition-all duration-500"
                aria-hidden="true"
              />
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
