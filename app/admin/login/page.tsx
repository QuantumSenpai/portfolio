import { cmsAuth, studioSession } from "@/lib/cms/auth";
import { redirect } from "next/navigation";
import { LoginForm } from "../admin-ui";
import Image from "next/image";

export default async function Login() {
  const configured = Boolean(cmsAuth());
  if (configured && await studioSession()) redirect("/admin");
  return <main className="admin-login">
    <div className="admin-login-form">
      <h1>Sign in</h1>
      {configured ? <LoginForm /> : <p role="status">Sign-in is temporarily unavailable.</p>}
    </div>
    <div className="admin-login-art" aria-hidden="true">
      <Image src="/kyzenn.svg" width={152} height={152} alt="" priority />
    </div>
  </main>;
}
