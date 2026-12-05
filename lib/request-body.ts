export async function readLimitedBody(request: Pick<Request, "headers" | "body">, limit: number): Promise<ArrayBuffer | null> {
  if (Number(request.headers.get("content-length")) > limit) return null;
  const reader = request.body?.getReader();
  if (!reader) return new ArrayBuffer(0);

  const body = new Uint8Array(limit);
  let size = 0;
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) return body.buffer.slice(0, size);
      if (chunk.value.byteLength > limit - size) {
        void reader.cancel().catch(() => {});
        return null;
      }
      body.set(chunk.value, size);
      size += chunk.value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
}
