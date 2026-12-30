export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { prompt, aspectRatio = "9:16", imageUrl = "" } = req.body || {};
  if (!prompt) {
    return res.status(400).json({ error: "Prompt wajib diisi" });
  }

  const apiUrl = process.env.VIDEO_API_URL;
  const apiKey = process.env.VIDEO_API_KEY;
  if (!apiUrl || !apiKey) {
    return res.status(500).json({ error: "VIDEO_API_URL / VIDEO_API_KEY belum diset di Vercel" });
  }

  try {
    const upstream = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        prompt,
        aspect_ratio: aspectRatio,
        image_url: imageUrl || undefined
      })
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: data?.error || "Gagal membuat job video" });
    }

    return res.status(200).json({
      jobId: data.id || data.job_id,
      status: data.status || "queued"
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Kesalahan server" });
  }
}
