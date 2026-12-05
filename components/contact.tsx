"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { ArrowRight, ArrowUpRight, Check, Copy, Mail, Send } from "lucide-react";
import { HandNote } from "./hand-note";
import { contactForm, email } from "@/lib/data";

const MIN_ELAPSED_MS = 3000;
const COOLDOWN_MS = 60 * 1000;
const COOLDOWN_KEY = "contact:cooldown";

type Status = "idle" | "sending" | "success" | "error";

const FIELD_CLASS = "contact-field";

export function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [consent, setConsent] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const [startedAt, setStartedAt] = useState("");
  const [ready, setReady] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState(0);

  const [nameLabel, emailLabel, serviceLabel, messageLabel] = contactForm.fields;

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  async function copyEmail() {
    clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(email);
      setCopyStatus("Email copied");
    } catch {
      setCopyStatus("Select the email address to copy it.");
    }
    copyTimer.current = setTimeout(() => setCopyStatus(""), 2500);
  }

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
    <section id="contact" className="contact-panel" tabIndex={-1} aria-labelledby="contact-title">
      <div className="shell contact-layout">
        <div className="contact-copy">
          <div className="chapter-lockup">
            <h2 id="contact-title" className="chapter-title">Let’s make <br />something<span>.</span></h2>
            <HandNote arrow>Early ideas welcome</HandNote>
          </div>
          <p>I can help with a new website, a video edit, motion graphics, or the words that tie it all together.</p>
          <a className="home-action" href="#contact-form">Get in touch <ArrowRight aria-hidden="true" /></a>
          <div className="contact-email">
            <a className="contact-address" href={`mailto:${email}`}>{email} <ArrowUpRight aria-hidden="true" /></a>
            <button className="copy-email" type="button" onClick={copyEmail}>
              {copyStatus === "Email copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />} Copy email
            </button>
            <p className="copy-email-status" role="status">{copyStatus}</p>
          </div>
        </div>
        <div id="contact-form" className="contact-form-area" tabIndex={-1} aria-labelledby="contact-form-title" data-scroll-reveal>
          <div className="contact-form-heading">
            <span className="contact-form-mark"><Mail size={21} aria-hidden="true" /></span>
            <div><h3 id="contact-form-title">Tell me about your project</h3><p>A few lines about what you have in mind are enough.</p></div>
          </div>
          <form
            noValidate
            onSubmit={handleSubmit}
            className="contact-fields"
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

            <div className="contact-field-row">
              <Field id="contact-name" label={nameLabel}>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  required
                  maxLength={80}
                  autoComplete="name"
                  placeholder="Your name"
                  className={FIELD_CLASS}
                />
              </Field>

              <Field id="contact-email" label={emailLabel}>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  required
                  maxLength={120}
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={FIELD_CLASS}
                />
              </Field>
            </div>

            <Field id="contact-service" label={serviceLabel}>
              <select id="contact-service" name="service" required defaultValue="" className={FIELD_CLASS}>
                <option value="" disabled>What can I help with?</option>
                {contactForm.services.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </Field>

            <Field id="contact-message" label={messageLabel}>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                required
                maxLength={2000}
                placeholder="Share your idea, a reference, or a deadline if you have one."
                className={FIELD_CLASS}
              />
            </Field>

            <div className="contact-consent">
              <input
                id="privacy-consent"
                type="checkbox"
                name="consent"
                required
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <label
                htmlFor="privacy-consent"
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

            <div className="contact-submit">
              <button
                type="submit"
                disabled={disabled}
                aria-busy={status === "sending" || undefined}
                className="button primary disabled:opacity-60"
              >
                {status === "sending"
                  ? contactForm.submitting
                  : contactForm.submit}
                {status === "success" ? <Check aria-hidden="true" /> : <Send aria-hidden="true" />}
              </button>

              <div aria-live="polite" className="text-base">
                {status === "success" && <p className="text-accent">{contactForm.success}</p>}
                {status === "error" && <p className="text-red-400">{errorMessage}</p>}
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="contact-label">{label}</label>
      {children}
    </div>
  );
}
