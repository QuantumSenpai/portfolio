"use client";

import { useState, type FormEvent } from "react";
import { useFormStatus } from "react-dom";
import { createAuthClient } from "better-auth/react";
import { Eye, EyeOff } from "lucide-react";

const auth = createAuthClient();

export function Submit({ children, intent, className = "button primary", pendingLabel = "Saving…", label }: { children: React.ReactNode; intent?: string; className?: string; pendingLabel?: string; label?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} type="submit" name={intent ? "intent" : undefined} value={intent} disabled={pending} aria-label={label} aria-busy={pending || undefined}>{pending ? pendingLabel : children}</button>;
}

export function LoginForm() {
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const result = await auth.signIn.email({ email: String(form.get("email")).trim().toLowerCase(), password: String(form.get("password")) });
      if (!result.error) {
        window.location.replace("/admin");
        return;
      }
      if (result.error.status === 429) setMessage("Too many attempts. Wait a minute and try again.");
      else if (result.error.status >= 500) setMessage("Sign-in is temporarily unavailable. Try again.");
      else setMessage("Email or password is incorrect.");
    } catch {
      setMessage("Sign-in is unavailable. Try again.");
    }
    setPending(false);
  }
  return <form className="admin-form" method="post" onSubmit={login}>
    <label>Email<input name="email" type="email" autoComplete="username" required /></label>
    <div className="admin-password">
      <label htmlFor="cms-password">Password</label>
      <div className="admin-password-field">
        <input id="cms-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required />
        <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} aria-controls="cms-password"
          onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}</button>
      </div>
    </div>
    {message && <p role="alert">{message}</p>}
    <button className="button primary" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
  </form>;
}

export function SignOut() {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function signOut() {
    setPending(true);
    try {
      const result = await auth.signOut();
      if (result.error) setMessage("Sign-out failed. Try again.");
      else window.location.replace("/admin/login");
    } catch {
      setMessage("Sign-out failed. Try again.");
    } finally {
      setPending(false);
    }
  }
  return <><button className="button secondary" disabled={pending} onClick={signOut}>{pending ? "Signing out…" : "Sign out"}</button>{message && <p role="alert">{message}</p>}</>;
}
