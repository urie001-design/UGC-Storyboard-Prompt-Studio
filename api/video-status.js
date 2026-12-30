export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const { jobId } = req.query || {};
  if (!jobId) return res.status(400).json({ error: "jobId wajib diisi" });

  const statusBase = process.env.VIDEO_STATUS_URL;
  const apiKey = process.env.VIDEO_API_KEY;
  if (!statusBase || !apiKey) {
    return res.status(500).json({ error: "VIDEO_STATUS_URL / VIDEO_API_KEY belum diset di Vercel" });
  }

  try {
    const url = `${statusBase.replace(/\/$/, "")}/${encodeURIComponent(jobId)}`;
    const r = await fetch(url, { headers: { Authorization: `Bearer ${apiKey}` } });
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: data?.error || "Gagal cek status video" });

    return res.status(200).json({
      status: data.status || "processing",
      videoUrl: data.video_url || data.output_url || ""
    });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Kesalahan server" });
  }
}
