export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { apiKey, idea, subgenre, tone, aspectRatio, shotCount = 5 } = req.body || {};
    const key = apiKey || process.env.GEMINI_API_KEY;
    if (!key) {
      return res.status(400).json({ error: 'กรุณาใส่ Gemini API Key ในหน้าตั้งค่าก่อน' });
    }

    const prompt = `You are an award-winning Thai horror film director and screenwriter (like Banjong Pisanthanakun / A24 folk horror).
Create a complete, chilling Thai horror short film script and storyboard breakdown based on:
- User Idea: ${idea}
- Subgenre: ${subgenre}
- Tone: ${tone}
- Aspect Ratio: ${aspectRatio}
- Number of Shots: ${shotCount}

Return ONLY valid JSON matching this exact schema (no markdown fences):
{
  "title": "ชื่อเรื่องภาษาไทยสั้นๆ หลอนๆ",
  "englishTitle": "Short English Title",
  "logline": "เรื่องย่อภาษาไทย 1-2 ประโยค",
  "styleBible": "Consistent English visual style guide for all shots (lighting, film stock, color palette, atmosphere)",
  "shots": [
    {
      "title": "ชื่อช็อตสั้นๆ ภาษาไทย",
      "narration": "บทบรรยายภาษาไทยสั้นกระชับ ชวนขนลุก (อ่านจบใน 4-5 วินาที)",
      "imagePrompt": "Detailed English cinematic prompt for AI image generator, matching styleBible, photorealistic 35mm film grain, no text",
      "videoPrompt": "English camera movement and subtle eerie motion instructions for Image-to-Video AI",
      "sfxNote": "คำแนะนำเสียงประกอบภาษาไทย เช่น เสียงซอด้วงแผ่วเบา เสียงลม",
      "cameraMotion": "zoom-in | zoom-out | pan-left | pan-right | flash-shock | handheld",
      "duration": 5
    }
  ]
}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.85 },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || 'Gemini API request failed',
      });
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    return res.status(200).json(JSON.parse(cleaned));
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Internal server error' });
  }
}
