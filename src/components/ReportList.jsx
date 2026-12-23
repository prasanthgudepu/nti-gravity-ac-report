import React, { useState } from 'react';
import { Card, Button, Input } from './Shared';
import { Trash2, ChevronDown, ChevronUp, Search, Copy, Download, FileText, X, Edit2, Filter, PieChart } from 'lucide-react';
import { ProjectStats } from './ProjectStats';
import { useToast } from '../context/ToastContext';

/* ─── Shared helpers ───────────────────────────────────────── */
const CAM_COLOR = {
    A: { bg: 'rgba(0,180,216,0.12)', border: 'rgba(0,180,216,0.5)', text: '#00B4D8' },
    B: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.5)', text: '#F59E0B' },
};

const CamBadge = ({ cam }) => (
    <span style={{
        padding: '2px 8px',
        background: cam === 'A' ? 'var(--accent-primary)' : 'var(--accent-secondary)',
        color: '#000', borderRadius: '4px',
        fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.05em'
    }}>CAM {cam}</span>
);

/* Section divider label */
const SectionLabel = ({ children }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '0.9rem 0 0.5rem' }}>
        <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{children}</span>
        <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.07)' }} />
    </div>
);

/* Sensor pills */
const SensorPills = ({ settings }) => {
    if (!settings) return null;
    const pills = [
        { key: 'fps',     label: 'FPS',  color: '#00B4D8', bg: 'rgba(0,180,216,0.12)',  border: 'rgba(0,180,216,0.3)' },
        { key: 'iso',     label: 'ISO',  color: '#F59E0B', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)' },
        { key: 'wb',      label: 'WB',   color: '#10B981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)' },
        { key: 'shutter', label: 'Shut', color: '#A855F7', bg: 'rgba(168,85,247,0.12)', border: 'rgba(168,85,247,0.3)' },
        { key: 'tint',    label: 'Tint', color: '#EC4899', bg: 'rgba(236,72,153,0.12)', border: 'rgba(236,72,153,0.3)' },
    ];
    const hasPills = pills.some(p => settings[p.key] && settings[p.key] !== '0');
    if (!hasPills) return null;
    return (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {pills.map(({ key, label, color, bg, border }) =>
                settings[key] && settings[key] !== '0' ? (
                    <span key={key} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '3px 8px', background: bg, border: `1px solid ${border}`, borderRadius: '20px', fontSize: '0.75rem', color }}>
                        <span style={{ fontSize: '0.6rem', opacity: 0.8, textTransform: 'uppercase' }}>{label}</span>
                        <span style={{ fontWeight: 600 }}>{settings[key]}</span>
                    </span>
                ) : null
            )}
        </div>
    );
};

/* Tag chips for VFX / Lighting */
const TagChips = ({ tags, color, bg, border }) => {
    if (!tags || tags.length === 0) return null;
    return (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
            {tags.map(tag => (
                <span key={tag} style={{ padding: '2px 8px', background: bg, border: `1px solid ${border}`, borderRadius: '20px', fontSize: '0.72rem', color, fontWeight: 500 }}>
                    {tag}
                </span>
            ))}
        </div>
    );
};

