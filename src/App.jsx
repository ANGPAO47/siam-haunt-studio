import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { PreviewExportStudio } from './components/PreviewExportStudio';
import { ScriptStudio } from './components/ScriptStudio';
import { SettingsModal } from './components/SettingsModal';
import { StoryboardStudio } from './components/StoryboardStudio';
import { PRESET_PROJECTS } from './data/presets';

const STORAGE_KEYS_KEY = 'siam_haunt_api_keys_v1';
const STORAGE_PROJECTS_KEY = 'siam_haunt_projects_v2';

export default function App() {
  const [activeStage, setActiveStage] = useState('script');
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState(null);

  const [apiKeys, setApiKeys] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS_KEY);
      return saved ? JSON.parse(saved) : { geminiKey: '', falKey: '', elevenLabsKey: '' };
    } catch {
      return { geminiKey: '', falKey: '', elevenLabsKey: '' };
    }
  });

  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROJECTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [JSON.parse(JSON.stringify(PRESET_PROJECTS[0]))];
  });

  const [activeProjectId, setActiveProjectId] = useState(() => projects[0].id);

  const project = projects.find((p) => p.id === activeProjectId) || projects[0];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects));
    } catch {
      // Ignore storage quota errors for large base64 media
    }
  }, [projects]);

  function handleUpdateProject(updated) {
    setProjects((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      if (exists) {
        return prev.map((p) => (p.id === updated.id ? updated : p));
      }
      return [updated, ...prev];
    });
    setActiveProjectId(updated.id);
  }

  function handleSelectPreset(preset) {
    const cloned = JSON.parse(JSON.stringify(preset));
    setProjects((prev) => {
      const exists = prev.some((p) => p.id === cloned.id);
      if (exists) {
        return prev.map((p) => (p.id === cloned.id ? cloned : p));
      }
      return [cloned, ...prev];
    });
    setActiveProjectId(cloned.id);
  }

  function handleNewProject() {
    const fresh = {
      ...JSON.parse(JSON.stringify(PRESET_PROJECTS[0])),
      id: `proj-${Date.now()}`,
      title: `โปรเจกต์ผีไทย #${projects.length + 1}`,
      englishTitle: `Thai Horror Project ${projects.length + 1}`,
      logline: '',
    };
    setProjects((prev) => [fresh, ...prev]);
    setActiveProjectId(fresh.id);
    setActiveStage('script');
    notify('สร้างโปรเจกต์ใหม่เรียบร้อยแล้ว');
  }

  function handleSaveKeys(nextKeys) {
    setApiKeys(nextKeys);
    try {
      localStorage.setItem(STORAGE_KEYS_KEY, JSON.stringify(nextKeys));
    } catch {
      // ignore
    }
    notify('บันทึก API Keys เรียบร้อยแล้ว');
  }

  function notify(message, type = 'info') {
    setToast({ message, type });
  }

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div className="app-shell">
      <Header
        activeStage={activeStage}
        onStageChange={setActiveStage}
        apiKeys={apiKeys}
        onOpenSettings={() => setShowSettings(true)}
        project={project}
        projects={projects}
        onSelectProject={(id) => setActiveProjectId(id)}
        onNewProject={handleNewProject}
      />

      <main className="studio-main">
        {activeStage === 'script' && (
          <ScriptStudio
            key={project.id}
            project={project}
            onUpdateProject={handleUpdateProject}
            onSelectPreset={handleSelectPreset}
            apiKeys={apiKeys}
            onNextStage={() => setActiveStage('storyboard')}
            onNotify={notify}
          />
        )}

        {activeStage === 'storyboard' && (
          <StoryboardStudio
            project={project}
            onUpdateProject={handleUpdateProject}
            apiKeys={apiKeys}
            onNextStage={() => setActiveStage('editor')}
            onNotify={notify}
          />
        )}

        {activeStage === 'editor' && (
          <PreviewExportStudio project={project} onNotify={notify} />
        )}
      </main>

      {showSettings && (
        <SettingsModal
          apiKeys={apiKeys}
          onSave={handleSaveKeys}
          onClose={() => setShowSettings(false)}
        />
      )}

      {toast && (
        <div
          className={`status-toast ${toast.type === 'error' ? 'error' : ''}`}
          role="status"
        >
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
