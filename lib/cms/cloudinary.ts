import { createHash } from "node:crypto";

function credentials() {
  const name = process.env.CMS_CLOUDINARY_CLOUD_NAME;
  const key = process.env.CMS_CLOUDINARY_API_KEY;
  const secret = process.env.CMS_CLOUDINARY_API_SECRET;
  if (!name || !/^[\w-]+$/.test(name) || !key || !secret) return null;
  return { endpoint: `https://api.cloudinary.com/v1_1/${name}/image`, key, secret };
}

export const hasCloudinaryStorage = () => Boolean(credentials());

async function request(action: string, params: Record<string, string>, file?: Blob) {
  const config = credentials();
  if (!config) throw new Error("Cloudinary storage is unavailable.");
  const fields = new URLSearchParams({ ...params, timestamp: String(Math.floor(Date.now() / 1000)) });
  fields.sort();
  const ordered = [...fields].map(([name, value]) => `${name}=${value}`).join("&");
  fields.set("signature", createHash("sha256").update(ordered + config.secret).digest("hex"));
  fields.set("api_key", config.key);
  const body = new FormData();
  fields.forEach((value, name) => body.set(name, value));
  if (file) body.set("file", file, "asset.webp");
  const download = action === "download";
  const response = await fetch(`${config.endpoint}/${action}${download ? `?${fields}` : ""}`, {
    ...(download ? {} : { method: "POST", body }),
    redirect: "error", cache: "no-store", signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error("Cloudinary request failed.");
  }
  return response;
}

export async function putCloudinaryImage(publicId: string, bytes: Buffer) {
  const file = new Blob([new Uint8Array(bytes)], { type: "image/webp" });
  const response = await request("upload", { public_id: publicId, type: "authenticated", overwrite: "false", format: "webp" }, file);
  await response.body?.cancel();
}

export async function removeCloudinaryImage(publicId: string) {
  const response = await request("destroy", { public_id: publicId, type: "authenticated" });
  await response.body?.cancel();
}

export async function readCloudinaryImage(publicId: string) {
  const response = await request("download", {
    public_id: publicId, type: "authenticated", format: "webp",
    expires_at: String(Math.floor(Date.now() / 1000) + 60),
  });
  return response.body;
}
