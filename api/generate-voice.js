function pcmToWavBase64(pcmBase64, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const pcmBuf = Buffer.from(pcmBase64, 'base64');
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuf.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuf.length, 40);

  return Buffer.concat([header, pcmBuf]).toString('base64');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      elevenLabsKey,
      geminiKey,
      text,
      voiceId = 'pNInz6obpgDQGcFmaJgB',
    } = req.body || {};

    const eKey = elevenLabsKey || process.env.ELEVENLABS_API_KEY;
    const gKey = geminiKey || process.env.GEMINI_API_KEY;

    // 1. ElevenLabs if key provided
    if (eKey) {
      const response = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
        {
          method: 'POST',
          headers: {
            'xi-api-key': eKey,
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
    }

    // 2. Gemini 2.5 Flash TTS (works with just GEMINI_API_KEY!)
    if (gKey) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(gKey)}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `อ่านข้อความต่อไปนี้เป็นภาษาไทยด้วยน้ำเสียงทุ้มต่ำ ช้าๆ ชวนขนลุก แบบผู้เล่าเรื่องผีไทยในภาพยนตร์สยองขวัญ:\n${text}`,
                },
              ],
            },
          ],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Charon' },
              },
            },
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        return res.status(response.status).json({
          error: data?.error?.message || 'Gemini TTS generation failed',
        });
      }

      const inline = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!inline?.data) {
        return res.status(500).json({ error: 'No audio returned from Gemini TTS' });
      }

      const mime = inline.mimeType || '';
      if (mime.includes('wav') || mime.includes('mpeg') || mime.includes('mp3')) {
        return res.status(200).json({
          audioUrl: `data:${mime};base64,${inline.data}`,
          provider: 'Gemini TTS',
        });
      }

      const wavB64 = pcmToWavBase64(inline.data, 24000, 1, 16);
      return res.status(200).json({
        audioUrl: `data:audio/wav;base64,${wavB64}`,
        provider: 'Gemini TTS',
      });
    }

    return res.status(400).json({
      error: 'กรุณาใส่ Gemini API Key หรือ ElevenLabs API Key ในหน้าตั้งค่าก่อน',
    });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Internal server error' });
  }
}
