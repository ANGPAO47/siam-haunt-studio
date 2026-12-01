import { ArrowRight, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { useState } from 'react';
import { PRESET_PROJECTS, SUBGENRES, TONES, buildOfflineScript } from '../data/presets';

export function ScriptStudio({
  project,
  onUpdateProject,
  onSelectPreset,
  apiKeys,
  onNextStage,
  onNotify,
}) {
  const [idea, setIdea] = useState(project.logline || '');
  const [subgenre, setSubgenre] = useState(project.subgenre || 'folk');
  const [tone, setTone] = useState(project.tone || 'slow-burn');
  const [aspectRatio, setAspectRatio] = useState(project.aspectRatio || '16:9');
  const [shotCount, setShotCount] = useState(project.shots?.length || 4);
  const [isGenerating, setIsGenerating] = useState(false);

  async function handleGenerateScript(e) {
    e.preventDefault();
    if (!idea.trim()) {
      onNotify('กรุณาพิมพ์ไอเดียเรื่องผีไทยที่อยากสร้างก่อนครับ', 'error');
      return;
    }

    setIsGenerating(true);
    try {
      if (apiKeys.geminiKey) {
        const res = await fetch('/api/generate-script', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            apiKey: apiKeys.geminiKey,
            idea,
            subgenre,
            tone,
            aspectRatio,
            shotCount,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'สร้างบทไม่สำเร็จ');

        const demoImages = ['/demo/shot1.jpg', '/demo/shot2.jpg', '/demo/shot3.jpg'];
        const normalizedShots = (data.shots || []).map((s, idx) => ({
          id: `shot-${Date.now()}-${idx}`,
          title: s.title || `ช็อตที่ ${idx + 1}`,
          narration: s.narration || '',
          imagePrompt: s.imagePrompt || '',
          videoPrompt: s.videoPrompt || '',
          sfxNote: s.sfxNote || '',
          cameraMotion: s.cameraMotion || 'zoom-in',
          duration: Number(s.duration) || 5,
          imageUrl: demoImages[idx % demoImages.length],
          videoUrl: '',
          audioUrl: '',
        }));

        onUpdateProject({
          ...project,
          id: `proj-${Date.now()}`,
          title: data.title || 'หนังสั้นสยองขวัญไทย',
          englishTitle: data.englishTitle || 'Thai Horror Short',
          logline: data.logline || idea,
          styleBible: data.styleBible || project.styleBible,
          subgenre,
          tone,
          aspectRatio,
          shots: normalizedShots,
        });
        onNotify('สร้างบทและแตกช็อตด้วย Gemini AI เรียบร้อยแล้ว!');
        onNextStage();
      } else {
        // Offline Studio Mode
        const generated = buildOfflineScript({
          idea,
          subgenre,
          tone,
          aspectRatio,
          shotCount,
        });
        onUpdateProject(generated);
        onNotify('สร้างโครงเรื่องและสตอรี่บอร์ด (Studio Mode) เรียบร้อยแล้ว — ใส่ Gemini Key ในหน้าตั้งค่าเพื่อให้ AI เขียนบทสดได้');
        onNextStage();
      }
    } catch (err) {
      onNotify(err.message || 'เกิดข้อผิดพลาดในการสร้างบท', 'error');
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <section aria-label="ห้องเขียนบทและออกแบบโทนหนัง">
      <div className="section-heading">
        <div>
          <h2>1. ห้องเขียนบท &amp; กำหนดโทนภาพ</h2>
          <p>
            พิมพ์ไอเดียหนังสั้นผีไทยของคุณ หรือเลือกโครงเรื่องต้นแบบด้านขวาเพื่อนำไปเจนภาพ วิดีโอ และเสียงพากย์ต่อได้ทันที
          </p>
        </div>
        <button
          id="btn-go-storyboard"
          type="button"
          className="btn btn-gold"
          onClick={onNextStage}
        >
          <span>ไปหน้าสตอรี่บอร์ด ({project.shots.length} ช็อต)</span>
          <ArrowRight size={16} />
        </button>
      </div>

      <div className="script-layout">
        {/* Left: Script Generator Form */}
        <form className="panel" onSubmit={handleGenerateScript}>
          <div className="field-group">
            <label className="field-label" htmlFor="input-idea">
              <span>ไอเดียเรื่องสั้นผีไทย / พล็อตที่อยากเล่า</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>
                {apiKeys.geminiKey ? 'Gemini 2.5 Flash พร้อมใช้งาน' : 'Studio Mode (Offline)'}
              </span>
            </label>
            <textarea
              id="input-idea"
              className="textarea"
              rows={4}
              placeholder="เช่น นักศึกษากลับหอดึกแล้วเผลอหยิบขนมหน้าศาลพระภูมิมากิน คืนนั้นเริ่มได้ยินเสียงกระดิ่งและกลิ่นธูปในห้อง..."
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
            />
          </div>

          <div className="form-grid-3">
            <div className="field-group">
              <label className="field-label" htmlFor="select-subgenre">
                แนวผีไทย
              </label>
              <select
                id="select-subgenre"
                className="select"
                value={subgenre}
                onChange={(e) => setSubgenre(e.target.value)}
              >
                {SUBGENRES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="select-tone">
                อารมณ์ความหลอน
              </label>
              <select
                id="select-tone"
                className="select"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
              >
                {TONES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="select-ratio">
                สัดส่วนภาพ &amp; จำนวนช็อต
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 78px', gap: 8 }}>
                <select
                  id="select-ratio"
                  className="select"
                  value={aspectRatio}
                  onChange={(e) => {
                    setAspectRatio(e.target.value);
                    onUpdateProject({ ...project, aspectRatio: e.target.value });
                  }}
                >
                  <option value="16:9">16:9 (YouTube)</option>
                  <option value="9:16">9:16 (TikTok)</option>
                </select>
                <select
                  id="select-shot-count"
                  className="select"
                  value={shotCount}
                  onChange={(e) => setShotCount(Number(e.target.value))}
                  aria-label="จำนวนช็อต"
                >
                  <option value={3}>3 ช็อต</option>
                  <option value={4}>4 ช็อต</option>
                  <option value={5}>5 ช็อต</option>
                  <option value={6}>6 ช็อต</option>
                </select>
              </div>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="input-style-bible">
              <span>Style Bible (คุมโทนภาพทั้งเรื่องให้เหมือนกัน)</span>
            </label>
            <textarea
              id="input-style-bible"
              className="textarea mono"
              rows={3}
              value={project.styleBible}
              onChange={(e) =>
                onUpdateProject({ ...project, styleBible: e.target.value })
              }
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button
              id="btn-generate-script"
              type="submit"
              className="btn btn-primary"
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>กำลังเขียนบทและแตกช็อต...</span>
                </>
              ) : (
                <>
                  <Wand2 size={16} />
                  <span>สร้างบทและแตกสตอรี่บอร์ด</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Right: Thai Horror Presets */}
        <div className="panel">
          <div style={{ marginBottom: 14 }}>
            <h3
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.1rem',
                marginBottom: 4,
              }}
            >
              โครงเรื่องผีไทยพร้อมถ่ายทำ (Presets)
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              คลิกเพื่อโหลดสตอรี่บอร์ด บทพากย์ และ Prompt สำเร็จรูปลงโปรเจกต์ทันที
            </p>
          </div>

          <div className="preset-list">
            {PRESET_PROJECTS.map((preset) => {
              const isSelected = project.id === preset.id;
              return (
                <button
                  key={preset.id}
                  id={`preset-${preset.id}`}
                  type="button"
                  className={`preset-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    onSelectPreset(preset);
                    setIdea(preset.logline);
                    setSubgenre(preset.subgenre);
                    setTone(preset.tone);
                    setAspectRatio(preset.aspectRatio);
                    setShotCount(preset.shots.length);
                    onNotify(`โหลดโปรเจกต์ต้นแบบ "${preset.title}" แล้ว`);
                  }}
                >
                  <img
                    src={preset.thumbnail}
                    alt={preset.title}
                    className="preset-thumb"
                  />
                  <div className="preset-info">
                    <h3>{preset.title}</h3>
                    <p>{preset.logline}</p>
                    <div className="preset-meta">
                      <span>{preset.shots.length} SHOTS</span>
                      <span>·</span>
                      <span>{preset.aspectRatio}</span>
                      <span>·</span>
                      <span>{preset.englishTitle}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