const DataTile = ({ label, value }) => (
    <div style={{ background: 'var(--bg-input)', padding: '0.65rem 0.75rem', borderRadius: 'var(--radius-sm)', display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
        <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}>{value || '—'}</span>
    </div>
);

/* ─── Expanded detail body (shared between single & paired) ── */
const ExpandedDetail = ({ report, setViewPhoto, onEdit, onClone }) => {
    const camAccent = report.camera === 'B' ? CAM_COLOR.B : CAM_COLOR.A;
    const hasVfx = report.vfx && report.vfx.length > 0;
    const hasLights = report.lights && report.lights.length > 0;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>

            {/* OPTICS section */}
            <SectionLabel>Optics</SectionLabel>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                <DataTile label="Lens"   value={report.lens} />
                <DataTile label="T-Stop" value={report.stop} />
                <DataTile label="Focus"  value={report.focalDist} />
                <DataTile label="Filter" value={report.filter || 'Clear'} />
                <DataTile label="LUT"    value={report.lut} />
                <DataTile label="Height / Mount" value={`${report.height || '—'} · ${report.mount || '—'}`} />
            </div>

            {/* ENVIRONMENT section */}
            <SectionLabel>Environment</SectionLabel>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
                <DataTile label="Int / Ext"  value={report.intExt} />
                <DataTile label="Day / Night" value={report.dayNight} />
            </div>

            {/* SENSOR section */}
            {report.settings && (
                <>
                    <SectionLabel>Sensor</SectionLabel>
                    <SensorPills settings={report.settings} />
                </>
            )}

            {/* MEDIA section */}
            <SectionLabel>Media</SectionLabel>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
                <DataTile label="Roll / Card" value={report.card} />
                <DataTile label="Clip"        value={report.clip} />
            </div>

            {/* VFX section */}
            {hasVfx && (
                <>
                    <SectionLabel>VFX Requirements</SectionLabel>
                    <TagChips tags={report.vfx} color="#A855F7" bg="rgba(168,85,247,0.1)" border="rgba(168,85,247,0.3)" />
                </>
            )}

            {/* LIGHTING section */}
            {hasLights && (
                <>
                    <SectionLabel>Lighting Fixtures</SectionLabel>
                    <TagChips tags={report.lights} color="#F59E0B" bg="rgba(245,158,11,0.1)" border="rgba(245,158,11,0.3)" />
                </>
            )}

            {/* NOTES section */}
            {report.notes && (
                <>
                    <SectionLabel>Notes</SectionLabel>
                    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 'var(--radius-sm)', padding: '0.75rem' }}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{report.notes}</span>
                    </div>
                </>
            )}

            {/* REFERENCE FRAME */}
            {report.photo && (
                <>
                    <SectionLabel>Reference Frame</SectionLabel>
                    <div style={{ borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: `1px solid ${camAccent.border}` }}>
                        <img src={report.photo} alt="Reference" style={{ width: '100%', display: 'block', cursor: 'zoom-in' }}
                            onClick={() => setViewPhoto && setViewPhoto(report.photo)} />
                    </div>
                </>
            )}

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
                <Button variant="secondary" onClick={() => onEdit && onEdit(report)}><Edit2 size={16} /> Edit</Button>
                <Button variant="secondary" onClick={() => onClone && onClone(report)}><Copy size={16} /> New Shot</Button>
            </div>
        </div>
    );
};

