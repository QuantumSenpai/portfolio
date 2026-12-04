"use client";

import { useState, type FormEvent } from "react";
import { useFormStatus } from "react-dom";
import { createAuthClient } from "better-auth/react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

const auth = createAuthClient();

export function Submit({ children, intent, className = "button primary" }: { children: React.ReactNode; intent?: string; className?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} type="submit" name={intent ? "intent" : undefined} value={intent} disabled={pending}>{pending ? "Working…" : children}</button>;
}

export function LoginForm() {
  const router = useRouter();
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
      const result = await auth.signIn.email({ email: String(form.get("email")).trim(), password: String(form.get("password")) });
      if (!result.error) {
        router.replace("/admin");
        router.refresh();
        return;
      }
      setMessage(result.error.status === 429 ? "Too many attempts. Wait a minute and try again." : "Email or password is incorrect.");
    } catch {
      setMessage("Sign-in is unavailable. Try again.");
    } finally {
      setPending(false);
    }
  }
  return <form className="admin-form" method="post" onSubmit={login}>
    <label>Email<input name="email" type="email" autoComplete="username" required /></label>
    <div className="admin-password">
      <label htmlFor="cms-password">Password</label>
      <div className="admin-password-field">
        <input id="cms-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required />
        <button type="button" aria-label="Show password" aria-pressed={showPassword} aria-controls="cms-password"
          onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}</button>
      </div>
    </div>
    {message && <p role="alert">{message}</p>}
    <button className="button primary" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
  </form>;
}

export function SignOut() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function signOut() {
    setPending(true);
    try {
      const result = await auth.signOut();
      if (result.error) setMessage("Sign-out failed. Try again.");
      else { router.replace("/admin/login"); router.refresh(); }
    } catch {
      setMessage("Sign-out failed. Try again.");
    } finally {
      setPending(false);
    }
  }
  return <><button className="button secondary" disabled={pending} onClick={signOut}>{pending ? "Signing out…" : "Sign out"}</button>{message && <p role="alert">{message}</p>}</>;
}
