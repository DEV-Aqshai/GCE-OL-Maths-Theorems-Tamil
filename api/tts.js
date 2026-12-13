export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const text = String(req.query.text || "").trim();
  if (!text || text.length > 180) {
    return res.status(400).json({ error: "Text must be between 1 and 180 characters." });
  }

  const upstreamUrl = new URL("https://translate.google.com/translate_tts");
  upstreamUrl.searchParams.set("ie", "UTF-8");
  upstreamUrl.searchParams.set("client", "tw-ob");
  upstreamUrl.searchParams.set("tl", "ta");
  upstreamUrl.searchParams.set("q", text);

  try {
    const upstream = await fetch(upstreamUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        "Referer": "https://translate.google.com/"
      }
    });

    if (!upstream.ok) {
      return res.status(502).json({ error: "Tamil voice provider returned an error." });
    }

    const audio = Buffer.from(await upstream.arrayBuffer());
    if (!audio.length) {
      return res.status(502).json({ error: "Tamil voice provider returned empty audio." });
    }

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", String(audio.length));
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
    return res.status(200).send(audio);
  } catch {
    return res.status(502).json({ error: "Tamil voice provider is temporarily unavailable." });
  }
}
