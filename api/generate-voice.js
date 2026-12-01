export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { elevenLabsKey, text, voiceId = 'pNInz6obpgDQGcFmaJgB' } = req.body || {};
    const key = elevenLabsKey || process.env.ELEVENLABS_API_KEY;
    if (!key) {
      return res.status(400).json({
        error: 'กรุณาใส่ ElevenLabs API Key ในหน้าตั้งค่าก่อน',
      });
    }

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': key,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: { stability: 0.45, similarity_boost: 0.75, style: 0.35 },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({
        error: `ElevenLabs error: ${errText.slice(0, 200)}`,
      });
    }

    const arrayBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    return res.status(200).json({
      audioUrl: `data:audio/mpeg;base64,${base64}`,
      provider: 'ElevenLabs',
    });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Internal server error' });
  }
}
