import React, { useState, useEffect } from 'react';
import { Card, Button } from '../Shared';
import { Plus, Folder, Calendar, Trash2, Edit2, FileText, MoreVertical, FileSpreadsheet, FileJson } from 'lucide-react';
import { reportService } from '../../services/reportService';
import { useToast } from '../../context/ToastContext';

// Individual project card — extracted for clarity
const ProjectCard = ({ project, onSelectProject, onNewShot, onEdit, onDelete, activeMenuId, setActiveMenuId }) => {
    const [hovered, setHovered] = useState(false);
    const { toast } = useToast();
    const isMenuOpen = activeMenuId === project.id;

    const mapReport = (r) => ({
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
    });

    const handleExportCSV = async (e) => {
        e.stopPropagation();
        setActiveMenuId(null);
        try {
            const [{ exportToCSV }, reports] = await Promise.all([
                import('../../utils/exporters'),
                reportService.getByProject(project.id),
            ]);
            const formatted = reports.map(mapReport);
            exportToCSV(formatted, `Reports_${project.title}`);
        } catch {
            toast.error('Failed to export CSV.');
        }
    };

    const handleExportJSON = async (e) => {
        e.stopPropagation();
        setActiveMenuId(null);
        try {
            const [{ downloadJSON }, reports] = await Promise.all([
                import('../../utils/exporters'),
                reportService.getByProject(project.id),
            ]);
            const formatted = reports.map(mapReport);
            downloadJSON(formatted, `Backup_${project.title}`);
        } catch {
            toast.error('Failed to export JSON.');
        }
    };

    const createdDate = project.created_at || project.createdAt;

    return (
        <div
            style={{ position: 'relative' }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <div style={{
                backgroundColor: 'var(--bg-card)',
                borderRadius: 'var(--radius-md)',
                border: `1px solid ${hovered ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                overflow: 'hidden',
                transition: 'border-color 0.2s, transform 0.2s, box-shadow 0.2s',
                transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
                boxShadow: hovered ? '0 8px 24px rgba(0, 180, 216, 0.15)' : '0 2px 8px rgba(0,0,0,0.2)',
                display: 'flex',
                flexDirection: 'column',
            }}>

                {/* Card Body — click to open history */}
                <div
                    onClick={() => onSelectProject(project)}
                    style={{ padding: '1rem', flex: 1, cursor: 'pointer' }}
                >
                    {/* Top row: title + overflow menu */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.6rem' }}>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--accent-primary)', lineHeight: 1.3 }}>
                            {project.title}
                        </h3>

                        {/* ⋯ overflow menu button */}
                        <div style={{ position: 'relative', flexShrink: 0 }}>
                            <button
                                onClick={(e) => { e.stopPropagation(); setActiveMenuId(isMenuOpen ? null : project.id); }}
                                style={{
                                    background: 'none', border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--radius-sm)', padding: '4px 6px',
                                    color: 'var(--text-secondary)', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center',
                                    minHeight: '32px', minWidth: '32px', justifyContent: 'center'
                                }}
                                title="More options"
                            >
                                <MoreVertical size={15} />
                            </button>

                            {isMenuOpen && (
                                <div style={{
                                    position: 'absolute', top: '110%', right: 0, zIndex: 50,
                                    background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--radius-md)', boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                                    minWidth: '160px', overflow: 'hidden'
                                }}>
                                    {[
                                        { icon: <Edit2 size={14} />, label: 'Edit Project', color: 'var(--text-primary)', action: (e) => { e.stopPropagation(); setActiveMenuId(null); onEdit(project); } },
                                        { icon: <FileSpreadsheet size={14} />, label: 'Export CSV', color: '#10B981', action: handleExportCSV },
                                        { icon: <FileJson size={14} />, label: 'Backup JSON', color: 'var(--accent-secondary)', action: handleExportJSON },
                                        { icon: <Trash2 size={14} />, label: 'Delete', color: '#EF4444', action: (e) => { e.stopPropagation(); setActiveMenuId(null); onDelete(project); }, border: true },
                                    ].map(({ icon, label, color, action, border }) => (
                                        <button
                                            key={label}
                                            onClick={action}
                                            style={{
                                                display: 'flex', alignItems: 'center', gap: '10px',
                                                width: '100%', padding: '10px 14px', background: 'none',
                                                border: 'none', borderTop: border ? '1px solid var(--border-color)' : 'none',
                                                color, cursor: 'pointer', fontSize: '0.85rem', textAlign: 'left',
                                                minHeight: '44px'
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-input)'}
                                            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                        >
                                            {icon} {label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Metadata */}
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        {project.production && <span>🎬 {project.production}</span>}
                        {project.director && <span>🎬 Dir: {project.director}</span>}
                        {project.dop && <span>📷 DOP: {project.dop}</span>}
                        {createdDate && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px', fontSize: '0.75rem', opacity: 0.7 }}>
                                <Calendar size={11} />
                                {new Date(createdDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                        )}
                    </div>
                </div>

                {/* Action Footer */}
                <div style={{
                    display: 'grid', gridTemplateColumns: '1fr 1fr',
                    borderTop: '1px solid var(--border-color)',
                }}>
                    <button
                        onClick={(e) => { e.stopPropagation(); onNewShot(project); }}
                        style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                            padding: '0.7rem', background: 'var(--accent-primary)', border: 'none',
                            color: '#000', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                            transition: 'opacity 0.15s', minHeight: '44px'
                        }}
                        onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                        onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                    >
                        <Plus size={15} /> New Shot
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onSelectProject(project); }}
                        style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                            padding: '0.7rem', background: 'var(--bg-input)',
                            borderLeft: '1px solid var(--border-color)',
                            color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer',
                            transition: 'background 0.15s', minHeight: '44px'
                        }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--border-color)'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'var(--bg-input)'}
                    >
                        <FileText size={15} /> History
                    </button>
                </div>
            </div>
        </div>
    );
};

export const ProjectList = ({ projects, onCreateNew, onSelectProject, onEdit, onDelete, onNewShot }) => {
    const [activeMenuId, setActiveMenuId] = useState(null);

    // Close menu when clicking anywhere outside
    useEffect(() => {
        const close = () => setActiveMenuId(null);
        document.addEventListener('click', close);
        return () => document.removeEventListener('click', close);
    }, []);

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-xl font-bold">Projects</h1>
                <Button onClick={onCreateNew} variant="primary">
                    <Plus size={18} /> New Project
                </Button>
            </div>

            {projects.length === 0 ? (
                <div style={{
                    textAlign: 'center', padding: '4rem 2rem',
                    color: 'var(--text-secondary)',
                    border: '1px dashed var(--border-color)',
                    borderRadius: 'var(--radius-md)'
                }}>
                    <Folder size={48} style={{ marginBottom: '1rem', opacity: 0.4 }} />
                    <p style={{ fontWeight: 600, marginBottom: '0.4rem' }}>No projects yet</p>
                    <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>Create your first project to start tracking.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                    {projects.map(project => (
                        <ProjectCard
                            key={project.id}
                            project={project}
                            onSelectProject={onSelectProject}
                            onNewShot={onNewShot}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            activeMenuId={activeMenuId}
                            setActiveMenuId={setActiveMenuId}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};
