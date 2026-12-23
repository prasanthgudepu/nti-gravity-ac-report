import React, { useState, useEffect } from 'react';
import { Camera, FileText, Plus, LogOut, ArrowLeft, Sun, Moon } from 'lucide-react';
import { ReportForm } from './components/ReportForm';
import { ReportList } from './components/ReportList';
import { SlateView } from './components/SlateView';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './components/Auth/Login';
import { Signup } from './components/Auth/Signup';
import { Onboarding } from './components/Auth/Onboarding';
import { ProjectList } from './components/Dashboard/ProjectList';
import { CreateProject } from './components/Dashboard/CreateProject';
import { projectService } from './services/projectService';
import { reportService } from './services/reportService';
import { storageService } from './services/storageService';
import { ToastProvider, useToast } from './context/ToastContext';

const INITIAL_REPORTS = [];

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', color: 'red' }}>
          <h1>Something went wrong.</h1>
          <pre>{this.state.error && this.state.error.toString()}</pre>
          <button onClick={() => window.location.reload()} style={{ padding: '0.5rem 1rem', marginTop: '1rem' }}>
            Reload Application
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// This component now handles a SINGLE project's "Main App" view
const ProjectWorkspace = ({ project, onBack, initialView = 'list' }) => {
  const { toast, confirm } = useToast();
  const [view, setView] = useState(initialView);
  const [reports, setReports] = useState([]);
  const [globalSettings, setGlobalSettings] = useState({
    projectTitle: project.title,
    production: project.production,
    director: project.director,
    cinematographer: project.dop
  });
  const [editingReport, setEditingReport] = useState(null);
  const [cloneReport, setCloneReport] = useState(null);
  const [showSlate, setShowSlate] = useState(false);
  const [currentShotData, setCurrentShotData] = useState({
    common: { scene: '---', take: '-', camera: 'A' },
    currentCam: { fps: '24', iso: '800', wb: '5600', shutter: '180' }
  });

  const [loading, setLoading] = useState(true);

  // Memoize mapped reports outside of any conditionals to respect Hook rules
  const mappedReports = React.useMemo(() => {
    return reports.map(r => ({
      ...r,
      intExt: r.int_ext,
      dayNight: r.day_night,
      focalDist: r.focal_dist,
      cameraModel: r.settings?.cameraModel ?? r.cameraModel,
      lensKit: r.settings?.lensKit ?? r.lensKit,
      lut: r.settings?.lut ?? r.lut,
      height: r.settings?.height ?? r.height,
      mount: r.settings?.mount ?? r.mount,
      tilt: r.settings?.tilt ?? r.tilt,
      roll: r.settings?.roll ?? r.roll,
      lights: Array.isArray(r.settings?.lights)
        ? r.settings.lights
        : (Array.isArray(r.lights) ? r.lights : (r.lights ? [r.lights] : [])),
      lightingNotes: r.settings?.lightingNotes ?? r.lightingNotes ?? ''
    }));
  }, [reports]);

  // Load reports for THIS project from Supabase
  useEffect(() => {
    setLoading(true);
    reportService.getByProject(project.id)
      .then(data => {
        setReports(data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load reports:", err);
        setLoading(false);
      });

    // Realtime Subscription
    const subscription = reportService.subscribeToProject(project.id, (payload) => {
      if (payload.eventType === 'INSERT') {
        setReports(prev => prev.some(r => r.id === payload.new.id) ? prev : [payload.new, ...prev]);
      } else if (payload.eventType === 'UPDATE') {
        setReports(prev => prev.map(r => r.id === payload.new.id ? payload.new : r));
      } else if (payload.eventType === 'DELETE') {
        setReports(prev => prev.filter(r => r.id !== payload.old.id));
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [project.id]);

  const handleSaveReport = async (newReportOrReports) => {
    try {
      const reportsToSave = Array.isArray(newReportOrReports) ? newReportOrReports : [newReportOrReports];

      // Optimistic Update (optional, but Supabase is fast enough for now to just wait)
      // Actually, for better UX let's wait for the server response to ensure ID is correct

      for (const r of reportsToSave) {
        // Upload data-URL photos to Supabase Storage when configured (graceful fallback to inline data URL)
        const photoValue = r.photo
          ? await storageService.uploadPhoto(r.photo, project.id)
          : r.photo;

        // Construct strictly defined payload for Supabase
        // We intentionally EXCLUDE ...r to avoid sending non-schema fields like 'cameraModel' or 'lensKit'
        const reportData = {
          project_id: project.id,
          scene: r.scene,
          take: r.take,
          camera: r.camera,
          int_ext: r.intExt,
          day_night: r.dayNight,
          lens: r.lens,
          stop: r.stop,
          focal_dist: r.focalDist,
          filter: r.filter,
          // Inject non-schema UI state into the JSONB 'settings' column
          settings: {
            ...r.settings,
            cameraModel: r.cameraModel,
            lensKit: r.lensKit,
            lut: r.lut,
            height: r.height,
            mount: r.mount,
            tilt: r.tilt,
            roll: r.roll,
            lights: Array.isArray(r.lights) ? r.lights : (r.lights ? [r.lights] : []),
            lightingNotes: r.lightingNotes || ''
          },
          meter: r.meter,
          vfx: r.vfx,
          notes: r.notes,
          card: r.card,
          clip: r.clip,
          photo: photoValue
        };

        if (r.id && !r.id.toString().startsWith('temp_')) {
          // Update
          const updated = await reportService.update(r.id, reportData);
          setReports(prev => prev.map(item => item.id === updated.id ? updated : item));
        } else {
          // Create
          // Remove temp ID
          delete reportData.id;
          const created = await reportService.create(reportData);
          setReports(prev => prev.some(item => item.id === created.id) ? prev : [created, ...prev]);
        }
      }

      setView('list');
      setCloneReport(null);
      setEditingReport(null);
    } catch (error) {
      console.error("Save Report Failed:", error);
      toast.error(`Failed to save report: ${error.message}`);
    }
  };

  const handleDeleteReport = async (id) => {
    const ok = await confirm('Delete this report?', { confirmLabel: 'Delete', danger: true });
    if (ok) {
      try {
        await reportService.delete(id);
        setReports(prev => prev.filter(r => r.id !== id));
        toast.success('Report deleted.');
      } catch (error) {
        console.error("Delete Report Failed:", error);
        toast.error(`Failed to delete report: ${error.message}`);
      }
    }
  };

  const handleClone = (report) => {
    setCloneReport(report);
    setView('new');
  };

  const handleEditReport = (report) => {
    setEditingReport(report);
    setView('new');
  };

  return (
    <div className="container" style={{ paddingBottom: '80px' }}>
      {/* Full Screen Slate Overlay */}
      {showSlate && (
        <SlateView
          onClose={() => setShowSlate(false)}
          globalSettings={globalSettings}
          common={currentShotData.common}
          currentCam={currentShotData.currentCam}
        />
      )}

      <header className="flex flex-col mb-4" style={{ padding: '1rem 0', borderBottom: '1px solid var(--border-color)' }}>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '0' }}>
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-sm font-bold flex items-center gap-2">
              <span>{globalSettings.projectTitle}</span>
            </h1>
            <button
              onClick={() => setShowSlate(true)}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                padding: '0.2rem 0.6rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.7rem',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              🎬 Slate
            </button>

          </div>
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem', display: 'flex', gap: '8px', paddingLeft: '32px' }}>
          {globalSettings.production && <span>Prod: {globalSettings.production}</span>}
          {globalSettings.director && <span>Dir: {globalSettings.director}</span>}
          {globalSettings.cinematographer && <span>DOP: {globalSettings.cinematographer}</span>}
        </div>
      </header>

      <main>
        {view === 'settings' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingBottom: '100px' }}>

            {/* Page heading */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.25rem' }}>
              <div style={{ width: '4px', height: '24px', background: 'linear-gradient(to bottom, var(--accent-primary), var(--accent-secondary))', borderRadius: '2px' }} />
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Project Settings</h2>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>Changes are saved to the cloud and reflected in all exports.</p>
              </div>
            </div>

            {/* ── Production Info ─────────────────────────────── */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1rem' }}>🎬</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Production Info</span>
              </div>
              <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Project Title */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Project Title</label>
                  <input
                    value={globalSettings.projectTitle || ''}
                    onChange={e => setGlobalSettings({ ...globalSettings, projectTitle: e.target.value })}
                    placeholder="e.g. The Last Horizon"
                    style={{ padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 600, outline: 'none', width: '100%', boxSizing: 'border-box' }}
                    onFocus={e => e.target.style.borderColor = 'var(--accent-primary)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border-color)'}
                  />
                </div>
                {/* Production House */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Production House</label>
                  <input
                    value={globalSettings.production || ''}
                    onChange={e => setGlobalSettings({ ...globalSettings, production: e.target.value })}
                    placeholder="e.g. Amblin Entertainment"
                    style={{ padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.9rem', outline: 'none', width: '100%', boxSizing: 'border-box' }}
                    onFocus={e => e.target.style.borderColor = 'var(--accent-primary)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border-color)'}
                  />
                </div>
              </div>
            </div>

            {/* ── Key Crew ────────────────────────────────────── */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1rem' }}>🎥</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Key Crew</span>
              </div>
              <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  { key: 'director',       label: 'Director',           placeholder: 'e.g. Christopher Nolan' },
                  { key: 'cinematographer', label: 'Director of Photography (DOP)', placeholder: 'e.g. Hoyte van Hoytema' },
                ].map(({ key, label, placeholder }) => (
                  <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</label>
                    <input
                      value={globalSettings[key] || ''}
                      onChange={e => setGlobalSettings({ ...globalSettings, [key]: e.target.value })}
                      placeholder={placeholder}
                      style={{ padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.9rem', outline: 'none', width: '100%', boxSizing: 'border-box' }}
                      onFocus={e => e.target.style.borderColor = 'var(--accent-primary)'}
                      onBlur={e => e.target.style.borderColor = 'var(--border-color)'}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* ── What gets stamped on exports ─────────────────── */}
            <div style={{ background: 'rgba(0,180,216,0.05)', border: '1px solid rgba(0,180,216,0.2)', borderRadius: 'var(--radius-md)', padding: '0.85rem 1rem', display: 'flex', gap: '10px' }}>
              <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>ℹ️</span>
              <div>
                <p style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--accent-primary)', margin: '0 0 2px' }}>Stamped on every PDF &amp; slate</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                  Project title, Director, and DOP appear in the PDF report header and on the digital slate. Keep them accurate before exporting.
                </p>
              </div>
            </div>

            {/* ── Save button ──────────────────────────────────── */}
            <button
              onClick={async () => {
                const updates = {
                  title: globalSettings.projectTitle,
                  production: globalSettings.production,
                  director: globalSettings.director,
                  dop: globalSettings.cinematographer
                };
                await projectService.update(project.id, updates);
                setView('new');
              }}
              style={{
                width: '100%', padding: '0.85rem',
                background: 'linear-gradient(135deg, var(--accent-primary) 0%, #0099bb 100%)',
                color: '#000', borderRadius: 'var(--radius-md)',
                fontWeight: 700, fontSize: '0.95rem',
                border: 'none', cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(0,180,216,0.35)',
                transition: 'transform 0.15s, box-shadow 0.15s',
                letterSpacing: '0.02em',
              }}
              onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,180,216,0.45)'; }}
              onMouseOut={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,180,216,0.35)'; }}
            >
              ✓ Save &amp; Return
            </button>

          </div>
        ) : view === 'new' ? (
          <div>
            <ReportForm
              key={editingReport ? editingReport.id : 'new_shot'}
              onSave={handleSaveReport}
              lastReport={cloneReport || mappedReports[0]}
              initialData={editingReport}
              globalSettings={globalSettings}
              onDataChange={setCurrentShotData}
              projectId={project.id}
            />
          </div>
        ) : (
          <div>
            <h2 style={{ fontSize: '1rem', marginBottom: '1rem', fontWeight: 600 }}>History</h2>
            {loading ? <div className="p-4 text-center text-gray-500">Loading reports...</div> : (
              <ReportList
                reports={mappedReports}
                onDelete={handleDeleteReport}
                onClone={handleClone}
                onEdit={handleEditReport}
                globalSettings={globalSettings}
              />
            )}
          </div>
        )
        }
      </main >

      <nav
        style={{
          position: 'fixed', bottom: 0, left: 0, right: 0,
          backgroundColor: 'var(--bg-card)', borderTop: '1px solid var(--border-color)',
          padding: '0.75rem', display: 'flex', justifyContent: 'space-around', zIndex: 10,
          boxShadow: '0 -4px 20px rgba(0,0,0,0.5)'
        }}
      >
        <button
          onClick={() => { setView('new'); setCloneReport(null); setEditingReport(null); }}
          style={{ color: view === 'new' ? 'var(--accent-primary)' : 'var(--text-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '0.75rem', gap: '4px', background: 'none' }}
        >
          <Plus size={24} /> New Shot
        </button>
        <button
          onClick={() => setView('list')}
          style={{ color: view === 'list' ? 'var(--accent-primary)' : 'var(--text-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '0.75rem', gap: '4px', background: 'none' }}
        >
          <FileText size={24} /> History
        </button>
        <button
          onClick={() => setView('settings')}
          style={{ color: view === 'settings' ? 'var(--accent-primary)' : 'var(--text-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '0.75rem', gap: '4px', background: 'none' }}
        >
          <Camera size={24} /> Settings
        </button>
      </nav>
    </div >
  );
};

const Dashboard = () => {
  const { user, logout } = useAuth();
  const { toast, confirm } = useToast();
  const [projects, setProjects] = useState([]);
  const [currentProject, setCurrentProject] = useState(null);
  const [initialWorkspaceView, setInitialWorkspaceView] = useState('list');
  const [isCreating, setIsCreating] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const [outdoorMode, setOutdoorMode] = useState(() => {
    return localStorage.getItem('ag_theme') === 'light';
  });

  useEffect(() => {
    if (outdoorMode) {
      document.body.classList.add('light-mode');
      document.body.classList.remove('outdoor-mode');
    } else {
      document.body.classList.remove('light-mode');
      document.body.classList.remove('outdoor-mode');
    }
    localStorage.setItem('ag_theme', outdoorMode ? 'light' : 'dark');
  }, [outdoorMode]);

  // Load Projects from Supabase
  useEffect(() => {
    if (user) {
      projectService.getAll()
        .then(data => setProjects(data))
        .catch(err => console.error("Failed to fetch projects", err));
    }
  }, [user]);

  const handleCreateProject = async (projectData) => {
    try {
      const newProject = await projectService.create({
        title: projectData.title,
        production: projectData.production,
        director: projectData.director,
        dop: projectData.dop
      });
      setProjects([newProject, ...projects]);
      setIsCreating(false);
      setInitialWorkspaceView('new');
      setCurrentProject(newProject);
    } catch (err) {
      toast.error('Failed to create project: ' + err.message);
    }
  };

  const handleSelectProject = (project) => {
    setInitialWorkspaceView('list');
    setCurrentProject(project);
  };

  const handleNewShot = (project) => {
    setInitialWorkspaceView('new');
    setCurrentProject(project);
  };

  const handleUpdateProject = async (projectData) => {
    try {
      const updated = await projectService.update(projectData.id, {
        title: projectData.title,
        production: projectData.production,
        director: projectData.director,
        dop: projectData.dop
      });
      setProjects(projects.map(p => p.id === updated.id ? updated : p));
      setEditingProject(null);
    } catch {
      toast.error('Failed to update project.');
    }
  };

  const handleDeleteProject = async (project) => {
    const ok = await confirm(`Delete "${project.title}"? This cannot be undone.`, { confirmLabel: 'Delete', danger: true });
    if (ok) {
      try {
        await projectService.delete(project.id);
        setProjects(projects.filter(p => p.id !== project.id));
        toast.success(`"${project.title}" deleted.`);
      } catch {
        toast.error('Failed to delete project.');
      }
    }
  };

  if (currentProject) {
    return (
      <ProjectWorkspace
        key={currentProject.id}
        project={currentProject}
        initialView={initialWorkspaceView}
        onBack={() => setCurrentProject(null)}
      />
    );
  }

  return (
    <div style={{ position: 'relative', minHeight: '100vh', paddingBottom: '40px' }}>
      <header style={{
        position: 'relative',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1.25rem 1.5rem',
        background: 'linear-gradient(to bottom, rgba(0, 180, 216, 0.05), transparent)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: 'var(--accent-primary)',
            color: '#000',
            padding: '8px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0, 180, 216, 0.3)'
          }}>
            <Camera size={20} strokeWidth={2.5} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              AC Report
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '2px' }}>
              {projects.length} Active {projects.length === 1 ? 'Project' : 'Projects'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => setOutdoorMode(!outdoorMode)}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '8px',
              background: outdoorMode ? '#fff' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${outdoorMode ? '#d1d5db' : 'rgba(255,255,255,0.12)'}`,
              borderRadius: '50%',
              color: outdoorMode ? '#d97706' : '#8888aa',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: outdoorMode ? '0 1px 4px rgba(0,0,0,0.12)' : 'none',
              minHeight: 'unset', minWidth: 'unset',
              width: '36px', height: '36px',
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = outdoorMode ? '#f3f4f6' : 'rgba(255,255,255,0.1)'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = outdoorMode ? '#fff' : 'rgba(255,255,255,0.05)'}
            title={outdoorMode ? 'Switch to Dark mode' : 'Switch to Light mode'}
          >
            {outdoorMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            onClick={logout}
            title="Sign Out"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '36px', height: '36px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: '50%',
              color: '#EF4444',
              cursor: 'pointer',
              padding: '8px',
              transition: 'all 0.2s',
              minHeight: 'unset', minWidth: 'unset',
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
          >
            <LogOut size={16} />
          </button>
        </div>

        {/* Thin gradient border line */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '1px',
          background: 'linear-gradient(90deg, rgba(0, 180, 216, 0.5) 0%, rgba(0, 180, 216, 0) 100%)'
        }} />
      </header>

      <ProjectList
        projects={projects}
        onCreateNew={() => setIsCreating(true)}
        onSelectProject={handleSelectProject}
        onNewShot={handleNewShot}
        onEdit={setEditingProject}
        onDelete={handleDeleteProject}
      />

      {(isCreating || editingProject) && (
        <CreateProject
          initialData={editingProject}
          onSave={editingProject ? handleUpdateProject : handleCreateProject}
          onCancel={() => { setIsCreating(false); setEditingProject(null); }}
        />
      )}
    </div>
  );
};

const AppContent = () => {
  const { user, loading } = useAuth();
  const [isSignup, setIsSignup] = useState(false);

  if (loading) return <div>Loading...</div>;

  if (!user) {
    return isSignup ? (
      <Signup onSwitchToLogin={() => setIsSignup(false)} />
    ) : (
      <Login onSwitchToSignup={() => setIsSignup(true)} />
    );
  }

  if (!user.profileComplete) {
    return <Onboarding />;
  }

  return <Dashboard />;
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
