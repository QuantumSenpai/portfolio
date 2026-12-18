"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, Check, Copy, Mail, Send } from "lucide-react";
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
  const focusQuestion = useRef(false);
  const answers = step === 1 ? contactForm.services : projectSizes;
  const selected = step === 1 ? service : size;
  const message = `New project inquiry\nNeed: ${service}\nSize: ${size}\nPage: ${pageUrl}`;
  const whatsappDraft = whatsappNumber && `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  useEffect(() => {
    if (!focusQuestion.current) return;
    focusQuestion.current = false;
    heading.current?.focus();
  }, [step]);

  function goToStep(nextStep: number) {
    focusQuestion.current = true;
    setPhoneError("");
    setStep(nextStep);
  }

  function choose(answer: string) {
    if (step === 1) {
      setService(answer);
    } else {
      setSize(answer);
      setPageUrl(`${window.location.origin}${window.location.pathname}`);
    }
    goToStep(step + 1);
  }

  function composeEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
    <div id="contact-form" className="contact-form-area" tabIndex={-1} aria-labelledby="contact-form-title" data-scroll-reveal>
      <div className="contact-form-heading">
        <span className="contact-form-mark"><Mail size={21} aria-hidden="true" /></span>
        <h3 id="contact-form-title">Tell me about your project</h3>
      </div>
      <div className="contact-fields">
        <div className="contact-progress">
          <span id="contact-progress">{step <= 3 ? `Step ${step} of 3` : "All steps complete"}</span>
          <span className="contact-progress-dots" aria-hidden="true">
            {[1, 2, 3].map(index => (
              <span key={index} data-state={index < step ? "complete" : index === step ? "current" : undefined} />
            ))}
          </span>
        </div>
        <div className="contact-step" key={step}>
          <h4 className="contact-question" ref={heading} tabIndex={-1} aria-describedby="contact-progress">
            {step === 1 ? "What do you need?" : step === 2 ? "How big is the project?" : step === 3 ? "What’s your WhatsApp number?" : "Your draft is ready"}
          </h4>
          {step < 3 && (
            <div className="contact-options">
              {answers.map(answer => (
                <button key={answer} type="button" className="contact-field" aria-pressed={selected === answer} onClick={() => choose(answer)}>
                  {answer}
                </button>
              ))}
            </div>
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
              <a href="/privacy" className="contact-privacy">Privacy policy</a>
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
