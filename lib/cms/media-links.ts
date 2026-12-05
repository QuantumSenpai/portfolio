import { readLimitedBody } from "../request-body";
import { maxImageBytes } from "./storage";
import { cloudinaryVariant } from "../cloudinary-image";
import sharp from "sharp";

function httpsUrl(input: string) {
  if (input.length > 1000) return null;
  try {
    const url = new URL(input);
    return url.protocol === "https:" && !url.port && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

export function driveFile(input: string) {
  const url = httpsUrl(input);
  if (url?.hostname !== "drive.google.com") return null;
  const id = url.pathname.match(/^\/file\/d\/([\w-]+)(?:\/(?:view|preview|edit))?\/?$/)?.[1]
    ?? (["/open", "/uc"].includes(url.pathname) ? url.searchParams.get("id") : null);
  const key = url.searchParams.get("resourcekey");
  if (!id || !/^[\w-]{10,160}$/.test(id) || (key && !/^[\w-]{1,160}$/.test(key))) return null;

  const view = new URL(`https://drive.google.com/file/d/${id}/view`);
  const download = new URL("https://drive.usercontent.google.com/download");
  download.searchParams.set("id", id);
  download.searchParams.set("export", "download");
  download.searchParams.set("confirm", "t");
  if (key) {
    view.searchParams.set("resourcekey", key);
    download.searchParams.set("resourcekey", key);
  }
  return { view: view.href, download };
}

export async function importImage(input: string) {
  const cloudinary = httpsUrl(input);
  const drive = driveFile(input);
  const source = drive?.download ?? (
    cloudinary?.hostname === "res.cloudinary.com" && /^\/[\w-]+\/image\/upload\/.+/.test(cloudinary.pathname)
      ? cloudinary : null
  );
  if (!source) return null;
  return downloadImage(source);
}

async function downloadImage(source: string | URL) {
  const response = await fetch(source, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10_000) });
  if (!response.ok || !response.headers.get("content-type")?.match(/^(image\/|application\/octet-stream)/i)) {
    await response.body?.cancel();
    return null;
  }
  return readLimitedBody(response, maxImageBytes);
}

export async function cloudinaryImageDimensions(source: string) {
  const bytes = await downloadImage(cloudinaryVariant(source, 1200, "webp"));
  if (!bytes?.byteLength) return null;
  const { format, width, height, pages } = await sharp(Buffer.from(bytes)).metadata();
  return format === "webp" && width && height && (pages ?? 1) === 1 ? { width, height } : null;
}
