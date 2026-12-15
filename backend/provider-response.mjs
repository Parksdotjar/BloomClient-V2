// Limit decoded bytes as well as declared length. Do not retain a failed
// provider's response or include any of its payload in diagnostics.
export async function readProviderText(response, limit) {
  if (!response.body || Number(response.headers.get("content-length")) > limit) {
    await response.body?.cancel().catch(() => {});
    throw new Error("Invalid provider response size");
  }
  const chunks = [];
  let bytes = 0;
  for await (const chunk of response.body) {
    bytes += chunk.byteLength;
    if (bytes > limit) throw new Error("Invalid provider response size");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, bytes).toString("utf8").replace(/^\uFEFF/, "");
}

export async function readProviderJson(response, limit) {
  const text = await readProviderText(response, limit);
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("Invalid provider response");
  }
}
