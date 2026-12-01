import {
  ArrowRight,
  Copy,
  Film,
  Image as ImageIcon,
  Loader2,
  Mic,
  Plus,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import { CAMERA_MOTIONS } from '../data/presets';
import { horrorAudio } from '../utils/horrorAudio';

export function StoryboardStudio({
  project,
  onUpdateProject,
  apiKeys,
  onNextStage,
  onNotify,
}) {
  const [busyMap, setBusyMap] = useState({});

  function setShotBusy(shotId, task) {
    setBusyMap((prev) => ({ ...prev, [shotId]: task }));
  }

  function updateShot(shotId, patch) {
    const nextShots = project.shots.map((s) =>
      s.id === shotId ? { ...s, ...patch } : s
    );
    onUpdateProject({ ...project, shots: nextShots });
  }

  function addShot() {
    const idx = project.shots.length + 1;
    const newShot = {
      id: `shot-${Date.now()}`,
      title: `ช็อตที่ ${idx}`,
      narration: 'เสียงกระซิบแผ่วเบาดังขึ้นจากมุมมืดของห้อง...',
      imagePrompt: `${project.styleBible}, dark eerie Thai horror scene, shot ${idx}, no text`,
      videoPrompt: 'Slow ominous camera zoom-in, subtle dust particles drifting in dim light',
      sfxNote: 'เสียงลมแผ่วๆ และเสียงไม้ลั่น',
      cameraMotion: 'zoom-in',
      duration: 5,
      imageUrl: '/demo/shot1.jpg',
      videoUrl: '',
      audioUrl: '',
    };
    onUpdateProject({ ...project, shots: [...project.shots, newShot] });
  }

  function removeShot(shotId) {
    if (project.shots.length <= 1) {
      onNotify('ต้องมีอย่างน้อย 1 ช็อตในโปรเจกต์ครับ', 'error');
      return;
    }
    onUpdateProject({
      ...project,
      shots: project.shots.filter((s) => s.id !== shotId),
    });
  }

  async function handleGenerateImage(shot) {
    if (!apiKeys.falKey && !apiKeys.geminiKey) {
      onNotify(
        'กรุณาใส่ fal.ai Key หรือ Gemini Key ในหน้าตั้งค่า API เพื่อเจนภาพใหม่ (หรือกดปุ่มอัปโหลดไฟล์ภาพของคุณเองได้)',
        'error'
      );
      return;
    }
    setShotBusy(shot.id, 'image');
    try {
      const fullPrompt = `${shot.imagePrompt}. ${project.styleBible}`;
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          falKey: apiKeys.falKey,
          geminiKey: apiKeys.geminiKey,
          prompt: fullPrompt,
          aspectRatio: project.aspectRatio,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'เจนภาพไม่สำเร็จ');
      updateShot(shot.id, { imageUrl: data.imageUrl, videoUrl: '' });
      onNotify(`เจนภาพช็อต "${shot.title}" ด้วย ${data.provider} สำเร็จ!`);
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setShotBusy(shot.id, null);
    }
  }

  async function handleGenerateVideo(shot) {
    if (!apiKeys.falKey) {
      onNotify(
        'การแปลงภาพเป็นวิดีโอ AI (Kling) ต้องใส่ fal.ai API Key ในหน้าตั้งค่าก่อนครับ — แต่ในหน้าตัดต่อระบบมี Motion กล้องอัตโนมัติให้ใช้อยู่แล้ว!',
        'error'
      );
      return;
    }
    setShotBusy(shot.id, 'video');
    try {
      const res = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          falKey: apiKeys.falKey,
          imageUrl: shot.imageUrl,
          prompt: shot.videoPrompt,
          duration: shot.duration >= 8 ? '10' : '5',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'เจนวิดีโอไม่สำเร็จ');
      updateShot(shot.id, { videoUrl: data.videoUrl });
      onNotify(`เจนวิดีโอช็อต "${shot.title}" สำเร็จ!`);
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setShotBusy(shot.id, null);
    }
  }

  async function handleGenerateVoice(shot) {
    if (!shot.narration.trim()) {
      onNotify('กรุณาใส่บทบรรยายก่อนสร้างเสียงพากย์', 'error');
      return;
    }

    if (!apiKeys.elevenLabsKey && !apiKeys.geminiKey) {
      // Preview using browser Thai TTS immediately
      horrorAudio.speakThaiBrowserTTS(shot.narration);
      onNotify(
        'กำลังทดลองอ่านด้วยเสียงภาษาไทยของเบราว์เซอร์ (ใส่ Gemini Key หรือ ElevenLabs Key ในตั้งค่าเพื่อสร้างไฟล์เสียงพากย์สมจริง)'
      );
      return;
    }

    setShotBusy(shot.id, 'voice');
    try {
      const res = await fetch('/api/generate-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          elevenLabsKey: apiKeys.elevenLabsKey,
          geminiKey: apiKeys.geminiKey,
          text: shot.narration,
          voiceId: apiKeys.elevenLabsVoiceId || 'pNInz6obpgDQGcFmaJgB',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'สร้างเสียงพากย์ไม่สำเร็จ');
      updateShot(shot.id, { audioUrl: data.audioUrl });
      horrorAudio.playVoiceoverUrl(data.audioUrl);
      onNotify(`สร้างเสียงพากย์ช็อต "${shot.title}" ด้วย ${data.provider} สำเร็จ!`);
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setShotBusy(shot.id, null);
    }
  }

  function handleFileUpload(shotId, file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (file.type.startsWith('video/')) {
      updateShot(shotId, { videoUrl: url });
      onNotify('อัปโหลดไฟล์วิดีโอเข้าช็อตเรียบร้อยแล้ว');
    } else if (file.type.startsWith('image/')) {
      updateShot(shotId, { imageUrl: url, videoUrl: '' });
      onNotify('อัปโหลดไฟล์ภาพเข้าช็อตเรียบร้อยแล้ว');
    } else if (file.type.startsWith('audio/')) {
      updateShot(shotId, { audioUrl: url });
      onNotify('อัปโหลดไฟล์เสียงพากย์เข้าช็อตเรียบร้อยแล้ว');
    }
  }

  function copyPrompt(text, label) {
    navigator.clipboard.writeText(text);
    onNotify(`คัดลอก ${label} แล้ว`);
  }

  const totalSec = project.shots.reduce((acc, s) => acc + (Number(s.duration) || 5), 0);

  return (
    <section aria-label="สตอรี่บอร์ดและสร้างสื่อด้วย AI">
      <div className="section-heading">
        <div>
          <h2>2. สตอรี่บอร์ด &amp; เจนสื่อทีละช็อต</h2>
          <p>
            ปรับแก้บทบรรยายและ Prompt ได้ทุกช็อต กดเจนภาพ/วิดีโอ/เสียงพากย์ผ่าน AI หรืออัปโหลดไฟล์ที่คุณเจนจากภายนอกมาใส่ได้ทันที
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            id="btn-add-shot"
            type="button"
            className="btn btn-secondary"
            onClick={addShot}
          >
            <Plus size={16} />
            <span>เพิ่มช็อต</span>
          </button>
          <button
            id="btn-go-editor"
            type="button"
            className="btn btn-primary"
            onClick={onNextStage}
          >
            <span>ไปห้องตัดต่อ &amp; Export ({totalSec} วิ)</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <div className="storyboard-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem' }}>
            {project.title}
          </strong>
          <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
            {project.shots.length} SHOTS · {totalSec}s · {project.aspectRatio}
          </span>
        </div>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          ทิป: อัปโหลดไฟล์ `.jpg` / `.png` / `.mp4` / `.mp3` จาก Midjourney, Kling หรือ Suno มาใส่ในแต่ละช็อตได้โดยตรง
        </span>
      </div>

      <div className="storyboard-grid">
        {project.shots.map((shot, index) => {
          const busy = busyMap[shot.id];
          return (
            <article key={shot.id} className="shot-card">
              {/* Left Column: Preview & AI Gen Controls */}
              <div className="shot-media-col">
                <div className="shot-frame">
                  {shot.videoUrl ? (
                    <video src={shot.videoUrl} muted loop autoPlay playsInline />
                  ) : (
                    <img src={shot.imageUrl} alt={shot.title} />
                  )}
                  <span className="shot-badge">
                    SHOT {String(index + 1).padStart(2, '0')} · {shot.duration}s
                  </span>
                  {shot.videoUrl && <span className="shot-video-tag">AI VIDEO</span>}
                </div>

                <div className="shot-media-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={Boolean(busy)}
                    onClick={() => handleGenerateImage(shot)}
                  >
                    {busy === 'image' ? (
                      <Loader2 size={14} className="spin" />
                    ) : (
                      <ImageIcon size={14} />
                    )}
                    <span>เจนภาพ AI</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={Boolean(busy)}
                    onClick={() => handleGenerateVideo(shot)}
                  >
                    {busy === 'video' ? (
                      <Loader2 size={14} className="spin" />
                    ) : (
                      <Film size={14} />
                    )}
                    <span>เจนวิดีโอ AI</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    disabled={Boolean(busy)}
                    onClick={() => handleGenerateVoice(shot)}
                  >
                    {busy === 'voice' ? (
                      <Loader2 size={14} className="spin" />
                    ) : (
                      <Mic size={14} />
                    )}
                    <span>{shot.audioUrl ? 'พากย์ใหม่' : 'เสียงพากย์'}</span>
                  </button>

                  <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} />
                    <span>อัปโหลดสื่อ</span>
                    <input
                      type="file"
                      accept="image/*,video/*,audio/*"
                      style={{ display: 'none' }}
                      onChange={(e) => handleFileUpload(shot.id, e.target.files?.[0])}
                    />
                  </label>
                </div>

                {shot.audioUrl && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ justifyContent: 'flex-start' }}
                    onClick={() => horrorAudio.playVoiceoverUrl(shot.audioUrl)}
                  >
                    <Volume2 size={14} color="var(--gold-leaf)" />
                    <span>ฟังเสียงพากย์ที่บันทึกไว้</span>
                  </button>
                )}
              </div>

              {/* Right Column: Editable Script & Prompts */}
              <div className="shot-editor-col">
                <div className="shot-header-row">
                  <input
                    type="text"
                    className="shot-title-input"
                    value={shot.title}
                    onChange={(e) => updateShot(shot.id, { title: e.target.value })}
                    aria-label="ชื่อช็อต"
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => removeShot(shot.id)}
                    title="ลบช็อตนี้"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="field-group" style={{ marginBottom: 0 }}>
                  <label className="field-label">
                    <span>บทบรรยาย / ซับไตเติลภาษาไทย</span>
                  </label>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 62 }}
                    value={shot.narration}
                    onChange={(e) => updateShot(shot.id, { narration: e.target.value })}
                  />
                </div>

                <div className="shot-controls-row">
                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label">การเคลื่อนกล้อง (Motion)</label>
                    <select
                      className="select"
                      value={shot.cameraMotion}
                      onChange={(e) =>
                        updateShot(shot.id, { cameraMotion: e.target.value })
                      }
                    >
                      {CAMERA_MOTIONS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label">ความยาว: {shot.duration} วิ</label>
                    <input
                      type="range"
                      min={3}
                      max={10}
                      step={1}
                      value={shot.duration}
                      onChange={(e) =>
                        updateShot(shot.id, { duration: Number(e.target.value) })
                      }
                      style={{ accentColor: 'var(--vermilion-bright)', marginTop: 10 }}
                    />
                  </div>

                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label">ไกด์ซาวด์ประกอบ (SFX)</label>
                    <input
                      type="text"
                      className="input"
                      value={shot.sfxNote}
                      onChange={(e) => updateShot(shot.id, { sfxNote: e.target.value })}
                    />
                  </div>
                </div>

                <div className="prompt-row">
                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label">
                      <span>Image Prompt (EN)</span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ padding: '2px 6px' }}
                        onClick={() => copyPrompt(shot.imagePrompt, 'Image Prompt')}
                      >
                        <Copy size={12} />
                        <span>คัดลอก</span>
                      </button>
                    </label>
                    <textarea
                      className="textarea mono"
                      style={{ minHeight: 74 }}
                      value={shot.imagePrompt}
                      onChange={(e) =>
                        updateShot(shot.id, { imagePrompt: e.target.value })
                      }
                    />
                  </div>

                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label">
                      <span>Video Motion Prompt (EN)</span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ padding: '2px 6px' }}
                        onClick={() => copyPrompt(shot.videoPrompt, 'Video Prompt')}
                      >
                        <Copy size={12} />
                        <span>คัดลอก</span>
                      </button>
                    </label>
                    <textarea
                      className="textarea mono"
                      style={{ minHeight: 74 }}
                      value={shot.videoPrompt}
                      onChange={(e) =>
                        updateShot(shot.id, { videoPrompt: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
