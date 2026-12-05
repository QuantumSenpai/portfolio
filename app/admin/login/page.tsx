import { cmsAuth, hasOwnerSession } from "@/lib/cms/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LoginForm } from "../admin-ui";
import Image from "next/image";

export default async function Login() {
  const configured = Boolean(cmsAuth());
  if (configured && await hasOwnerSession(await headers())) redirect("/admin");
  return <main className="admin-login">
    <div className="admin-login-form">
      <h1>Sign in to Kisu Studio</h1>
      <p>Manage your portfolio, projects, and gallery.</p>
      {configured ? <LoginForm /> : <p role="status">CMS sign-in is unavailable. Try again when the service is online.</p>}
    </div>
    <div className="admin-login-art" aria-hidden="true">
      <Image src="/kyzenn.svg" width={152} height={152} alt="" priority />
    </div>
  </main>;
}
