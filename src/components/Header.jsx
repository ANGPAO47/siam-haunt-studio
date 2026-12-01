import { Clapperboard, Film, FolderOpen, Layers, Settings, Sparkles } from 'lucide-react';

export function Header({
  activeStage,
  onStageChange,
  apiKeys,
  onOpenSettings,
  project,
  projects,
  onSelectProject,
  onNewProject,
}) {
  const hasAnyKey = Boolean(apiKeys.geminiKey || apiKeys.falKey || apiKeys.elevenLabsKey);

  const stages = [
    { id: 'script', num: '01', label: 'บทภาพยนตร์', icon: Sparkles },
    { id: 'storyboard', num: '02', label: 'สตอรี่บอร์ด & เจนสื่อ', icon: Layers },
    { id: 'editor', num: '03', label: 'ตัดต่อ & Export', icon: Film },
  ];

  return (
    <header className="studio-header">
      <div className="brand-group">
        <div className="brand-mark" aria-hidden="true">
          <Clapperboard size={18} />
        </div>
        <div className="brand-text">
          <h1>โรงฉายอาถรรพ์</h1>
          <span>SIAM HAUNT AI FILM STUDIO</span>
        </div>
      </div>

      <nav className="stage-nav" aria-label="ขั้นตอนการสร้างหนัง">
        {stages.map((stage) => {
          const Icon = stage.icon;
          return (
            <button
              key={stage.id}
              id={`tab-${stage.id}`}
              type="button"
              className={`stage-tab ${activeStage === stage.id ? 'active' : ''}`}
              onClick={() => onStageChange(stage.id)}
            >
              <span className="stage-num">{stage.num}</span>
              <Icon size={15} />
              <span>{stage.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="header-actions">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-sm)',
            padding: '3px 8px',
          }}
        >
          <FolderOpen size={14} color="var(--gold-leaf)" />
          <select
            id="select-project-switcher"
            aria-label="เลือกโปรเจกต์หนังสั้น"
            value={project.id}
            onChange={(e) => {
              if (e.target.value === '__new__') {
                onNewProject();
              } else {
                onSelectProject(e.target.value);
              }
            }}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-ivory)',
              fontSize: '0.8rem',
              maxWidth: 150,
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id} style={{ background: '#13110f' }}>
                {p.title}
              </option>
            ))}
            <option value="__new__" style={{ background: '#13110f', color: '#c9a25e' }}>
              + สร้างโปรเจกต์ใหม่
            </option>
          </select>
        </div>

        <div className={`mode-badge ${hasAnyKey ? 'live' : ''}`}>
          <span className="mode-dot" />
          <span>{hasAnyKey ? 'LIVE AI' : 'DEMO'}</span>
        </div>

        <button
          id="btn-open-settings"
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onOpenSettings}
        >
          <Settings size={15} />
          <span>ตั้งค่า API</span>
        </button>
      </div>
    </header>
  );
}
