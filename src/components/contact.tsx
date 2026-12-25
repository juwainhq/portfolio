"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useReveal } from "@/hooks/use-reveal";
import { useSiteConfig } from "@/context/site-config";

// Google Apps Script Web App /exec endpoint.
//
// The form performs a native POST into a hidden iframe (no CORS involved).
// The deployed script answers with a redirect back to this page carrying
// ?rj_contact=success (only after the message was actually handled) or
// ?rj_contact=error. Because the redirect lands on our own origin, the
// parent page can read it — so success is only ever shown when delivery is
// CONFIRMED. Anything else (timeout, script error, blocked navigation)
// shows the error state with a direct email fallback.
const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyX7oSqfciSJCaJWqLxLi5f86x2pO3OaKL4dvZvMTwGV6K-F2-yGVaZ1Lgb8tNDTPj1bw/exec";
const SUBMIT_TIMEOUT_MS = 15000;

export function Contact() {
  const { config } = useSiteConfig();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const labelRef = useReveal();
  const titleRef = useReveal();
  const formRef = useRef<HTMLFormElement | null>(null);
  const socialsRef = useReveal();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const nextRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const pendingRef = useRef(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deliveryError, setDeliveryError] = useState(false);

  const finish = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    pendingRef.current = false;
    setIsSubmitting(false);
  };

  // If the tab goes away mid-submit, drop the pending state.
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const failDelivery = (message: string) => {
    finish();
    setDeliveryError(true);
    toast.error(message);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in all fields.");
      return;
    }

    const formEl = formRef.current;
    if (!formEl) {
      toast.error("Failed to send message. Please try again.");
      return;
    }

    setDeliveryError(false);
    setIsSubmitting(true);
    pendingRef.current = true;

    // Tell the script where to redirect back to (validated server-side).
    if (nextRef.current) {
      nextRef.current.value = window.location.href.split("#")[0];
    }

    try {
      // Native navigation submit into the hidden iframe — no CORS, no
      // opaque responses. The script's redirect is the receipt.
      formEl.submit();
    } catch {
      failDelivery("Failed to send message. Please try again.");
      return;
    }

    timerRef.current = window.setTimeout(() => {
      failDelivery(
        "Couldn't confirm your message was received. Please email directly.",
      );
    }, SUBMIT_TIMEOUT_MS);
  };

  const handleIframeLoad = () => {
    if (!pendingRef.current || !iframeRef.current) return;
    try {
      const loc = iframeRef.current.contentWindow?.location;
      if (!loc) return;
      // Same-origin with no result param — an intermediate hop; keep waiting.
      if (!loc.search) return;
      const result = new URLSearchParams(loc.search).get("rj_contact");
      if (result === "success") {
        finish();
        setDeliveryError(false);
        toast.success(config.contactSuccessMessage);
        setFormData({ name: "", email: "", message: "" });
        try {
          // Strip the result param so reloads don't re-trigger the toast.
          iframeRef.current.contentWindow?.history.replaceState(
            "",
            "",
            loc.pathname,
          );
        } catch {
          /* ignore */
        }
      } else if (result === "error") {
        failDelivery(
          "The message could not be delivered. Please email directly.",
        );
      }
    } catch {
      // Cross-origin (script.google.com / googleusercontent.com) — the
      // navigation isn't finished yet; the timeout covers real failures.
    }
  };

  return (
    <section
      id="contact"
      className="py-28 md:py-40 lg:py-48 px-6 md:px-10 lg:px-16"
    >
      <div className="max-w-[1400px] mx-auto">
        {/* Label */}
        <span
          ref={labelRef}
          className="reveal block text-[10px] uppercase tracking-[0.3em] font-medium mb-14 md:mb-20 lg:mb-24"
        >
          {config.contactHeading}
        </span>

        {/* Title - Dramatic oversized typography */}
        <div ref={titleRef} className="reveal mb-24 md:mb-32 lg:mb-40">
          <h2 className="text-[14vw] md:text-[11vw] lg:text-[9vw] xl:text-[7.5vw] font-display leading-[0.85] tracking-[-0.05em] uppercase font-medium">
            {config.contactTitleLine1}
          </h2>
          <h2 className="text-[14vw] md:text-[11vw] lg:text-[9vw] xl:text-[7.5vw] font-display leading-[0.85] tracking-[-0.05em] uppercase font-medium ml-[15vw] md:ml-[20vw] lg:ml-[25vw]">
            {config.contactTitleLine2}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-12">
          {/* Hidden iframe — target of the form POST. */}
          <iframe
            ref={iframeRef}
            name="contact_iframe"
            title="contact submission target"
            style={{ display: "none" }}
            onLoad={handleIframeLoad}
          />

          {/* Form */}
          <form
            ref={formRef}
            className="reveal lg:col-span-7 space-y-8"
            onSubmit={handleSubmit}
            action={APPS_SCRIPT_URL}
            method="POST"
            target="contact_iframe"
          >
            <input ref={nextRef} type="hidden" name="rj_next" defaultValue="" />

            <div>
              <label
                htmlFor="name"
                className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground block mb-3"
              >
                Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full bg-transparent border-b border-foreground/20 py-3 text-base focus:outline-none focus:border-foreground transition-colors duration-300 placeholder:text-foreground/50"
                placeholder="Your name"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground block mb-3"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full bg-transparent border-b border-foreground/20 py-3 text-base focus:outline-none focus:border-foreground transition-colors duration-300 placeholder:text-foreground/50"
                placeholder="you@email.com"
              />
            </div>

            <div>
              <label
                htmlFor="message"
                className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground block mb-3"
              >
                Message
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={(e) =>
                  setFormData({ ...formData, message: e.target.value })
                }
                rows={5}
                className="w-full bg-transparent border-b border-foreground/20 py-3 text-base focus:outline-none focus:border-foreground transition-colors duration-300 resize-none placeholder:text-foreground/50"
                placeholder="Tell me about your project"
              />
            </div>

            <div className="pt-2 space-y-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="group inline-flex items-center gap-4 text-sm uppercase tracking-[0.2em] font-medium hover:opacity-50 transition-opacity duration-300 disabled:opacity-50"
              >
                <span>{isSubmitting ? "Sending..." : config.contactSubmitText}</span>
                <ArrowRight
                  size={16}
                  className="group-hover:translate-x-1 transition-transform duration-300"
                />
              </button>

              {/* Shown only when delivery could not be confirmed. */}
              {deliveryError ? (
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Couldn’t confirm your message was received. Email{" "}
                  <a
                    href={`mailto:${config.contactFormRecipient}`}
                    className="text-foreground underline underline-offset-4 hover:opacity-60 transition-opacity"
                  >
                    {config.contactFormRecipient}
                  </a>{" "}
                  directly and I’ll get back to you.
                </p>
              ) : null}
            </div>
          </form>

          {/* Social Links */}
          <div
            ref={socialsRef}
            className="reveal lg:col-span-4 lg:col-start-9 space-y-10 pt-2"
          >
            {config.socials.map((social) => (
              <div key={social.platform}>
                <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-3">
                  {social.platform.charAt(0).toUpperCase() + social.platform.slice(1)}
                </p>
                <a
                  href={social.href}
                  target={social.platform === "email" ? "_self" : "_blank"}
                  rel="noopener noreferrer"
                  className="text-base hover:opacity-50 transition-opacity duration-300"
                >
                  {social.label}
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
