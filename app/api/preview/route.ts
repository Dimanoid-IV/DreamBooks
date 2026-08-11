type ImageResult = { data?: Array<{ b64_json?: string }> };

async function generateImage(apiKey: string, file: File, prompt: string) {
  const form = new FormData();
  form.set("model", "gpt-image-2");
  form.set("image", file, file.name || "portrait.jpg");
  form.set("prompt", prompt);
  form.set("size", "1024x1024");
  form.set("quality", "low");
  form.set("output_format", "webp");
  form.set("output_compression", "70");
  const response = await fetch("https://api.openai.com/v1/images/edits", {
    method: "POST",
    headers: { authorization: `Bearer ${apiKey}` },
    body: form,
  });
  if (!response.ok) throw new Error(`openai_${response.status}`);
  const result = await response.json() as ImageResult;
  const encoded = result.data?.[0]?.b64_json;
  if (!encoded) throw new Error("openai_empty_image");
  return `data:image/webp;base64,${encoded}`;
}

export async function POST(request: Request) {
  const form = await request.formData();
  const file = form.get("photo");
  const childName = String(form.get("childName") || "").slice(0, 80);
  const age = String(form.get("age") || "5").slice(0, 3);
  const theme = String(form.get("theme") || "forest").slice(0, 80);
  if (!(file instanceof File) || !file.type.startsWith("image/") || file.size > 10_000_000) {
    return Response.json({ error: "invalid_photo" }, { status: 400 });
  }
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return Response.json({ mode: "demo", ready: true });
  const identity = `Use the uploaded portrait only as the identity reference for ${childName || "the child"}, age ${age}. Keep the child recognizably consistent while rendering a safe, joyful, age-appropriate fictional character. Theme: ${theme}. No text, no logo, no watermark.`;
  try {
    const [coverUrl, pageUrl] = await Promise.all([
      generateImage(apiKey, file, `${identity} Create a polished full-color square children's coloring-book cover illustration with clean composition and room for a title to be added later.`),
      generateImage(apiKey, file, `${identity} Create one square black-and-white coloring-book interior page: bold clean outlines, large closed shapes, white background, no gray shading, suitable for ages 3–9.`),
    ]);
    return Response.json({ mode: "live", ready: true, previewId: crypto.randomUUID(), coverUrl, pageUrl });
  } catch (error) {
    return Response.json({ error: "preview_generation_failed", detail: error instanceof Error ? error.message : "unknown" }, { status: 502 });
  }
}
