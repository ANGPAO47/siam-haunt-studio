import { KeyRound, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';

export function SettingsModal({ apiKeys, onSave, onClose }) {
  const [form, setForm] = useState({
    geminiKey: apiKeys.geminiKey || '',
    falKey: apiKeys.falKey || '',
    elevenLabsKey: apiKeys.elevenLabsKey || '',
    elevenLabsVoiceId: apiKeys.elevenLabsVoiceId || 'pNInz6obpgDQGcFmaJgB',
  });

  function handleSubmit(e) {
    e.preventDefault();
    onSave(form);
    onClose();
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="ตั้งค่า API Keys">
      <div className="modal-card">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <KeyRound size={20} color="var(--gold-leaf)" />
            <h2>ตั้งค่า AI API Keys (BYOK)</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
          คีย์ทั้งหมดจะถูกเก็บไว้ในเบราว์เซอร์เครื่องคุณเท่านั้น (localStorage) ใส่เฉพาะตัวที่ต้องการใช้ได้เลย หากยังไม่ใส่ ระบบจะทำงานในโหมด Studio Demo ให้ครบทุกหน้าครับ
        </p>

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label className="field-label" htmlFor="key-gemini">
              <span>Google Gemini API Key (เขียนบท + เจนภาพ + พากย์ไทย ครบในคีย์เดียว)</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>aistudio.google.com</span>
            </label>
            <input
              id="key-gemini"
              type="password"
              className="input"
              placeholder="AIzaSy..."
              value={form.geminiKey}
              onChange={(e) => setForm({ ...form, geminiKey: e.target.value.trim() })}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="key-fal">
              <span>fal.ai API Key (เจนภาพ Flux + วิดีโอ Kling)</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>fal.ai/dashboard/keys</span>
            </label>
            <input
              id="key-fal"
              type="password"
              className="input"
              placeholder="key_id:key_secret"
              value={form.falKey}
              onChange={(e) => setForm({ ...form, falKey: e.target.value.trim() })}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="key-eleven">
              <span>ElevenLabs API Key (เสียงพากย์ไทยสมจริง)</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>elevenlabs.io</span>
            </label>
            <input
              id="key-eleven"
              type="password"
              className="input"
              placeholder="sk_..."
              value={form.elevenLabsKey}
              onChange={(e) => setForm({ ...form, elevenLabsKey: e.target.value.trim() })}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="key-voice-id">
              <span>ElevenLabs Voice ID (ค่าเริ่มต้น: Adam - เสียงทุ้มเล่าเรื่อง)</span>
            </label>
            <input
              id="key-voice-id"
              type="text"
              className="input"
              value={form.elevenLabsVoiceId}
              onChange={(e) => setForm({ ...form, elevenLabsVoiceId: e.target.value.trim() })}
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 22,
              gap: 12,
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.78rem',
                color: 'var(--text-muted)',
              }}
            >
              <ShieldCheck size={14} />
              เก็บในเครื่องคุณเท่านั้น
            </span>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                ยกเลิก
              </button>
              <button id="btn-save-keys" type="submit" className="btn btn-primary">
                บันทึกการตั้งค่า
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
