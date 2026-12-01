export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { falKey, imageUrl, prompt, duration = '5' } = req.body || {};
    const fKey = falKey || process.env.FAL_KEY;
    if (!fKey) {
      return res.status(400).json({
        error: 'การเจนวิดีโอต้องใช้ fal.ai API Key (รองรับ Kling Image-to-Video)',
      });
    }
    if (!imageUrl || imageUrl.startsWith('/demo/')) {
      return res.status(400).json({
        error: 'กรุณาเจนภาพผ่าน API หรือใช้ URL ภาพออนไลน์ก่อนแปลงเป็นวิดีโอ AI',
      });
    }

    const response = await fetch(
      'https://fal.run/fal-ai/kling-video/v1.6/standard/image-to-video',
      {
        method: 'POST',
        headers: {
          Authorization: `Key ${fKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          image_url: imageUrl,
          duration: String(duration === '10' ? '10' : '5'),
        }),
      }
    );
    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.detail || data?.message || 'fal.ai video generation failed',
      });
    }
    return res.status(200).json({ videoUrl: data?.video?.url, provider: 'fal.ai Kling' });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Internal server error' });
  }
}
