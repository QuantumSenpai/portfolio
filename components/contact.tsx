"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, Check, Copy, Send } from "lucide-react";
import { useMotionPaused } from "./motion-settings";
import { HandNote } from "./hand-note";
import { contactForm, email } from "@/lib/data";

const projectSizes = ["Small", "Medium", "Large"];
const countryCodes = [
  ["India", "91"], ["Australia", "61"], ["Bangladesh", "880"], ["France", "33"],
  ["Germany", "49"], ["Nepal", "977"], ["Pakistan", "92"], ["Singapore", "65"],
  ["Sri Lanka", "94"], ["UAE", "971"], ["UK", "44"], ["US / Canada", "1"],
];
const recipientNumber = process.env.NEXT_PUBLIC_CONTACT_WHATSAPP_NUMBER?.trim() ?? "";
const whatsappNumber = /^[1-9]\d{6,14}$/.test(recipientNumber) ? recipientNumber : "";

export function Contact() {
  const [copyStatus, setCopyStatus] = useState("");
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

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

  return (
    <section id="contact" className="contact-panel" tabIndex={-1} aria-labelledby="contact-title">
      <div className="shell contact-layout">
        <div className="contact-copy">
          <div className="chapter-lockup">
            <h2 id="contact-title" className="chapter-title">Let’s make <br />something<span>.</span></h2>
            <HandNote arrow>Early ideas welcome</HandNote>
          </div>
          <p>Have a website in mind, footage waiting to be edited, or an idea you’re still figuring out? Let’s talk.</p>
          <button type="button" className="home-action" aria-controls="contact-form" onClick={() => {
            const form = document.getElementById("contact-form");
            const target = form?.querySelector<HTMLElement>("input:checked") ?? form?.querySelector<HTMLElement>("input, select, a, button");
            target?.focus({ preventScroll: true });
            form?.scrollIntoView({ block: "center" });
          }}>Get in touch <ArrowRight aria-hidden="true" /></button>
          <div className="contact-email">
            <a className="contact-address" href={`mailto:${email}`}>{email} <ArrowUpRight aria-hidden="true" /></a>
            <button className="copy-email" type="button" onClick={copyEmail}>
              {copyStatus === "Email copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />} Copy email
            </button>
            <p className="copy-email-status" role="status">{copyStatus}</p>
          </div>
        </div>
        <ContactQuestions />
      </div>
    </section>
  );
}

function ContactQuestions() {
  const [step, setStep] = useState(1);
  const [service, setService] = useState("");
  const [size, setSize] = useState("");
  const [pageUrl, setPageUrl] = useState("");
  const [countryCode, setCountryCode] = useState("91");
  const [customCode, setCustomCode] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [draft, setDraft] = useState<{ href: string; channel: "WhatsApp" | "email" }>();
  const heading = useRef<HTMLHeadingElement>(null);
  const paused = useMotionPaused();
  const panel = useRef<HTMLDivElement>(null);
  const transition = useRef<{ height: number; direction: number } | null>(null);
  const answers = step === 1 ? contactForm.services : projectSizes;
  const selected = step === 1 ? service : size;
  const message = `New project inquiry\nNeed: ${service}\nSize: ${size}\nPage: ${pageUrl}`;
  const whatsappDraft = whatsappNumber && `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  useLayoutEffect(() => {
    const previous = transition.current;
    const node = panel.current;
    if (!previous || !node) return;
    transition.current = null;
    if (!paused) {
      const timing = { duration: 270, easing: "cubic-bezier(.23,1,.32,1)" };
      node.animate({ height: [previous.height + "px", node.scrollHeight + "px"] }, timing);
      node.firstElementChild?.animate([
        { opacity: 0, transform: `translateY(${previous.direction * 9}px)` },
        { opacity: 1, transform: "none" },
      ], timing);
    }
    heading.current?.focus();
  }, [step, paused]);

  async function goToStep(next: number) {
    const node = panel.current;
    if (!node || transition.current) return;
    const direction = Math.sign(next - step);
    transition.current = { height: node.getBoundingClientRect().height, direction };
    if (!paused) {
      const exit = node.firstElementChild!.animate(
        { opacity: 0, transform: `translateY(${direction * -9}px)` },
        { duration: 155, easing: "ease-in", fill: "forwards" },
      );
      await exit.finished.catch(() => {});
    }
    if (next === 3 && !pageUrl) setPageUrl(window.location.origin + window.location.pathname);
    setPhoneError("");
    setStep(next);
  }

  function composeEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (transition.current) return;
    let body = message;
    if (phone.trim()) {
      const code = countryCode === "other" ? customCode.trim().replace(/^\+/, "") : countryCode;
      const digits = phone.trim().replace(/[\s().-]/g, "");
      if (!/^[1-9]\d{0,2}$/.test(code) || !/^\d+$/.test(digits) || !/^\d{7,15}$/.test(code + digits)) {
        setPhoneError("Choose a country code and enter a valid WhatsApp number, or leave the number blank.");
        return;
      }
      body += `\nWhatsApp: +${code}${digits}`;
    }

    const href = `mailto:${email}?subject=Project%20inquiry&body=${encodeURIComponent(body)}`;
    window.location.href = href;
    setDraft({ href, channel: "email" });
    goToStep(4);
  }

  return (
    <div id="contact-form" className="contact-form-area" role="region" aria-labelledby="contact-question" data-scroll-reveal>
      <div className="contact-progress">
        <span id="contact-progress">0{Math.min(step, 3)} / 03</span>
        <span aria-hidden="true"><span style={{ transform: `scaleX(${Math.min(step, 3) / 3})` }} /></span>
      </div>
      <div className="contact-fields" ref={panel}>
        <div className="contact-step" key={step}>
          <h3 className="contact-question" id="contact-question" ref={heading} tabIndex={-1} aria-describedby="contact-progress">
            {step === 1 ? "What are you working on?" : step === 2 ? "How big is the project?" : step === 3 ? "What’s your WhatsApp number?" : "Your draft is ready"}
          </h3>
          {step < 3 && (
            <>
              <p className="contact-step-note" id="choice-hint">
                {step === 1 ? "Choose the option that fits your project best." : "A rough estimate is fine."}
              </p>
              <div className="contact-options" role="radiogroup" aria-labelledby="contact-question" aria-describedby="choice-hint">
                {answers.map(answer => (
                  <label className="contact-choice" key={answer}>
                    <input type="radio" name="project-choice" value={answer} checked={selected === answer}
                      onChange={() => step === 1 ? setService(answer) : setSize(answer)} />
                    {answer}
                    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
                      <path pathLength="100" d="M3 13q3 2 6 6Q15 9 22 5" />
                    </svg>
                  </label>
                ))}
              </div>
              <button type="button" className="button primary contact-next" disabled={!selected} onClick={() => goToStep(step + 1)}>
                Continue <ArrowRight aria-hidden="true" />
              </button>
            </>
          )}
          {step === 3 && (
            <form className="contact-reply" onSubmit={composeEmail}>
              <p className="contact-step-note" id="contact-phone-hint">
                Optional. Share your number for a faster reply on WhatsApp.
              </p>
              <div className="contact-phone-row">
                <div>
                  <label className="contact-label" htmlFor="contact-country-code">Country code</label>
                  <select id="contact-country-code" className="contact-field" value={countryCode}
                    onChange={event => { setCountryCode(event.target.value); setPhoneError(""); }}>
                    {countryCodes.map(([country, code]) => <option key={code} value={code}>{country} (+{code})</option>)}
                    <option value="other">Other</option>
                  </select>
                </div>
                <label>
                  <span className="contact-label">WhatsApp number</span>
                  <input className="contact-field" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={24}
                    value={phone} onChange={event => { setPhone(event.target.value); setPhoneError(""); }}
                    aria-invalid={Boolean(phoneError)} aria-describedby={phoneError ? "contact-phone-hint contact-phone-error" : "contact-phone-hint"} />
                </label>
                {countryCode === "other" && (
                  <label>
                    <span className="contact-label">Enter country code</span>
                    <input className="contact-field" type="tel" inputMode="tel" autoComplete="tel-country-code" maxLength={4}
                      value={customCode} onChange={event => { setCustomCode(event.target.value); setPhoneError(""); }} />
                  </label>
                )}
              </div>
              {phoneError && <p className="contact-phone-error" id="contact-phone-error" role="alert">{phoneError}</p>}
              <div className="actions">
                <button type="submit" className="button primary">Continue to email <Send aria-hidden="true" /></button>
                {whatsappDraft && (
                  <a href={whatsappDraft} target="_blank" rel="noopener noreferrer" className="button secondary" onClick={() => {
                    setDraft({ href: whatsappDraft, channel: "WhatsApp" });
                    goToStep(4);
                  }}>Open WhatsApp <ArrowUpRight aria-hidden="true" /></a>
                )}
              </div>
              <a href="/privacy" target="_blank" rel="noopener noreferrer" className="contact-privacy">Privacy policy</a>
            </form>
          )}
          {step === 4 && draft && (
            <>
              <p className="contact-step-note">
                Send the draft from {draft.channel === "WhatsApp" ? "WhatsApp" : "your email app"} to get in touch.
              </p>
              <a className="button primary" href={draft.href} target={draft.channel === "WhatsApp" ? "_blank" : undefined}
                rel={draft.channel === "WhatsApp" ? "noopener noreferrer" : undefined}>
                Open draft again <Send aria-hidden="true" />
              </a>
            </>
          )}
          {step > 1 && (
            <button className="contact-back" type="button" onClick={() => goToStep(step - 1)}>Back</button>
          )}
        </div>
      </div>
    </div>
  );
}
