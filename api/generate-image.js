export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { falKey, geminiKey, prompt, aspectRatio = '16:9' } = req.body || {};
    const fKey = falKey || process.env.FAL_KEY;
    const gKey = geminiKey || process.env.GEMINI_API_KEY;

    if (fKey) {
      const imageSize = aspectRatio === '9:16' ? 'portrait_16_9' : 'landscape_16_9';
      const response = await fetch('https://fal.run/fal-ai/flux/schnell', {
        method: 'POST',
        headers: {
          Authorization: `Key ${fKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          image_size: imageSize,
          num_inference_steps: 4,
          num_images: 1,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        return res.status(response.status).json({
          error: data?.detail || data?.message || 'fal.ai image generation failed',
        });
      }
      return res.status(200).json({ imageUrl: data?.images?.[0]?.url, provider: 'fal.ai Flux' });
    }

    if (gKey) {
      // Try Gemini 2.5 Flash Image first (works on Gemini API without separate Imagen billing)
      const flashUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${encodeURIComponent(gKey)}`;
      const flashRes = await fetch(flashUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Generate a ${aspectRatio} widescreen cinematic film still: ${prompt}`,
                },
              ],
            },
          ],
          generationConfig: {
            responseModalities: ['IMAGE'],
          },
        }),
      });

      if (flashRes.ok) {
        const flashData = await flashRes.json();
        const parts = flashData?.candidates?.[0]?.content?.parts || [];
        const imgPart = parts.find((p) => p.inlineData?.data);
        if (imgPart) {
          const mime = imgPart.inlineData.mimeType || 'image/png';
          return res.status(200).json({
            imageUrl: `data:${mime};base64,${imgPart.inlineData.data}`,
            provider: 'Gemini Flash Image',
          });
        }
      }

      // Fallback to Imagen 3
      const url = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${encodeURIComponent(gKey)}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instances: [{ prompt }],
          parameters: { sampleCount: 1, aspectRatio: aspectRatio === '9:16' ? '9:16' : '16:9' },
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        return res.status(response.status).json({
          error: data?.error?.message || 'Gemini image generation failed',
        });
      }
      const b64 = data?.predictions?.[0]?.bytesBase64Encoded;
      return res.status(200).json({
        imageUrl: `data:image/jpeg;base64,${b64}`,
        provider: 'Gemini Imagen',
      });
    }

    return res.status(400).json({
      error: 'กรุณาใส่ Gemini API Key หรือ fal.ai API Key ในหน้าตั้งค่าก่อน',
    });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Internal server error' });
  }
}
