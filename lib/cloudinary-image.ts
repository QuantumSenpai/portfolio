import type { ImageLoader } from "next/image";

const delivery = /^https:\/\/res\.cloudinary\.com\/([\w-]+)\/image\/upload\/(.+)$/;
const publicId = /^[\w.% -]+(?:\/[\w.% -]+)*$/;

export function cloudinaryImageSource(input: string) {
  if (input.length > 1000) return null;
  try {
    const url = new URL(input);
    const match = delivery.exec(`${url.origin}${url.pathname}`);
    if (!match || url.username || url.password) return null;
    const [, cloud, path] = match;
    const version = path.search(/(?:^|\/)v\d+\//);
    const id = version < 0 ? path : path.slice(version).replace(/^\//, "");
    if (!publicId.test(id) || id.split("/").some(part => /^\.{1,2}$|%2f|%5c/i.test(part))) return null;
    return `https://res.cloudinary.com/${cloud}/image/upload/${id}`;
  } catch {
    return null;
  }
}

export function cloudinaryVariant(src: string, width: number, format = "auto") {
  return src.replace("/image/upload/", `/image/upload/c_limit,h_2400,w_${width}/q_auto/f_${format}/`);
}

export const cloudinaryImageLoader: ImageLoader = ({ src, width }) => cloudinaryVariant(src, Math.min(width, 2400));