/* ─── Paired Card (Cam A + Cam B same shot) ────────────────── */
const PairedReportCard = ({ camA, camB, onDelete, onClone, onEdit, setViewPhoto }) => {
    const [expanded, setExpanded] = useState(false);
    const [activeTab, setActiveTab] = useState('A');
    const time = camA.created_at
        ? new Date(camA.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : '';
    const activeReport = activeTab === 'A' ? camA : camB;

    return (
        <div style={{
            background: 'var(--bg-card)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
        }}>
            {/* Dual-colour top stripe */}
            <div style={{ display: 'flex', height: '3px' }}>
                <div style={{ flex: 1, background: '#00B4D8' }} />
                <div style={{ flex: 1, background: '#F59E0B' }} />
            </div>

            {/* Header */}
            <div onClick={() => setExpanded(v => !v)} style={{ padding: '0.85rem 1rem', cursor: 'pointer', userSelect: 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                            Scene {camA.scene} — Shot {camA.take}
                        </h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '0.75rem', padding: '1px 8px', background: 'rgba(0,180,216,0.15)', border: '1px solid rgba(0,180,216,0.35)', borderRadius: '12px', color: '#00B4D8', fontWeight: 600 }}>CAM A</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>+</span>
                            <span style={{ fontSize: '0.75rem', padding: '1px 8px', background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.35)', borderRadius: '12px', color: '#F59E0B', fontWeight: 600 }}>CAM B</span>
                            {camA.intExt && <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>· {camA.intExt} / {camA.dayNight}</span>}
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                        {time && <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{time}</span>}
                        {expanded ? <ChevronUp size={16} color="var(--text-secondary)" /> : <ChevronDown size={16} color="var(--text-secondary)" />}
                    </div>
                </div>

                {/* Collapsed preview */}
                {!expanded && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1px 1fr', marginTop: '10px' }}>
                        {[camA, camB].map((r, i) => (
                            <React.Fragment key={i}>
                                {i === 1 && <div style={{ background: 'rgba(255,255,255,0.07)', margin: '0 10px' }} />}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 8px' }}>
                                    {[['Lens', r.lens], ['T-Stop', r.stop], ['Focus', r.focalDist], ['Camera', r.cameraModel]].map(([lbl, val]) => (
                                        <div key={lbl} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                            <span style={{ fontSize: '0.62rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{lbl}</span>
                                            <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{val || '—'}</span>
                                        </div>
                                    ))}
                                </div>
                            </React.Fragment>
                        ))}
                    </div>
                )}
            </div>

            {/* Expanded — tabbed per-cam detail */}
            {expanded && (
                <div style={{ borderTop: '1px dashed rgba(255,255,255,0.08)' }}>
                    {/* Tab switcher */}
                    <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                        {[['A', '#00B4D8'], ['B', '#F59E0B']].map(([cam, color]) => (
                            <button key={cam} onClick={(e) => { e.stopPropagation(); setActiveTab(cam); }}
                                style={{ flex: 1, padding: '0.6rem', background: activeTab === cam ? `${color}18` : 'transparent', border: 'none', borderBottom: activeTab === cam ? `2px solid ${color}` : '2px solid transparent', color: activeTab === cam ? color : 'var(--text-secondary)', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s', letterSpacing: '0.05em' }}>
                                CAM {cam}
                            </button>
                        ))}
                    </div>

                    <div style={{ padding: '0.75rem 1rem 1rem' }}>
                        <ExpandedDetail report={activeReport} setViewPhoto={setViewPhoto} onEdit={onEdit} onClone={onClone} />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
                            <button onClick={() => onDelete && onDelete(activeReport.id)}
                                style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '5px 10px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '6px', color: '#EF4444', cursor: 'pointer', fontSize: '0.75rem' }}>
                                <Trash2 size={12} /> Delete CAM {activeTab}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

/* ─── Single swipeable card ────────────────────────────────── */
const SwipeableReportCard = ({ report, onClone, onEdit, onDelete, toggleExpand, expandedId, setViewPhoto }) => {
    const [offset, setOffset] = React.useState(0);
    const startX = React.useRef(null);
    const camColor = report.camera === 'B' ? CAM_COLOR.B.text : CAM_COLOR.A.text;

    const handleTouchStart = (e) => { startX.current = e.touches[0].clientX; };
    const handleTouchMove = (e) => {
        if (startX.current === null) return;
        const diff = e.touches[0].clientX - startX.current;
        if (diff < 0) setOffset(Math.max(diff, -80));
        else if (diff > 0 && offset < 0) setOffset(Math.min(0, offset + diff));
    };
    const handleTouchEnd = () => { setOffset(offset < -40 ? -80 : 0); startX.current = null; };
    const handleTouchCancel = () => { setOffset(0); startX.current = null; };

    return (
        <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 'var(--radius-md)' }}>
            {/* Swipe delete bg */}
            <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '80px', backgroundColor: 'var(--bg-card)', border: '1px solid #EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 'var(--radius-md)', color: '#EF4444', zIndex: 0 }}>
                <button onClick={() => { setOffset(0); onDelete(report.id); }}
                    style={{ background: 'rgba(239,68,68,0.1)', border: 'none', color: '#EF4444', width: '100%', height: '100%', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px', borderRadius: 'var(--radius-md)', transition: 'all 0.2s' }}
                    onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.2)'}
                    onMouseOut={e => e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.1)'}>
                    <Trash2 size={24} /><span style={{ fontSize: '0.7rem', fontWeight: 600 }}>Delete</span>
                </button>
            </div>

            <div onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd} onTouchCancel={handleTouchCancel}
                style={{ transform: `translateX(${offset}px)`, transition: startX.current !== null ? 'none' : 'transform 0.2s ease-out', zIndex: 1, position: 'relative', width: '100%' }}>

                <Card style={{ position: 'relative', width: '100%', borderLeft: `3px solid ${camColor}` }}>
                    {/* Collapsed header */}
                    <div onClick={() => toggleExpand(report.id)} style={{ cursor: 'pointer' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <div>
                                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: camColor, margin: 0 }}>
                                    Scene {report.scene} · Shot {report.take}
                                </h3>
                                {report.cameraModel && (
                                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{report.cameraModel}</span>
                                )}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                {report.camera && <CamBadge cam={report.camera} />}
                                {report.intExt && <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.06)', padding: '2px 6px', borderRadius: '4px' }}>{report.intExt} / {report.dayNight}</span>}
                                {report.created_at && <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{new Date(report.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
                                {expandedId === report.id ? <ChevronUp size={14} color="var(--text-secondary)" /> : <ChevronDown size={14} color="var(--text-secondary)" />}
                            </div>
                        </div>

                        {/* Quick optics row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', fontSize: '0.82rem' }}>
                            {[['Lens', report.lens], ['T-Stop', report.stop], ['Focus', report.focalDist]].map(([lbl, val]) => (
                                <div key={lbl}>
                                    <span style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{lbl}</span>
                                    <span style={{ fontWeight: 600 }}>{val || '—'}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Expanded detail */}
                    {expandedId === report.id && (
                        <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px dashed var(--border-color)' }}>
                            <ExpandedDetail report={report} setViewPhoto={setViewPhoto} onEdit={onEdit} onClone={onClone} />
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
};

/* ─── Main ReportList ──────────────────────────────────────── */
export const ReportList = ({ reports, onDelete, onClone, onEdit, globalSettings }) => {
    const [expandedId, setExpandedId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [viewPhoto, setViewPhoto] = useState(null);
    const { toast } = useToast();

    const [showStats, setShowStats] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [filterIntExt, setFilterIntExt] = useState('ALL');
    const [filterDayNight, setFilterDayNight] = useState('ALL');
    const [filterLens, setFilterLens] = useState('ALL');
    const [filterCamera, setFilterCamera] = useState('ALL');

    const toggleExpand = (id) => setExpandedId(expandedId === id ? null : id);

    const uniqueLenses = React.useMemo(() =>
        reports ? [...new Set(reports.map(r => r.lens).filter(Boolean))].sort() : []
    , [reports]);

    const filteredReports = React.useMemo(() => {
        const filtered = reports ? reports.filter(r => {
            const sl = searchTerm.toLowerCase();
            const matchesText = (
                (r.scene || '').toString().toLowerCase().includes(sl) ||
                (r.notes || '').toLowerCase().includes(sl) ||
                (r.card  || '').toLowerCase().includes(sl) ||
                (r.camera|| '').toLowerCase().includes(sl)
            );
            return matchesText
                && (filterIntExt   === 'ALL' || r.intExt   === filterIntExt)
                && (filterDayNight === 'ALL' || r.dayNight  === filterDayNight)
                && (filterLens     === 'ALL' || r.lens      === filterLens)
                && (filterCamera   === 'ALL' || r.camera    === filterCamera);
        }) : [];

        return filtered.sort((a, b) => {
            const sc = (a.scene || '').toString().localeCompare((b.scene || '').toString(), undefined, { numeric: true, sensitivity: 'base' });
            if (sc !== 0) return sc;
            return (parseInt(a.take) || 0) - (parseInt(b.take) || 0);
        });
    }, [reports, searchTerm, filterIntExt, filterDayNight, filterLens, filterCamera]);

    /* ── Two-pass grouping (pairs + singles) ── */
    const groupedItems = React.useMemo(() => {
        const pairedIds = new Set();
        const pairsMap  = {};

        if (filterCamera === 'ALL') {
            filteredReports.forEach(r => {
                if (r.camera === 'A' && !pairedIds.has(r.id)) {
                    const partner = filteredReports.find(b =>
                        b.camera === 'B' && b.scene === r.scene && b.take === r.take && !pairedIds.has(b.id)
                    );
                    if (partner) {
                        pairedIds.add(r.id); pairedIds.add(partner.id);
                        pairsMap[r.id] = { camA: r, camB: partner };
                    }
                }
            });
        }

        const items = [];
        filteredReports.forEach(r => {
            if (pairedIds.has(r.id)) {
                if (pairsMap[r.id]) items.push({ type: 'pair', ...pairsMap[r.id] });
            } else {
                items.push({ type: 'single', report: r });
            }
        });
        return items;
    }, [filteredReports, filterCamera]);

    if (!reports || reports.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                <p>No reports yet.</p>
                <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>Start a new shot to begin tracking.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4">
            {/* Toolbar */}
            <div className="flex flex-col gap-2 mb-2">
                <div className="flex gap-2">
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        <input type="text" placeholder="Search scene, notes…" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                            style={{ width: '100%', padding: '8px 8px 8px 32px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.9rem' }} />
                    </div>
                    <Button variant={showFilters ? 'primary' : 'secondary'} onClick={() => setShowFilters(!showFilters)} title="Filters" style={{ padding: '0 10px' }}>
                        <Filter size={18} />
                    </Button>
                </div>

                {showFilters && (
                    <div style={{ background: 'var(--bg-input)', padding: '0.75rem', borderRadius: 'var(--radius-md)', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', border: '1px solid var(--border-color)' }}>
                        {[
                            { value: filterIntExt,   set: setFilterIntExt,   opts: [['ALL','INT/EXT'],['INT','INT'],['EXT','EXT']] },
                            { value: filterDayNight, set: setFilterDayNight, opts: [['ALL','DAY/NIGHT'],['DAY','DAY'],['NIGHT','NIGHT']] },
                            { value: filterCamera,   set: setFilterCamera,   opts: [['ALL','📹 All Cams'],['A','📹 Cam A'],['B','📹 Cam B']] },
                        ].map(({ value, set, opts }, i) => (
                            <select key={i} value={value} onChange={e => set(e.target.value)} style={{ flex: 1, minWidth: '80px', fontSize: '0.8rem' }}>
                                {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                            </select>
                        ))}
                        <select value={filterLens} onChange={e => setFilterLens(e.target.value)} style={{ flex: 1, minWidth: '100px', fontSize: '0.8rem' }}>
                            <option value="ALL">All Lenses</option>
                            {uniqueLenses.map(l => <option key={l} value={l}>{l}</option>)}
                        </select>
                        {(filterIntExt !== 'ALL' || filterDayNight !== 'ALL' || filterLens !== 'ALL' || filterCamera !== 'ALL') && (
                            <button onClick={() => { setFilterIntExt('ALL'); setFilterDayNight('ALL'); setFilterLens('ALL'); setFilterCamera('ALL'); }}
                                style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
                                Clear
                            </button>
                        )}
                    </div>
                )}

                <div className="flex gap-2">
                    <Button variant={showStats ? 'primary' : 'secondary'} onClick={() => setShowStats(!showStats)}><PieChart size={16} /> Stats</Button>
                    <Button variant="secondary" onClick={async () => {
                        try {
                            const { exportToCSV } = await import('../utils/exporters');
                            const csvName = `Reports_${(globalSettings?.projectTitle || 'Project').replace(/\s+/g, '_')}.csv`;
                            exportToCSV(filteredReports, csvName);
                        } catch (e) {
                            toast.error(e.message || 'CSV export failed.');
                        }
                    }}>
                        <FileText size={16} /> CSV
                    </Button>
                    <Button variant="secondary" onClick={async () => {
                        try {
                            const { exportToPDF } = await import('../utils/exporters');
                            exportToPDF(filteredReports, globalSettings);
                        } catch (e) {
                            toast.error(e.message || 'PDF export failed.');
                        }
                    }}>
                        <Download size={16} /> PDF
                    </Button>
                </div>
            </div>

            {showStats && <ProjectStats reports={filteredReports} />}

            {groupedItems.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem', padding: '1rem' }}>
                    No matching reports found.
                </div>
            )}

            {groupedItems.map((item) =>
                item.type === 'pair' ? (
                    <PairedReportCard key={`pair-${item.camA.id}-${item.camB.id}`}
                        camA={item.camA} camB={item.camB}
                        onDelete={onDelete} onClone={onClone} onEdit={onEdit} setViewPhoto={setViewPhoto} />
                ) : (
                    <SwipeableReportCard key={item.report.id}
                        report={item.report}
                        onDelete={onDelete} onClone={onClone} onEdit={onEdit}
                        toggleExpand={toggleExpand} expandedId={expandedId} setViewPhoto={setViewPhoto} />
                )
            )}

            {/* Full-screen photo viewer */}
            {viewPhoto && (
                <div onClick={() => setViewPhoto(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <button onClick={() => setViewPhoto(null)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                        <X size={20} />
                    </button>
                    <img src={viewPhoto} alt="Full" style={{ maxWidth: '100%', maxHeight: '90vh', borderRadius: '8px', objectFit: 'contain' }} />
                </div>
            )}
        </div>
    );
};
