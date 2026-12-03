"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { HeroScene } from "./hero-scene";
import { StoryControls } from "./cinematic-story";
import { ArrowUpRight } from "lucide-react";
import { contactForm, email, socials } from "@/lib/data";

const MIN_ELAPSED_MS = 3000;
const COOLDOWN_MS = 60 * 1000;
const COOLDOWN_KEY = "contact:cooldown";

type Status = "idle" | "sending" | "success" | "error";

const FIELD_CLASS =
  "w-full border-b border-ink/20 bg-transparent pb-2 text-[1.0625rem] text-ink transition-colors placeholder:text-ink-dim/60 focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

export function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [consent, setConsent] = useState(false);

  const [copied, setCopied] = useState(false);
  const emailRef = useRef<HTMLSpanElement>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [startedAt, setStartedAt] = useState("");
  const [ready, setReady] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState(0);

  const [nameLabel, emailLabel, serviceLabel, messageLabel] = contactForm.fields;

  useEffect(() => {
    setStartedAt(String(Date.now()));
    const timer = setTimeout(() => setReady(true), MIN_ELAPSED_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let last = 0;
    try {
      const raw = window.localStorage.getItem(COOLDOWN_KEY);
      last = raw ? Number(raw) : 0;
    } catch {
      last = 0;
    }
    if (Number.isFinite(last) && last > 0) {
      const until = last + COOLDOWN_MS;
      if (until > Date.now()) setCooldownUntil(until);
    }
  }, []);

  useEffect(() => {
    if (!cooldownUntil) return;
    const remaining = cooldownUntil - Date.now();
    if (remaining <= 0) {
      setCooldownUntil(0);
      return;
    }
    const timer = setTimeout(() => setCooldownUntil(0), remaining);
    return () => clearTimeout(timer);
  }, [cooldownUntil]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  async function handleCopy() {
    let didCopy = false;

    try {
      await navigator.clipboard.writeText(email);
      didCopy = true;
    } catch {
      const node = emailRef.current;
      if (node && typeof window !== "undefined") {
        try {
          const range = document.createRange();
          range.selectNodeContents(node);
          const selection = window.getSelection();
          selection?.removeAllRanges();
          selection?.addRange(range);
          didCopy = document.execCommand("copy");
        } catch {
          didCopy = false;
        }
      }
    }

    if (didCopy) {
      setCopied(true);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => setCopied(false), 1600);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    const name = String(data.get("name") ?? "").trim();
    const senderEmail = String(data.get("email") ?? "").trim();
    const service = String(data.get("service") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const company = String(data.get("company") ?? "");
    const formStartedAt = String(data.get("startedAt") ?? "");

    if (!consent) {
      setErrorMessage(contactForm.errors.missingConsent);
      setStatus("error");
      return;
    }

    if (!name || !senderEmail || !service || !message) {
      setErrorMessage(contactForm.errors.missingFields);
      setStatus("error");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(senderEmail)) {
      setErrorMessage(contactForm.errors.invalidEmail);
      setStatus("error");
      return;
    }

    if (message.length < 10) {
      setErrorMessage(contactForm.errors.invalidFields);
      setStatus("error");
      return;
    }

    setStatus("sending");
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: senderEmail,
          service,
          message,
          company,
          startedAt: formStartedAt,
          consent: true,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        setErrorMessage(payload?.error ?? contactForm.errors.invalidRequest);
        setStatus("error");
        return;
      }

      form.reset();
      setConsent(false);

      const now = Date.now();
      try {
        window.localStorage.setItem(COOLDOWN_KEY, String(now));
      } catch {
        setCooldownUntil(0);
      }
      setCooldownUntil(now + COOLDOWN_MS);
      setStatus("success");
    } catch {
      setErrorMessage(contactForm.errors.sendFailed);
      setStatus("error");
    }
  }

  const disabled = status === "sending" || !ready || cooldownUntil > 0;

  return (
    <section id="contact" className="contact-panel cinematic-contact" tabIndex={-1} aria-labelledby="contact-title">
      <div className="cinematic-stage cinematic-return" data-shot="return">
        <HeroScene poster="/cinematic/return.webp" priority={false} />
        <div className="shell cinematic-return-copy">
          <p className="eyebrow">06 / Contact</p>
          <h2 id="contact-title">Let’s build<br />something meaningful.</h2>
          <div className="actions contact-actions">
            <a className="button primary" href={`mailto:${email}`}>Email me <ArrowUpRight /></a>
            <button className="button secondary" onClick={handleCopy} type="button" aria-live="polite">{copied ? "Copied" : "Copy email"}</button>
          </div>
          <p className="contact-address"><span ref={emailRef}>{email}</span></p>
          <div className="actions">
            <Link href="/resume" className="text-link">Resume <ArrowUpRight /></Link>
            {socials.filter(({ label }) => label !== "Instagram").map(({ label, url }) => <a className="text-link" key={url} href={url}>{label} <ArrowUpRight /></a>)}
          </div>
        </div>
        <StoryControls finale />
      </div>
      <div className="shell contact-form-area">
        <h3>Send a message</h3>
              <form
                noValidate
                onSubmit={handleSubmit}
                className="relative grid gap-7"
              >
                <div
                  aria-hidden="true"
                  className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
                >
                  <input
                    name="company"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                <input type="hidden" name="startedAt" value={startedAt} />

                <div className="grid gap-7 md:grid-cols-2">
                  <Field label={nameLabel}>
                    <input
                      type="text"
                      name="name"
                      required
                      maxLength={80}
                      autoComplete="name"
                      className={FIELD_CLASS}
                    />
                  </Field>

                  <Field label={emailLabel}>
                    <input
                      type="email"
                      name="email"
                      required
                      maxLength={120}
                      autoComplete="email"
                      className={FIELD_CLASS}
                    />
                  </Field>
                </div>

                <Field label={serviceLabel}>
                  <select name="service" className={FIELD_CLASS}>
                    {contactForm.services.map((service) => (
                      <option key={service} value={service}>
                        {service}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label={messageLabel}>
                  <textarea
                    name="message"
                    rows={4}
                    required
                    maxLength={2000}
                    className={`${FIELD_CLASS} min-h-[140px] resize-none`}
                  />
                </Field>

                <div className="flex items-start gap-3">
                  <input
                    id="privacy-consent"
                    type="checkbox"
                    name="consent"
                    required
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]"
                  />
                  <label
                    htmlFor="privacy-consent"
                    className="text-[0.9375rem] leading-relaxed text-ink-dim"
                  >
                    {contactForm.consentPrefix}{" "}
                    <a
                      href="/privacy"
                      className="underline underline-offset-4 transition-colors [@media(hover:hover)]:hover:text-accent focus-visible:text-accent focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                    >
                      {contactForm.consentLink}
                    </a>
                  </label>
                </div>

                <div className="flex flex-col items-start gap-4 min-[640px]:flex-row min-[640px]:items-center">
                  <button
                    type="submit"
                    disabled={disabled}
                    className="button primary disabled:opacity-60"
                  >
                    {status === "sending"
                      ? contactForm.submitting
                      : contactForm.submit}
                  </button>

                  <div aria-live="polite" className="text-base">
                    {status === "success" && <p className="text-accent">{contactForm.success}</p>}
                    {status === "error" && <p className="text-red-400">{errorMessage}</p>}
                  </div>
                </div>
              </form>
      </div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[0.9375rem] text-ink-dim">{label}</span>
      {children}
    </label>
  );
}
