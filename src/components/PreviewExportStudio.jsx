import {
  Download,
  FileText,
  Film,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { COLOR_GRADES } from '../data/presets';
import { horrorAudio } from '../utils/horrorAudio';

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function wrapThaiText(ctx, text, maxWidth) {
  if (!text) return [];
  const words = text.split(' ');
  const lines = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  // If a single Thai line without spaces is still too wide, split by characters
  const finalLines = [];
  for (const line of lines) {
    if (ctx.measureText(line).width <= maxWidth) {
      finalLines.push(line);
    } else {
      let chunk = '';
      for (const ch of line) {
        if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
          finalLines.push(chunk);
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      if (chunk) finalLines.push(chunk);
    }
  }
  return finalLines;
}

export function PreviewExportStudio({ project, onNotify }) {
  const canvasRef = useRef(null);
  const mediaCacheRef = useRef(new Map());
  const videoCacheRef = useRef(new Map());
  const rafRef = useRef(null);
  const playStartRef = useRef(0);
  const lastShotIdxRef = useRef(-1);
  const flashTriggeredRef = useRef(new Set());

  const [isPlaying, setIsPlaying] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  // Post-processing & audio settings
  const [colorGrade, setColorGrade] = useState('thai-cold');
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [enableVignette, setEnableVignette] = useState(true);
  const [enableFlicker, setEnableFlicker] = useState(true);
  const [enableLetterbox, setEnableLetterbox] = useState(true);
  const [enableAmbience, setEnableAmbience] = useState(true);
  const [enableBrowserTTS, setEnableBrowserTTS] = useState(true);

  const isVertical = project.aspectRatio === '9:16';
  const canvasWidth = isVertical ? 720 : 1280;
  const canvasHeight = isVertical ? 1280 : 720;

  // Compute timeline ranges for each shot
  const timeline = useMemo(() => {
    let cursor = 0;
    return project.shots.map((shot) => {
      const dur = Number(shot.duration) || 5;
      const item = { shot, start: cursor, end: cursor + dur, duration: dur };
      cursor += dur;
      return item;
    });
  }, [project.shots]);

  const totalDuration = useMemo(
    () => timeline.reduce((acc, t) => acc + t.duration, 0),
    [timeline]
  );

  // Preload images and videos into cache
  useEffect(() => {
    project.shots.forEach((shot) => {
      if (shot.imageUrl && !mediaCacheRef.current.has(shot.imageUrl)) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = shot.imageUrl;
        img.onload = () => {
          mediaCacheRef.current.set(shot.imageUrl, img);
        };
      }
      if (shot.videoUrl && !videoCacheRef.current.has(shot.videoUrl)) {
        const vid = document.createElement('video');
        vid.crossOrigin = 'anonymous';
        vid.src = shot.videoUrl;
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.preload = 'auto';
        videoCacheRef.current.set(shot.videoUrl, vid);
      }
    });
  }, [project.shots]);

  const getActiveSegment = useCallback(
    (timeSec) => {
      for (let i = 0; i < timeline.length; i++) {
        if (timeSec < timeline[i].end || i === timeline.length - 1) {
          return { index: i, segment: timeline[i] };
        }
      }
      return { index: 0, segment: timeline[0] };
    },
    [timeline]
  );

  const renderFrame = useCallback(
    (timeSec) => {
      const canvas = canvasRef.current;
      if (!canvas || !timeline.length) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;

      const { segment } = getActiveSegment(timeSec);
      const { shot, start, duration } = segment;
      const progress = Math.max(0, Math.min(1, (timeSec - start) / duration));

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, w, h);

      // Draw Video (if AI video/uploaded video exists) or Image with Camera Motion
      const vid = shot.videoUrl ? videoCacheRef.current.get(shot.videoUrl) : null;
      const useVideo = vid && vid.readyState >= 2 && vid.videoWidth > 0;
      const img = mediaCacheRef.current.get(shot.imageUrl);
      const drawable = useVideo ? vid : img && img.complete && img.naturalWidth > 0 ? img : null;

      if (drawable) {
        ctx.save();

        // Color grading via canvas filter
        if (colorGrade === 'thai-cold') {
          ctx.filter = 'contrast(1.12) saturate(0.75) brightness(0.9)';
        } else if (colorGrade === 'candlelight') {
          ctx.filter = 'contrast(1.15) sepia(0.32) saturate(1.1) brightness(0.88)';
        } else if (colorGrade === 'blood-moon') {
          ctx.filter = 'contrast(1.22) saturate(0.85) hue-rotate(-14deg) brightness(0.84)';
        } else if (colorGrade === 'monochrome') {
          ctx.filter = 'grayscale(1) contrast(1.28) brightness(0.88)';
        }

        const natW = useVideo ? vid.videoWidth : img.naturalWidth;
        const natH = useVideo ? vid.videoHeight : img.naturalHeight;
        const imgAspect = natW / natH;
        const canvasAspect = w / h;
        let baseW = w;
        let baseH = h;
        if (imgAspect > canvasAspect) {
          baseH = h;
          baseW = h * imgAspect;
        } else {
          baseW = w;
          baseH = w / imgAspect;
        }

        let scale = useVideo ? 1.0 : 1.06;
        let offsetX = 0;
        let offsetY = 0;

        if (!useVideo) {
          switch (shot.cameraMotion) {
            case 'zoom-in':
              scale = 1.02 + progress * 0.16;
              break;
            case 'zoom-out':
              scale = 1.18 - progress * 0.16;
              break;
            case 'pan-left':
              scale = 1.14;
              offsetX = (0.5 - progress) * (w * 0.08);
              break;
            case 'pan-right':
              scale = 1.14;
              offsetX = (progress - 0.5) * (w * 0.08);
              break;
            case 'handheld':
              scale = 1.1;
              offsetX = Math.sin(timeSec * 3.1) * 10 + Math.cos(timeSec * 1.7) * 6;
              offsetY = Math.cos(timeSec * 2.5) * 8;
              break;
            case 'flash-shock':
              scale = progress > 0.42 ? 1.38 + (progress - 0.42) * 0.25 : 1.05 + progress * 0.12;
              offsetY = progress > 0.42 ? -h * 0.04 : 0;
              break;
            default:
              scale = 1.05 + progress * 0.08;
          }
        }

        const drawW = baseW * scale;
        const drawH = baseH * scale;
        const dx = (w - drawW) / 2 + offsetX;
        const dy = (h - drawH) / 2 + offsetY;
        ctx.drawImage(drawable, dx, dy, drawW, drawH);
        ctx.restore();
      }

      // Color tint overlay for thai-cold / blood-moon depth
      if (colorGrade === 'thai-cold') {
        ctx.fillStyle = 'rgba(8, 34, 38, 0.18)';
        ctx.fillRect(0, 0, w, h);
      } else if (colorGrade === 'blood-moon') {
        ctx.fillStyle = 'rgba(65, 8, 8, 0.22)';
        ctx.fillRect(0, 0, w, h);
      }

      // Flickering oil lamp darkness modulation
      if (enableFlicker) {
        const flicker =
          0.05 +
          Math.abs(Math.sin(timeSec * 11.3) * Math.sin(timeSec * 4.7)) * 0.14;
        ctx.fillStyle = `rgba(0, 0, 0, ${flicker.toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }

      // Dramatic Camera Flash Shock effect
      if (shot.cameraMotion === 'flash-shock') {
        const distFromFlash = Math.abs(progress - 0.42);
        if (distFromFlash < 0.06) {
          const alpha = 1 - distFromFlash / 0.06;
          ctx.fillStyle = `rgba(255, 250, 240, ${(alpha * 0.92).toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
        }
        // Cut to pitch black at final 15% for horror impact
        if (progress > 0.85) {
          const fade = Math.min(1, (progress - 0.85) / 0.12);
          ctx.fillStyle = `rgba(0, 0, 0, ${fade.toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
        }
      }

      // Smooth fade-in / fade-out transitions between shots
      if (progress < 0.08) {
        ctx.fillStyle = `rgba(0, 0, 0, ${(1 - progress / 0.08).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      } else if (progress > 0.92 && shot.cameraMotion !== 'flash-shock') {
        ctx.fillStyle = `rgba(0, 0, 0, ${((progress - 0.92) / 0.08).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }

      // Vignette
      if (enableVignette) {
        const grad = ctx.createRadialGradient(
          w / 2,
          h / 2,
          Math.min(w, h) * 0.26,
          w / 2,
          h / 2,
          Math.max(w, h) * 0.72
        );
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.82)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      // Cinematic Letterbox bars (for 16:9)
      if (enableLetterbox && !isVertical) {
        const barH = Math.round(h * 0.09);
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, w, barH);
        ctx.fillRect(0, h - barH, w, barH);
      }

      // Title card overlay during first 2.2 seconds of film
      if (timeSec < 2.2) {
        const titleAlpha = timeSec < 0.5 ? timeSec / 0.5 : Math.max(0, 1 - (timeSec - 1.4) / 0.8);
        ctx.save();
        ctx.globalAlpha = titleAlpha;
        ctx.fillStyle = '#f2ece1';
        ctx.textAlign = 'center';
        ctx.font = `700 ${isVertical ? 42 : 52}px "Noto Serif Thai", serif`;
        ctx.shadowColor = 'rgba(0,0,0,0.9)';
        ctx.shadowBlur = 16;
        ctx.fillText(project.title, w / 2, h * 0.22);
        ctx.font = `400 ${isVertical ? 16 : 18}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#c9a25e';
        ctx.fillText((project.englishTitle || '').toUpperCase(), w / 2, h * 0.22 + 34);
        ctx.restore();
      }

      // Thai Subtitles
      if (showSubtitles && shot.narration) {
        ctx.save();
        const fontSize = isVertical ? 28 : 30;
        ctx.font = `600 ${fontSize}px "Noto Serif Thai", serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';

        const maxTextW = w * 0.82;
        const lines = wrapThaiText(ctx, shot.narration, maxTextW);
        const lineHeight = fontSize * 1.42;
        const baseY = isVertical ? h * 0.86 : h - (enableLetterbox ? h * 0.12 : 44);

        lines.forEach((line, i) => {
          const y = baseY - (lines.length - 1 - i) * lineHeight;
          ctx.lineWidth = 6;
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.88)';
          ctx.strokeText(line, w / 2, y);
          ctx.fillStyle = '#f7f2e8';
          ctx.fillText(line, w / 2, y);
        });
        ctx.restore();
      }
    },
    [
      timeline,
      getActiveSegment,
      colorGrade,
      enableFlicker,
      enableVignette,
      enableLetterbox,
      isVertical,
      showSubtitles,
      project.title,
      project.englishTitle,
    ]
  );

  // Render static frame when paused or settings change
  useEffect(() => {
    if (!isPlaying && !isExporting) {
      const timer = setTimeout(() => renderFrame(currentTime), 80);
      return () => clearTimeout(timer);
    }
  }, [currentTime, isPlaying, isExporting, renderFrame]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      horrorAudio.stopAmbience();
    };
  }, []);

  const stopPlayback = useCallback(() => {
    setIsPlaying(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    videoCacheRef.current.forEach((vid) => {
      try {
        vid.pause();
      } catch {
        // ignore
      }
    });
    horrorAudio.stopAmbience();
    lastShotIdxRef.current = -1;
    flashTriggeredRef.current.clear();
  }, []);

  const startPlayback = useCallback(
    (startFrom = currentTime, onComplete = null) => {
      if (totalDuration <= 0) return;
      const offset = startFrom >= totalDuration - 0.1 ? 0 : startFrom;
      setIsPlaying(true);
      lastShotIdxRef.current = -1;
      flashTriggeredRef.current.clear();

      if (enableAmbience) {
        horrorAudio.startAmbience(0.6);
      } else {
        horrorAudio.init();
      }

      playStartRef.current = performance.now() - offset * 1000;

      const tick = (now) => {
        const elapsed = (now - playStartRef.current) / 1000;
        if (elapsed >= totalDuration) {
          setCurrentTime(totalDuration);
          renderFrame(totalDuration - 0.01);
          stopPlayback();
          if (onComplete) onComplete();
          return;
        }

        setCurrentTime(elapsed);
        renderFrame(elapsed);

        if (isExporting) {
          setExportProgress(Math.min(99, Math.round((elapsed / totalDuration) * 100)));
        }

        // Trigger shot video / audio / stingers on shot boundary
        const { index, segment } = getActiveSegment(elapsed);
        if (index !== lastShotIdxRef.current) {
          lastShotIdxRef.current = index;
          videoCacheRef.current.forEach((vid) => {
            try {
              vid.pause();
            } catch {
              // ignore
            }
          });
          if (segment.shot.videoUrl) {
            const vid = videoCacheRef.current.get(segment.shot.videoUrl);
            if (vid) {
              vid.currentTime = 0;
              vid.play().catch(() => {});
            }
          }
          if (segment.shot.audioUrl) {
            horrorAudio.playVoiceoverUrl(segment.shot.audioUrl);
          } else if (enableBrowserTTS && !onComplete) {
            // Browser TTS only during live preview (Web Speech doesn't route into MediaRecorder)
            horrorAudio.speakThaiBrowserTTS(segment.shot.narration);
          }
        }

        // Trigger shock stinger on flash-shock peak
        if (segment.shot.cameraMotion === 'flash-shock') {
          const progress = (elapsed - segment.start) / segment.duration;
          if (progress >= 0.41 && !flashTriggeredRef.current.has(segment.shot.id)) {
            flashTriggeredRef.current.add(segment.shot.id);
            horrorAudio.triggerFlashStinger();
          }
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [
      currentTime,
      totalDuration,
      enableAmbience,
      enableBrowserTTS,
      renderFrame,
      stopPlayback,
      getActiveSegment,
      isExporting,
    ]
  );

  async function handleExportVideo() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    stopPlayback();
    setIsExporting(true);
    setExportProgress(0);
    onNotify('กำลังเรนเดอร์หนังสั้นพร้อมซาวด์หลอน... กรุณารอจนจบเรื่องครับ');

    try {
      const audioStream = horrorAudio.init();
      const videoStream = canvas.captureStream(30);
      const combined = new MediaStream([
        ...videoStream.getVideoTracks(),
        ...audioStream.getAudioTracks(),
      ]);

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : 'video/webm';

      const recorder = new MediaRecorder(combined, {
        mimeType,
        videoBitsPerSecond: 4_500_000,
      });

      const chunks = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${project.englishTitle || 'siam-haunt-film'}.webm`
          .toLowerCase()
          .replace(/\s+/g, '-');
        a.click();
        URL.revokeObjectURL(url);
        setIsExporting(false);
        setExportProgress(100);
        onNotify('Export วิดีโอสำเร็จ! ไฟล์ถูกดาวน์โหลดลงเครื่องแล้ว');
      };

      recorder.start();

      // Update progress during recording
      const progressTimer = setInterval(() => {
        const elapsed = (performance.now() - playStartRef.current) / 1000;
        setExportProgress(
          Math.max(1, Math.min(99, Math.round((elapsed / totalDuration) * 100)))
        );
      }, 200);

      startPlayback(0, () => {
        clearInterval(progressTimer);
        setTimeout(() => {
          if (recorder.state !== 'inactive') recorder.stop();
        }, 250);
      });
    } catch (err) {
      setIsExporting(false);
      onNotify(`Export ไม่สำเร็จ: ${err.message}`, 'error');
    }
  }

  function handleExportPromptsPack() {
    const lines = [
      `# ${project.title} (${project.englishTitle || 'Thai Horror Short'})`,
      '',
      `**Logline:** ${project.logline}`,
      `**Aspect Ratio:** ${project.aspectRatio}`,
      `**Style Bible:** ${project.styleBible}`,
      '',
      '---',
      '',
      ...project.shots.map(
        (s, idx) => `## Shot ${idx + 1}: ${s.title} (${s.duration}s)
- **บทบรรยาย (TH):** ${s.narration}
- **Image Prompt (EN):** \`${s.imagePrompt}\`
- **Video Prompt (EN):** \`${s.videoPrompt}\`
- **Camera Motion:** ${s.cameraMotion}
- **SFX Note:** ${s.sfxNote}
`
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.englishTitle || 'prompts-pack'}.md`
      .toLowerCase()
      .replace(/\s+/g, '-');
    a.click();
    URL.revokeObjectURL(url);
    onNotify('ดาวน์โหลดไฟล์บทและ Prompt Pack (.md) เรียบร้อยแล้ว');
  }

  const activeIdx = getActiveSegment(currentTime).index;

  return (
    <section aria-label="ห้องตัดต่อ พรีวิว และ Export วิดีโอ">
      <div className="section-heading">
        <div>
          <h2>3. ห้องตัดต่อ พรีวิว &amp; Export วิดีโอ</h2>
          <p>
            กดเล่นเพื่อชมหนังสั้นพร้อมซาวด์ผีไทยสังเคราะห์ ซับไตเติล และฟิลเตอร์ฟิล์ม หรือกด Export เพื่อบันทึกเป็นไฟล์วิดีโอลงเครื่องทันที
          </p>
        </div>
      </div>

      <div className="editor-layout">
        {/* Left: Cinema Monitor & Timeline */}
        <div className="monitor-panel">
          <div className={`canvas-wrapper ${isVertical ? 'ratio-9-16' : 'ratio-16-9'}`}>
            <canvas
              ref={canvasRef}
              width={canvasWidth}
              height={canvasHeight}
              className="preview-canvas"
            />
          </div>

          <div className="transport-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                id="btn-play-toggle"
                type="button"
                className="btn btn-primary"
                disabled={isExporting}
                onClick={() => (isPlaying ? stopPlayback() : startPlayback(currentTime))}
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                <span>{isPlaying ? 'หยุดชั่วคราว' : 'เล่นพรีวิว'}</span>
              </button>

              <button
                id="btn-restart"
                type="button"
                className="btn btn-secondary"
                disabled={isExporting}
                onClick={() => {
                  stopPlayback();
                  setCurrentTime(0);
                  renderFrame(0);
                }}
                title="เริ่มจากวินาทีที่ 0"
              >
                <RotateCcw size={15} />
              </button>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setEnableAmbience((v) => !v)}
                title="เปิด/ปิดซาวด์หลอน"
              >
                {enableAmbience ? <Volume2 size={16} /> : <VolumeX size={16} />}
                <span>{enableAmbience ? 'ซาวด์หลอน: เปิด' : 'ซาวด์หลอน: ปิด'}</span>
              </button>
            </div>

            <div className="timecode">
              {formatTime(currentTime)} / {formatTime(totalDuration)}
            </div>
          </div>

          {/* Interactive Timeline Strip */}
          <div className="timeline-strip" aria-label="ไทม์ไลน์ช็อตทั้งหมด">
            {timeline.map((item, idx) => (
              <button
                key={item.shot.id}
                type="button"
                className={`timeline-clip ${activeIdx === idx ? 'active' : ''}`}
                disabled={isExporting}
                onClick={() => {
                  stopPlayback();
                  setCurrentTime(item.start + 0.05);
                }}
              >
                <img src={item.shot.imageUrl} alt={item.shot.title} />
                <div className="timeline-clip-meta">
                  <span>
                    #{idx + 1} {item.shot.title.slice(0, 12)}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>{item.duration}s</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Grading, Horror FX & Export Controls */}
        <div className="panel">
          <h3
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.1rem',
              marginBottom: 14,
            }}
          >
            โทนสี &amp; เอฟเฟกต์ความหลอน
          </h3>

          <div className="field-group">
            <label className="field-label" htmlFor="select-color-grade">
              เกรดสีภาพยนตร์ (Color Grade)
            </label>
            <select
              id="select-color-grade"
              className="select"
              value={colorGrade}
              onChange={(e) => setColorGrade(e.target.value)}
            >
              {COLOR_GRADES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <div className="fx-grid">
            <button
              type="button"
              className={`fx-toggle ${showSubtitles ? 'on' : ''}`}
              onClick={() => setShowSubtitles((v) => !v)}
            >
              <span>ซับไตเติลไทย</span>
              <span>{showSubtitles ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              className={`fx-toggle ${enableVignette ? 'on' : ''}`}
              onClick={() => setEnableVignette((v) => !v)}
            >
              <span>ขอบมืด Vignette</span>
              <span>{enableVignette ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              className={`fx-toggle ${enableFlicker ? 'on' : ''}`}
              onClick={() => setEnableFlicker((v) => !v)}
            >
              <span>ไฟตะเกียงกะพริบ</span>
              <span>{enableFlicker ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              className={`fx-toggle ${enableLetterbox ? 'on' : ''}`}
              onClick={() => setEnableLetterbox((v) => !v)}
            >
              <span>แถบดำ Cinema</span>
              <span>{enableLetterbox ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              className={`fx-toggle ${enableBrowserTTS ? 'on' : ''}`}
              style={{ gridColumn: '1 / -1' }}
              onClick={() => setEnableBrowserTTS((v) => !v)}
            >
              <span>อ่านบทพากย์อัตโนมัติ (เมื่อยังไม่มีไฟล์ ElevenLabs)</span>
              <span>{enableBrowserTTS ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <div className="export-box">
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem' }}>
              ส่งออกหนังสั้น (Export)
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              เรนเดอร์ภาพ เกรดสี ซับไตเติล และซาวด์หลอน (รวมถึงเสียงพากย์จาก ElevenLabs/ไฟล์ที่อัปโหลด) เป็นไฟล์วิดีโอพร้อมลง YouTube / TikTok
            </p>

            {isExporting && (
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.78rem',
                    fontFamily: 'var(--font-mono)',
                    marginBottom: 6,
                    color: 'var(--gold-leaf)',
                  }}
                >
                  <span>RENDERING VIDEO...</span>
                  <span>{exportProgress}%</span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${exportProgress}%` }}
                  />
                </div>
              </div>
            )}

            <button
              id="btn-export-video"
              type="button"
              className="btn btn-primary"
              disabled={isExporting}
              onClick={handleExportVideo}
            >
              {isExporting ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>กำลังเรนเดอร์ ({exportProgress}%)...</span>
                </>
              ) : (
                <>
                  <Film size={16} />
                  <span>Export วิดีโอหนังสั้น (.webm)</span>
                </>
              )}
            </button>

            <button
              id="btn-export-prompts"
              type="button"
              className="btn btn-secondary"
              disabled={isExporting}
              onClick={handleExportPromptsPack}
            >
              <FileText size={16} />
              <span>ดาวน์โหลดบท + Prompt Pack (.md)</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
