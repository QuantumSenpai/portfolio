import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import sharp from "sharp";

export const maxImageBytes = 4 * 1024 * 1024;
let client: S3Client | undefined;

function storage() {
  const endpoint = process.env.CMS_S3_ENDPOINT;
  const region = process.env.CMS_S3_REGION;
  const accessKeyId = process.env.CMS_S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.CMS_S3_SECRET_ACCESS_KEY;
  const Bucket = process.env.CMS_S3_BUCKET;
  if (!endpoint || !region || !accessKeyId || !secretAccessKey || !Bucket) throw new Error("Image storage is unavailable.");
  const url = new URL(endpoint);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))) {
    throw new Error("Image storage must use HTTPS outside loopback.");
  }
  client ??= new S3Client({
    endpoint, region, forcePathStyle: true, credentials: { accessKeyId, secretAccessKey },
    requestChecksumCalculation: "WHEN_REQUIRED", responseChecksumValidation: "WHEN_REQUIRED",
  });
  return { client, Bucket };
}

export function hasS3Storage() {
  return Boolean(process.env.CMS_S3_ENDPOINT && process.env.CMS_S3_REGION && process.env.CMS_S3_ACCESS_KEY_ID
    && process.env.CMS_S3_SECRET_ACCESS_KEY && process.env.CMS_S3_BUCKET);
}

export async function normalizeUpload(bytes: ArrayBuffer) {
  if (!bytes.byteLength || bytes.byteLength > maxImageBytes) throw new Error("Choose a JPEG, PNG, WebP or AVIF image under 4 MB.");
  const source = sharp(Buffer.from(bytes), { limitInputPixels: 24000000, failOn: "warning" });
  const metadata = await source.metadata().catch(() => null);
  if (!metadata?.format || !["jpeg", "png", "webp", "heif"].includes(metadata.format) || (metadata.pages ?? 1) > 1 || (metadata.format === "heif" && metadata.compression !== "av1")) {
    throw new Error("Choose a supported still image.");
  }
  const output = await source.rotate().resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 }).toBuffer({ resolveWithObject: true });
  return { bytes: output.data, width: output.info.width, height: output.info.height };
}

export async function putImage(Key: string, Body: Buffer) {
  const { client, Bucket } = storage();
  await client.send(new PutObjectCommand({ Bucket, Key, Body, ContentType: "image/webp" }));
}

export async function removeImage(Key: string) {
  const { client, Bucket } = storage();
  await client.send(new DeleteObjectCommand({ Bucket, Key }));
}

export async function readImage(Key: string) {
  const { client, Bucket } = storage();
  return client.send(new GetObjectCommand({ Bucket, Key }));
}
