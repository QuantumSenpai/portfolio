"use client";

import { useState, type ReactNode } from "react";
import { AnimatedDetails } from "@/components/animated-details";
import { Submit } from "./admin-ui";

const uploadLimit = 4 * 1024 * 1024;
const supportedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const photoTypes = "image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,.heic,.heif";

export async function preparePhoto(file: File) {
  if (file.size <= uploadLimit && supportedTypes.includes(file.type)) return file;

  const url = URL.createObjectURL(file);
  try {
    const photo = new Image();
    photo.src = url;
    await photo.decode();
    const scale = Math.min(1, 1800 / Math.max(photo.naturalWidth, photo.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(photo.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(photo.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image preparation is unavailable");
    context.drawImage(photo, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/webp", .84));
    if (!blob || blob.size > uploadLimit) throw new Error("Image exceeds the upload limit");
    const extension = blob.type === "image/webp" ? "webp" : "png";
    return new File([blob], `photo.${extension}`, { type: blob.type });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ImageUpload({ action, revision, children }: {
  action: (form: FormData) => Promise<void>;
  revision: number;
  children?: ReactNode;
}) {
  const [message, setMessage] = useState("");

  return <form className="admin-form admin-upload" action={async form => {
    setMessage("");
    const file = form.get("image");
    const link = String(form.get("imageUrl") ?? "").trim();
    if ((file instanceof File && file.size > 0) === Boolean(link)) {
      setMessage("Choose a photo or enter an image link.");
      return;
    }
    if (file instanceof File && file.size > 0) {
      try {
        form.set("image", await preparePhoto(file));
      } catch {
        setMessage("This photo couldn't be prepared. Choose a JPEG, PNG, WebP or AVIF image.");
        return;
      }
    }
    await action(form);
  }}>
    <input type="hidden" name="revision" value={revision} />
    <label>Photo library<input name="image" type="file" accept={photoTypes} /></label>
    <AnimatedDetails className="admin-disclosure" summary="Image options">
      <div className="admin-form">
        <label>Image link <small>Public Cloudinary or Google Drive URL.</small><input name="imageUrl" type="url" maxLength={1000} /></label>
        {children}
        <label>Alt text<input name="alt" maxLength={180} /></label>
        <label>Caption<input name="caption" maxLength={320} /></label>
      </div>
    </AnimatedDetails>
    {message && <p role="alert">{message}</p>}
    <Submit pendingLabel="Uploading…">Upload photo</Submit>
  </form>;
}
