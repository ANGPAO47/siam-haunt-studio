/**
 * Local API middleware for Siam Haunt Studio.
 * Proxies BYOK requests to Google Gemini, fal.ai, and ElevenLabs
 * so the browser never hits CORS restrictions.
 */

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 25 * 1024 * 1024) {
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

export function siamHauntApiPlugin() {
  return {
    name: 'siam-haunt-api-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) {
          return next();
        }

        if (req.method !== 'POST') {
          return sendJson(res, 405, { error: 'Method not allowed' });
        }

        try {
          const body = await readJsonBody(req);

          if (req.url === '/api/generate-script') {
            return await handleGenerateScript(body, res);
          }
          if (req.url === '/api/generate-image') {
            return await handleGenerateImage(body, res);
          }
          if (req.url === '/api/generate-video') {
            return await handleGenerateVideo(body, res);
          }
          if (req.url === '/api/generate-voice') {
            return await handleGenerateVoice(body, res);
          }

          return sendJson(res, 404, { error: 'API route not found' });
        } catch (err) {
          console.error('[API Error]', err);
          return sendJson(res, 500, {
            error: err?.message || 'Internal server error',
          });
        }
      });
    },
  };
}

async function handleGenerateScript(body, res) {
  const { apiKey, idea, subgenre, tone, aspectRatio, shotCount = 5 } = body;
  if (!apiKey) {
    return sendJson(res, 400, { error: 'กรุณาใส่ Gemini API Key ในหน้าตั้งค่าก่อน' });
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

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.85,
      },
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    return sendJson(res, response.status, {
      error: data?.error?.message || 'Gemini API request failed',
    });
  }

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  const parsed = JSON.parse(cleaned);
  return sendJson(res, 200, parsed);
}

async function handleGenerateImage(body, res) {
  const { falKey, geminiKey, prompt, aspectRatio = '16:9' } = body;

  if (falKey) {
    const imageSize = aspectRatio === '9:16' ? 'portrait_16_9' : 'landscape_16_9';
    const response = await fetch('https://fal.run/fal-ai/flux/schnell', {
      method: 'POST',
      headers: {
        Authorization: `Key ${falKey}`,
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
      return sendJson(res, response.status, {
        error: data?.detail || data?.message || 'fal.ai image generation failed',
      });
    }

    const imageUrl = data?.images?.[0]?.url;
    if (!imageUrl) {
      return sendJson(res, 500, { error: 'No image URL returned from fal.ai' });
    }
    return sendJson(res, 200, { imageUrl, provider: 'fal.ai Flux' });
  }

  if (geminiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${encodeURIComponent(geminiKey)}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        instances: [{ prompt }],
        parameters: {
          sampleCount: 1,
          aspectRatio: aspectRatio === '9:16' ? '9:16' : '16:9',
        },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return sendJson(res, response.status, {
        error: data?.error?.message || 'Gemini Imagen generation failed',
      });
    }

    const b64 = data?.predictions?.[0]?.bytesBase64Encoded;
    if (!b64) {
      return sendJson(res, 500, { error: 'No image data returned from Imagen' });
    }
    return sendJson(res, 200, {
      imageUrl: `data:image/jpeg;base64,${b64}`,
      provider: 'Gemini Imagen',
    });
  }

  return sendJson(res, 400, {
    error: 'กรุณาใส่ fal.ai API Key หรือ Gemini API Key ในหน้าตั้งค่าก่อน',
  });
}

async function handleGenerateVideo(body, res) {
  const { falKey, imageUrl, prompt, duration = '5' } = body;
  if (!falKey) {
    return sendJson(res, 400, {
      error: 'การเจนวิดีโอต้องใช้ fal.ai API Key (รองรับ Kling Image-to-Video)',
    });
  }
  if (!imageUrl || imageUrl.startsWith('/demo/')) {
    return sendJson(res, 400, {
      error: 'กรุณาเจนภาพผ่าน API หรือใช้ URL ภาพออนไลน์ก่อนแปลงเป็นวิดีโอ AI',
    });
  }

  const response = await fetch(
    'https://fal.run/fal-ai/kling-video/v1.6/standard/image-to-video',
    {
      method: 'POST',
      headers: {
        Authorization: `Key ${falKey}`,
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
    return sendJson(res, response.status, {
      error: data?.detail || data?.message || 'fal.ai video generation failed',
    });
  }

  const videoUrl = data?.video?.url;
  if (!videoUrl) {
    return sendJson(res, 500, { error: 'No video URL returned from fal.ai' });
  }
  return sendJson(res, 200, { videoUrl, provider: 'fal.ai Kling' });
}

async function handleGenerateVoice(body, res) {
  const { elevenLabsKey, text, voiceId = 'pNInz6obpgDQGcFmaJgB' } = body;
  if (!elevenLabsKey) {
    return sendJson(res, 400, {
      error: 'กรุณาใส่ ElevenLabs API Key ในหน้าตั้งค่าก่อน',
    });
  }

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': elevenLabsKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.45,
          similarity_boost: 0.75,
          style: 0.35,
        },
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    return sendJson(res, response.status, {
      error: `ElevenLabs error: ${errText.slice(0, 200)}`,
    });
  }

  const arrayBuffer = await response.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString('base64');
  return sendJson(res, 200, {
    audioUrl: `data:audio/mpeg;base64,${base64}`,
    provider: 'ElevenLabs',
  });
}
