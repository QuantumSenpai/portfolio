import { cmsAuth, hasOwnerSession } from "@/lib/cms/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LoginForm } from "../admin-ui";

export default async function Login() {
  const configured = Boolean(cmsAuth());
  if (configured && await hasOwnerSession(await headers())) redirect("/admin");
  return <main className="admin-login">
    <h1>Owner sign-in</h1>
    {configured ? <LoginForm /> : <p>CMS sign-in is unavailable. Configure the database and owner credentials for this checkout.</p>}
  </main>;
}
