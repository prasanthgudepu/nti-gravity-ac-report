import React, { useState, useEffect, useMemo } from 'react';
import { Card, Input, Button, Select } from './Shared';
import { Dial } from './Dial';
import { CameraSettings } from './CameraSettings';
import { PhotoEditor } from './PhotoEditor';
import { Save, Camera as CameraIcon, Edit2, Loader, RotateCcw, X, AlertCircle } from 'lucide-react';
import { lensService } from '../services/lensService';
import { CAMERA_DATA, CAMERA_MODELS } from '../data/cameraData';
import { OPTICS } from '../utils/optics';
import { compressImage } from '../utils/imageUtils';
import { useAutosave, getDraft, clearDraft, formatDraftAge } from '../hooks/useAutosave';
import { useToast } from '../context/ToastContext';

const INITIAL_STATE = {
    // Context
    intExt: 'INT',
    dayNight: 'DAY',
    // Shot
    scene: '',
    take: '',
    // Media
    card: '',
    clip: '',
    // Optical
    lens: '',
    stop: '',
    focalDist: '',
    filter: '',
    lut: 'Rec709',
    // Settings
    settings: {
        fps: '24',
        shutter: '180',
        iso: '800',
        wb: '5600',
        tint: '0',
        nd: '0'
    },
    // Position
    tilt: '',
    roll: '',
    height: '',
    mount: '',
    // VFX & Lighting
    vfx: [], // Array of strings
    lights: [],
    lightingNotes: '',
    notes: '',
    photo: null // Base64 string
};

const T_STOPS = (() => {
    const baseStops = ['1.3', '1.4', '2.0', '2.8', '4.0', '5.6', '8.0', '11', '16', '22'];
    const fullList = [];
    baseStops.forEach((stop, index) => {
        fullList.push(stop);
        if (index < baseStops.length - 1) {
            for (let i = 1; i <= 9; i++) {
                fullList.push(`${stop} ${i}/10`);
            }
        }
    });
    return fullList;
})();

// Camera heights: 0'0" (Ground) up to 20'0", every inch
const CAMERA_HEIGHTS = (() => {
    const heights = [];
    for (let ft = 0; ft <= 20; ft++) {
        const maxInch = ft === 20 ? 0 : 11; // stop at 20'0"
        for (let inch = 0; inch <= maxInch; inch++) {
            if (ft === 0 && inch === 0) {
                heights.push("Ground");
            } else {
                heights.push(`${ft}'${inch}"`);
            }
        }
    }
    return heights;
})();

// All standard camera support / mounting systems used in film & TV production
const CAMERA_MOUNTS = [
    // --- Handheld & Body ---
    'Handheld',
    'Shoulder Rig',
    'EasyRig',
    'Body Mount',
    'Helmet Mount',
    // --- Stabilised ---
    'Steadicam',
    'Gimbal (3-axis)',
    'MōVI / Ronin',
    'Serene / Spring Arm',
    // --- Static Support ---
    'Tripod',
    'Fluid Head',
    'Hi-Hat',
    'Low Hat',
    'Ground Plate',
    'Baby Legs',
    'Mitchell Plate',
    'Spreader / Spider',
    // --- Dolly & Track ---
    'Dolly',
    'Doorway Dolly',
    'Skateboard Dolly',
    'Dolly Track (Straight)',
    'Dolly Track (Curved)',
    'Slider',
    // --- Crane & Jib ---
    'Jib Arm',
    'Jimmy Jib',
    'Technocrane',
    'Telescopic Crane',
    'Chapman Crane',
    'Condor / Cherry Picker',
    // --- Vehicle ---
    'Camera Car',
    'Process Trailer',
    'Russian Arm',
    'Suction Cup (Car)',
    'Motorcycle Mount',
    'Bicycle Mount',
    // --- Aerial ---
    'Drone / UAV',
    'Helicopter Mount',
    'Cable Cam / Wire Cam',
    // --- Remote & Motion Control ---
    'Remote Head',
    'Hot Head',
    'Motion Control (Moco)',
    'Bolt High Speed Head',
    // --- Specialty ---
    'Underwater Housing',
    'Snorkel / Probe',
    'Periscope Lens',
    'Ceiling / Overhead Rig',
    'Crash Cam',
];

const DEFAULT_TECH_STATE = {
    card: '',
    clip: '',
    lens: '',
    stop: '',
    focalDist: '',
    filter: '',
    lut: 'Rec709',
    settings: {
        fps: '24',
        shutter: '180',
        iso: '800',
        wb: '5600',
        tint: '0',
        nd: '0'
    },
    tilt: '',
    roll: '',
    height: '',
    mount: ''
};

export const ReportForm = ({ onSave, lastReport, globalSettings, onDataChange, initialData = null, projectId = null }) => {
    const { toast } = useToast();
    const [formError, setFormError] = useState('');
    // Shared State (Context)
    const [isEditingPhoto, setIsEditingPhoto] = useState(false);

    // Draft Recovery State
    const [pendingDraft, setPendingDraft] = useState(() => {
        // Only check for drafts when creating a new shot (not editing)
        if (initialData || !projectId) return null;
        return getDraft(projectId);
    });
    const [draftRestored, setDraftRestored] = useState(false);

    // DB Lens State
    const [dbLenses, setDbLenses] = useState({});
    const [loadingLenses, setLoadingLenses] = useState(true);

    useEffect(() => {
        let isCancelled = false;
        const fetchLenses = async () => {
            const timeoutId = setTimeout(() => {
                if (!isCancelled) setLoadingLenses(false);
            }, 3000);
            try {
                const lenses = await lensService.getAll();
                if (isCancelled) return;
                // Convert array of objects to a map { 'Series Name': ['15mm', '18mm'] }
                const lensMap = {};
                lenses.forEach(l => {
                    lensMap[l.series_name] = l.focal_lengths;
                });
                setDbLenses(lensMap);
            } catch (error) {
                if (!isCancelled) console.error("Failed to load lenses", error);
                // Fallback or empty state if network fails
            } finally {
                if (!isCancelled) {
                    clearTimeout(timeoutId);
                    setLoadingLenses(false);
                }
            }
        };
        fetchLenses();
        return () => { isCancelled = true; };
    }, []);
    // Helper to get initial state (lazy init)
    const getInitialCommon = () => {
        if (initialData) {
            return {
                intExt: initialData.intExt || 'INT',
                dayNight: initialData.dayNight || 'DAY',
                scene: initialData.scene || '',
                take: initialData.take || '',
                meter: initialData.meter || { key: '', fill: '', back: '', ambience: '' },
                vfx: initialData.vfx || [],
                lights: Array.isArray(initialData.lights) ? initialData.lights : (initialData.lights ? [initialData.lights] : []),
                lightingNotes: initialData.lightingNotes || '',
                notes: initialData.notes || '',
                photo: initialData.photo || null,
                cameraModel: initialData.cameraModel || '',
                lensKit: initialData.lensKit || ''
            };
        }
        if (lastReport) {
            return {
                intExt: lastReport.intExt || 'INT',
                dayNight: lastReport.dayNight || 'DAY',
                scene: lastReport.scene,
                take: String(parseInt(lastReport.take || '0') + 1),
                meter: { key: '', fill: '', back: '', ambience: '' },
                vfx: lastReport.vfx || [],
                lights: Array.isArray(lastReport.lights) ? lastReport.lights : (lastReport.lights ? [lastReport.lights] : []),
                lightingNotes: lastReport.lightingNotes || '',
                notes: '',
                photo: null
            };
        }
        return {
            intExt: 'INT',
            dayNight: 'DAY',
            scene: '',
            take: '',
            meter: { key: '', fill: '', back: '', ambience: '' },
            vfx: [],
            lights: [],
            lightingNotes: '',
            notes: '',
            photo: null
        };
    };

    const getInitialTech = (source) => ({
        card: source?.card || '',
        clip: source?.clip || '',
        lens: source?.lens || '',
        stop: source?.stop || '',
        focalDist: source?.focalDist || '',
        filter: source?.filter || '',
        lut: source?.lut || 'Rec709',
        settings: source?.settings || DEFAULT_TECH_STATE.settings,
        tilt: source?.tilt || '',
        roll: source?.roll || '',
        height: source?.height || '',
        mount: source?.mount || ''
    });

    const [common, setCommon] = useState(getInitialCommon);
    const [camA, setCamA] = useState(() => {
        if (initialData && initialData.camera !== 'B') return getInitialTech(initialData);
        if (lastReport) return getInitialTech(lastReport);
        return DEFAULT_TECH_STATE;
    });
    const [camB, setCamB] = useState(() => {
        if (initialData && initialData.camera === 'B') return getInitialTech(initialData);
        if (lastReport) return getInitialTech(lastReport);
        return DEFAULT_TECH_STATE;
    });

    const [activeCam, setActiveCam] = useState(() => initialData?.camera || 'A');
    const [useCamB, setUseCamB] = useState(false); // Does Cam B exist for this shot?

    // --- Auto-Save ---
    // Memoize state object to avoid unnecessary saves on unrelated renders
    const autosaveState = useMemo(() => ({ common, camA, camB, activeCam, useCamB }), [common, camA, camB, activeCam, useCamB]);
    useAutosave(projectId, autosaveState, !!initialData);

    // --- Draft Restore Handler ---
    const handleRestoreDraft = () => {
        if (!pendingDraft) return;
        const { state } = pendingDraft;
        setCommon(state.common);
        setCamA(state.camA);
        setCamB(state.camB);
        setActiveCam(state.activeCam);
        setUseCamB(state.useCamB);
        setDraftRestored(true);
        setPendingDraft(null);
    };

    const handleDiscardDraft = () => {
        clearDraft(projectId);
        setPendingDraft(null);
    };

    const lensOptions = (common.lensKit && dbLenses[common.lensKit])
        ? dbLenses[common.lensKit]
        : (globalSettings && globalSettings.lensKit && dbLenses[globalSettings.lensKit])
            ? dbLenses[globalSettings.lensKit]
            : (dbLenses['Zeiss - Supreme Primes'] // Fallback to our new name
                || Object.values(dbLenses)[0] // Or just whatever is first
                || []);

    // Helper to get/set current cam state
    const currentCam = activeCam === 'A' ? camA : camB;
    const setCam = (updates) => {
        if (activeCam === 'A') setCamA(prev => ({ ...prev, ...updates }));
        else setCamB(prev => ({ ...prev, ...updates }));
    };

    // Broadcast current state to parent (App) for SlateView
    useEffect(() => {
        if (onDataChange) {
            onDataChange({
                common: { ...common, camera: activeCam },
                currentCam: activeCam === 'A' ? camA : camB
            });
        }
    }, [common, camA, camB, activeCam, onDataChange]);

    const handleSubmit = (e) => {
        e.preventDefault();
        setFormError('');
        if (!common.scene || !common.take) {
            setFormError('Scene and Shot number are required.');
            return;
        }

        const reportsToSave = [];
        const timestamp = new Date().toISOString();

        if (initialData) {
            // EDIT MODE: Update existing report
            reportsToSave.push({
                ...initialData, // Keep ID and timestamp
                ...common,
                ...(activeCam === 'A' ? camA : camB),
                camera: initialData.camera // Keep original camera designation
            });
        } else {
            // CREATE MODE: New IDs
            // Prepare Report A
            reportsToSave.push({
                id: 'temp_' + Date.now().toString(36) + Math.random().toString(36).substr(2),
                timestamp,
                camera: 'A',
                ...common,
                ...camA
            });

            // Prepare Report B if enabled
            if (useCamB) {
                reportsToSave.push({
                    id: 'temp_' + (Date.now() + 1).toString(36) + Math.random().toString(36).substr(2),
                    timestamp,
                    camera: 'B',
                    ...common,
                    ...camB
                });
            }
        }

        onSave(reportsToSave);

        // Only clear/increment if we created a new shot
        if (!initialData) {
            clearDraft(projectId); // ✅ Clear draft after successful save
            setDraftRestored(false);
            setCommon(prev => ({ ...prev, take: String(parseInt(prev.take || '0') + 1), notes: '', photo: null }));
        }
    };

    const [dofData, setDofData] = useState(null);

    // Calculate DoF whenever relevant fields change
    useEffect(() => {
        // Need camera, lens, stop, focus
        if (!common.cameraModel || !currentCam.lens || !currentCam.stop || !currentCam.focalDist) {
            setDofData(null);
            return;
        }

        // Get CoC from Camera Model
        const camData = CAMERA_DATA.find(c => c.model === common.cameraModel);
        if (!camData) return;

        const focalLen = OPTICS.parseFocalLength(currentCam.lens);
        const aperture = OPTICS.parseAperture(currentCam.stop);
        const focusDist = OPTICS.parseDistance(currentCam.focalDist);

        if (focusDist) { // if valid distance (not infinity or null)
            const dof = OPTICS.calculateDoF(focalLen, aperture, focusDist, camData.coc);
            setDofData(dof);
        } else if (currentCam.focalDist === 'Inf') {
            // Handle infinity focus manually if needed, or just show Hyperfocal
            // For now, let's calculate Hyperfocal at least
            const H = (focalLen * focalLen) / (aperture * camData.coc) + focalLen;
            setDofData({ near: H, far: Infinity, total: Infinity, hyperfocal: H });
        } else {
            setDofData(null);
        }

    }, [common.cameraModel, currentCam.lens, currentCam.stop, currentCam.focalDist]);

    if (loadingLenses) {
        return (
            <div className="flex justify-center items-center p-8 text-gray-500 gap-2">
                <Loader className="animate-spin" size={20} /> Loading Lenses...
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" style={{ paddingBottom: '140px' }}>

            {/* Draft Recovery Banner */}
            {pendingDraft && (
                <div style={{
                    padding: '0.75rem 1rem',
                    backgroundColor: 'rgba(245, 158, 11, 0.12)',
                    border: '1px solid var(--accent-secondary)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.6rem'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <RotateCcw size={16} color="var(--accent-secondary)" />
                        <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--accent-secondary)' }}>
                            Unsaved Draft Found
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginLeft: 'auto' }}>
                            Saved {formatDraftAge(pendingDraft.savedAt)}
                        </span>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                        You have an unsaved shot from a previous session. Would you like to restore it?
                    </p>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                            type="button"
                            onClick={handleRestoreDraft}
                            style={{
                                flex: 1, padding: '0.5rem', borderRadius: 'var(--radius-sm)',
                                backgroundColor: 'var(--accent-secondary)', color: '#000',
                                fontWeight: 700, fontSize: '0.8rem', border: 'none', cursor: 'pointer'
                            }}
                        >
                            ✓ Restore Draft
                        </button>
                        <button
                            type="button"
                            onClick={handleDiscardDraft}
                            style={{
                                padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)',
                                backgroundColor: 'transparent', color: 'var(--text-secondary)',
                                border: '1px solid var(--border-color)', fontSize: '0.8rem', cursor: 'pointer'
                            }}
                        >
                            Discard
                        </button>
                    </div>
                </div>
            )}

            {/* Restored Draft Confirmation */}
            {draftRestored && (
                <div style={{
                    padding: '0.5rem 0.75rem',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    border: '1px solid #22C55E',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.78rem',
                    color: '#22C55E',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem'
                }}>
                    ✓ Draft restored — your previous work is back.
                </div>
            )}

            {/* Inline form validation error */}
            {formError && (
                <div style={{
                    padding: '0.6rem 0.75rem',
                    backgroundColor: 'rgba(239,68,68,0.1)',
                    border: '1px solid rgba(239,68,68,0.35)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.82rem', color: '#f87171',
                    display: 'flex', alignItems: 'center', gap: '0.4rem'
                }}>
                    <AlertCircle size={14} /> {formError}
                </div>
            )}

            {/* Persistent Camera Indicator */}
            <div style={{
                padding: '0.5rem',
                backgroundColor: activeCam === 'A' ? 'rgba(0, 180, 216, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                border: `1px solid ${activeCam === 'A' ? 'var(--accent-primary)' : 'var(--accent-secondary)'}`,
                borderRadius: 'var(--radius-md)',
                marginBottom: '0.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.85rem',
                fontWeight: 600
            }}>
                <span style={{
                    backgroundColor: activeCam === 'A' ? 'var(--accent-primary)' : 'var(--accent-secondary)',
                    color: '#000',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '0.75rem'
                }}>
                    {activeCam}
                </span>
                Currently editing: Camera {activeCam}
            </div>

            {/* Camera Toggle Tabs */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <button
                    type="button"
                    onClick={() => setActiveCam('A')}
                    style={{
                        flex: 1,
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        fontWeight: 'bold',
                        fontSize: '0.9rem',
                        border: activeCam === 'A' ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                        backgroundColor: activeCam === 'A' ? 'var(--accent-primary)' : 'var(--bg-input)',
                        color: activeCam === 'A' ? '#000' : 'var(--text-primary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        transition: 'all 0.2s'
                    }}
                >
                    <span style={{
                        fontSize: '1.2rem',
                        opacity: activeCam === 'A' ? 1 : 0.5
                    }}>📹</span>
                    CAM A
                </button>
                <div style={{ display: 'flex', flex: 1 }}>
                    {useCamB ? (
                        <button
                            type="button"
                            onClick={() => setActiveCam('B')}
                            style={{
                                flex: 1,
                                padding: '0.75rem 1rem',
                                borderRadius: 'var(--radius-md)',
                                borderTopRightRadius: 0,
                                borderBottomRightRadius: 0,
                                fontWeight: 'bold',
                                fontSize: '0.9rem',
                                border: activeCam === 'B' ? '2px solid var(--accent-secondary)' : '1px solid var(--border-color)',
                                backgroundColor: activeCam === 'B' ? 'var(--accent-secondary)' : 'var(--bg-input)',
                                color: activeCam === 'B' ? '#000' : 'var(--text-primary)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem',
                                transition: 'all 0.2s'
                            }}
                        >
                            <span style={{
                                fontSize: '1.2rem',
                                opacity: activeCam === 'B' ? 1 : 0.5
                            }}>📹</span>
                            CAM B
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() => { setUseCamB(true); setActiveCam('B'); }}
                            style={{
                                flex: 1,
                                padding: '0.75rem 1rem',
                                borderRadius: 'var(--radius-md)',
                                fontWeight: 'normal',
                                fontSize: '0.9rem',
                                border: '1px dashed var(--border-color)',
                                backgroundColor: 'var(--bg-input)',
                                color: 'var(--text-secondary)',
                                cursor: 'pointer',
                                opacity: 0.6,
                                transition: 'all 0.2s'
                            }}
                            title="Enable second camera for multi-cam shoots"
                        >
                            + Enable Cam B
                        </button>
                    )}
                    {useCamB && (
                        <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setUseCamB(false); setActiveCam('A'); }}
                            style={{
                                background: 'var(--bg-card)',
                                border: '1px solid var(--border-color)',
                                borderLeft: 'none',
                                padding: '0 12px',
                                color: '#EF4444',
                                borderTopRightRadius: '6px',
                                borderBottomRightRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '1rem',
                                fontWeight: 'bold'
                            }}
                            title="Disable Camera B"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>

            {/* Copy Settings Button (when on Cam B) */}
            {useCamB && activeCam === 'B' && (
                <button
                    type="button"
                    onClick={() => {
                        setCamB(prev => ({
                            ...prev,
                            lens: camA.lens,
                            stop: camA.stop,
                            focalDist: camA.focalDist,
                            filter: camA.filter,
                            lut: camA.lut,
                            settings: {
                                ...prev.settings,
                                fps: camA.settings.fps,
                                iso: camA.settings.iso,
                                shutter: camA.settings.shutter,
                                wb: camA.settings.wb,
                                tint: camA.settings.tint,
                                nd: camA.settings.nd
                            }
                        }));
                        toast.success('Settings copied from Camera A to Camera B.');
                    }}
                    style={{
                        width: '100%',
                        padding: '0.5rem',
                        marginBottom: '0.5rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid #F59E0B',
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        color: '#F59E0B',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(245, 158, 11, 0.2)'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(245, 158, 11, 0.1)'}
                >
                    📋 Copy Settings from Camera A
                </button>
            )}


            {/* Scene Context & Shot Info (SHARED) */}
            <Card className="flex flex-col gap-4">
                <div className="flex gap-4">
                    <Select
                        label="Int/Ext"
                        options={['INT', 'EXT']}
                        value={common.intExt}
                        onChange={(e) => setCommon({ ...common, intExt: e.target.value })}
                        containerStyle={{ flex: 1 }}
                    />
                    <Select
                        label="Day/Night"
                        options={['DAY', 'NIGHT']}
                        value={common.dayNight}
                        onChange={(e) => setCommon({ ...common, dayNight: e.target.value })}
                        containerStyle={{ flex: 1 }}
                    />
                </div>
                <div className="flex gap-4">
                    <Input
                        label="Scene"
                        value={common.scene}
                        onChange={(e) => setCommon({ ...common, scene: e.target.value })}
                        placeholder="101A"
                        containerStyle={{ flex: 1 }}
                        required
                    />
                    <Input
                        label="Shot"
                        value={common.take}
                        onChange={(e) => setCommon({ ...common, take: e.target.value })}
                        placeholder="1"
                        containerStyle={{ flex: 1 }}
                        required
                        inputMode="numeric"
                    />
                </div>

                {/* Camera & Lens Kit Selection (New Row) */}
                <div className="flex gap-4">
                    {/* Camera Selector */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Camera</label>
                        <select
                            value={common.cameraModel}
                            onChange={(e) => setCommon({ ...common, cameraModel: e.target.value })}
                            style={{
                                padding: '0.6rem', // Match button height roughly
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--border-color)',
                                backgroundColor: 'var(--bg-input)',
                                color: 'var(--text-primary)',
                                width: '100%'
                            }}
                        >
                            <option value="">Select Camera...</option>
                            {CAMERA_MODELS.map(cam => (
                                <option key={cam} value={cam}>{cam}</option>
                            ))}
                        </select>
                    </div>

                    {/* Lens Kit Selector */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Lens Kit</label>
                        <select
                            value={common.lensKit || (globalSettings?.lensKit || 'Zeiss - Supreme Primes')}
                            onChange={(e) => setCommon({ ...common, lensKit: e.target.value })}
                            style={{
                                padding: '0.6rem', // Match button height roughly
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--border-color)',
                                backgroundColor: 'var(--bg-input)',
                                color: 'var(--text-primary)',
                                width: '100%'
                            }}
                        >
                            <option value="">Select Lens Kit...</option>
                            {Object.keys(dbLenses).sort().map(kit => (
                                <option key={kit} value={kit}>{kit}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Tech specific to active cam */}
                <div className="flex gap-4">
                    <Input
                        label="Card"
                        value={currentCam.card}
                        onChange={(e) => setCam({ card: e.target.value })}
                        placeholder="A001"
                        containerStyle={{ flex: 1 }}
                    />
                    <Input
                        label="Clip"
                        value={currentCam.clip}
                        onChange={(e) => setCam({ clip: e.target.value })}
                        placeholder="C001"
                        containerStyle={{ flex: 1 }}
                    />
                </div>
            </Card>

            {/* Lens, Stop, Focus Dials (TECH SPECIFIC) */}
            <Card style={{
                borderLeft: `3px solid ${activeCam === 'B' ? '#F59E0B' : '#00B4D8'}`,
                transition: 'border-color 0.3s'
            }}>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'space-between', height: '200px' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <Dial
                            label="Lens"
                            items={lensOptions}
                            value={currentCam.lens}
                            onChange={(val) => setCam({ lens: val })}
                            height={180}
                            accentColor={activeCam === 'B' ? '#F59E0B' : 'var(--accent-primary)'}
                        />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <Dial
                            label="T-Stop"
                            items={T_STOPS}
                            value={currentCam.stop}
                            onChange={(val) => setCam({ stop: val })}
                            height={180}
                            accentColor={activeCam === 'B' ? '#F59E0B' : 'var(--accent-primary)'}
                        />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <Dial
                            label="Focus"
                            items={['Close', "2'", "2'6", "3'", "3'6", "4'", "5'", "6'", "7'", "8'", "10'", "12'", "15'", "20'", "30'", "50'", "100'", "Inf"]}
                            value={currentCam.focalDist}
                            onChange={(val) => setCam({ focalDist: val })}
                            height={180}
                            accentColor={activeCam === 'B' ? '#F59E0B' : 'var(--accent-primary)'}
                        />
                    </div>
                </div>

                {/* DoF Results Display */}
                {dofData && (
                    <div style={{
                        marginTop: '1rem',
                        padding: '0.75rem',
                        backgroundColor: 'rgba(0,0,0,0.3)',
                        borderRadius: 'var(--radius-sm)',
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 1fr',
                        gap: '8px',
                        textAlign: 'center',
                        fontSize: '0.8rem',
                        border: '1px solid var(--border-color)'
                    }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ color: 'var(--text-secondary)', marginBottom: '2px' }}>Near</span>
                            <span style={{ fontWeight: 'bold' }}>{OPTICS.formatDistance(dofData.near)}</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', borderLeft: '1px solid var(--border-color)', borderRight: '1px solid var(--border-color)' }}>
                            <span style={{ color: 'var(--text-secondary)', marginBottom: '2px' }}>Depth</span>
                            <span style={{ fontWeight: 'bold', color: 'var(--accent-primary)' }}>
                                {dofData.total === Infinity ? 'Inf' : OPTICS.formatDistance(dofData.total)}
                            </span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ color: 'var(--text-secondary)', marginBottom: '2px' }}>Far</span>
                            <span style={{ fontWeight: 'bold' }}>
                                {dofData.far === Infinity ? 'Inf' : OPTICS.formatDistance(dofData.far)}
                            </span>
                        </div>
                    </div>
                )}
            </Card>

            <div className="flex gap-4">
                <Input
                    label="Filters"
                    value={currentCam.filter}
                    onChange={(e) => setCam({ filter: e.target.value })}
                    placeholder="ND .3, BPM 1/8"
                    containerStyle={{ flex: 2 }}
                />
                <Input
                    label="LUT"
                    value={currentCam.lut}
                    onChange={(e) => setCam({ lut: e.target.value })}
                    placeholder="Rec709"
                    containerStyle={{ flex: 1 }}
                />
            </div>

            {/* Camera Settings (TECH SPECIFIC) */}
            <CameraSettings
                settings={currentCam.settings}
                onChange={(settings) => setCam({ settings })}
            />

            {/* Camera Position (TECH SPECIFIC) */}
            <Card style={{
                borderLeft: `3px solid ${activeCam === 'B' ? '#F59E0B' : '#00B4D8'}`,
                transition: 'border-color 0.3s'
            }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '1rem' }}>
                    Camera Position
                </label>
                <div className="flex gap-4 mb-4">
                    <Input
                        label="Tilt"
                        value={currentCam.tilt || ''}
                        onChange={(e) => setCam({ tilt: e.target.value })}
                        placeholder="0°"
                        containerStyle={{ flex: 1 }}
                    />
                    <Input
                        label="Roll"
                        value={currentCam.roll || ''}
                        onChange={(e) => setCam({ roll: e.target.value })}
                        placeholder="0°"
                        containerStyle={{ flex: 1 }}
                    />
                </div>
                <div style={{ display: 'flex', gap: '1rem', height: '200px' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <Dial
                            label="Height"
                            items={CAMERA_HEIGHTS}
                            value={currentCam.height || ''}
                            onChange={(val) => setCam({ height: val })}
                            height={180}
                            accentColor={activeCam === 'B' ? '#F59E0B' : 'var(--accent-primary)'}
                        />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <Dial
                            label="Mount"
                            items={CAMERA_MOUNTS}
                            value={currentCam.mount || ''}
                            onChange={(val) => setCam({ mount: val })}
                            height={180}
                            accentColor={activeCam === 'B' ? '#F59E0B' : 'var(--accent-primary)'}
                        />
                    </div>
                </div>
            </Card>


            {/* Meter Readings (SHARED) */}
            <Card>
                <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '1rem' }}>
                    Meter Readings (Stops)
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                        <Dial
                            label="Key"
                            items={T_STOPS}
                            value={common.meter?.key}
                            onChange={(val) => setCommon({ ...common, meter: { ...common.meter, key: val } })}
                            height={180}
                            accentColor={activeCam === 'B' ? '#F59E0B' : 'var(--accent-primary)'}
                        />
                    </div>
                    <div>
                        <Dial
                            label="Fill"
                            items={T_STOPS}
                            value={common.meter?.fill}
                            onChange={(val) => setCommon({ ...common, meter: { ...common.meter, fill: val } })}
                            height={180}
                            accentColor={activeCam === 'B' ? '#F59E0B' : 'var(--accent-primary)'}
                        />
                    </div>
                    <div>
                        <Dial
                            label="Back"
                            items={T_STOPS}
                            value={common.meter?.back}
                            onChange={(val) => setCommon({ ...common, meter: { ...common.meter, back: val } })}
                            height={180}
                            accentColor={activeCam === 'B' ? '#F59E0B' : 'var(--accent-primary)'}
                        />
                    </div>
                    <div>
                        <Dial
                            label="Ambience"
                            items={T_STOPS}
                            value={common.meter?.ambience}
                            onChange={(val) => setCommon({ ...common, meter: { ...common.meter, ambience: val } })}
                            height={180}
                            accentColor={activeCam === 'B' ? '#F59E0B' : 'var(--accent-primary)'}
                        />
                    </div>
                </div>
            </Card>

            {/* VFX & Lights (SHARED) */}
            <Card>
                {/* Section Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem' }}>
                    <div style={{ width: '3px', height: '18px', background: 'linear-gradient(to bottom, #A855F7, #6366F1)', borderRadius: '2px' }} />
                    <label style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        VFX &amp; Lighting
                    </label>
                </div>

                {/* VFX Requirements */}
                <div style={{ marginBottom: '1.25rem' }}>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, marginBottom: '0.6rem' }}>
                        VFX Requirements
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {[
                            { label: '2D Comp',      icon: '🖼️' },
                            { label: '3D Char',       icon: '🤖' },
                            { label: 'Green Screen',  icon: '🟩' },
                            { label: 'Blue Screen',   icon: '🟦' },
                            { label: 'Digi Makeup',   icon: '✨' },
                            { label: 'Set Extension', icon: '🏙️' },
                            { label: 'Plate Shot',    icon: '🎞️' },
                            { label: 'Ref Cube',      icon: '📦' },
                            { label: 'Tracking',      icon: '🎯' },
                            { label: 'Wire Work',     icon: '🦺' },
                            { label: 'Pyro',          icon: '🔥' },
                            { label: 'Rain/Water',    icon: '💧' },
                        ].map(({ label, icon }) => {
                            const isActive = common.vfx?.includes(label);
                            return (
                                <button
                                    key={label}
                                    type="button"
                                    onClick={() => {
                                        if (isActive) setCommon({ ...common, vfx: common.vfx.filter(x => x !== label) });
                                        else setCommon({ ...common, vfx: [...(common.vfx || []), label] });
                                    }}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '5px',
                                        padding: '5px 12px',
                                        borderRadius: '20px',
                                        fontSize: '0.8rem', fontWeight: 600,
                                        cursor: 'pointer',
                                        transition: 'all 0.15s',
                                        background: isActive ? 'rgba(168,85,247,0.15)' : 'var(--bg-input)',
                                        border: isActive ? '1px solid rgba(168,85,247,0.6)' : '1px solid rgba(255,255,255,0.08)',
                                        color: isActive ? '#A855F7' : 'var(--text-secondary)',
                                        minHeight: 'unset', minWidth: 'unset',
                                    }}
                                >
                                    <span style={{ fontSize: '0.8rem' }}>{icon}</span> {label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Divider */}
                <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '1.25rem' }} />

                {/* Lighting Setup */}
                <div>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, marginBottom: '0.6rem' }}>
                        Lighting Setup
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '0.75rem' }}>
                        {[
                            { label: 'Natural',    icon: '☀️' },
                            { label: 'HMI',        icon: '💡' },
                            { label: 'Tungsten',   icon: '🔆' },
                            { label: 'LED Panel',  icon: '📺' },
                            { label: 'SkyPanel',   icon: '🌤️' },
                            { label: 'Arri M-Series', icon: '🔦' },
                            { label: 'Kino Flo',   icon: '🪄' },
                            { label: 'China Ball',  icon: '🏮' },
                            { label: 'Practicals', icon: '🔌' },
                            { label: 'Neon/RGB',   icon: '🌈' },
                            { label: 'Flame',      icon: '🕯️' },
                            { label: 'No Lights',  icon: '🌑' },
                        ].map(({ label, icon }) => {
                            const currentLights = Array.isArray(common.lights) ? common.lights : (common.lights ? [common.lights] : []);
                            const isActive = currentLights.includes(label);
                            return (
                                <button
                                    key={label}
                                    type="button"
                                    onClick={() => {
                                        const prev = Array.isArray(common.lights) ? common.lights : (common.lights ? [common.lights] : []);
                                        if (isActive) setCommon({ ...common, lights: prev.filter(x => x !== label) });
                                        else setCommon({ ...common, lights: [...prev, label] });
                                    }}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '5px',
                                        padding: '5px 12px',
                                        borderRadius: '20px',
                                        fontSize: '0.8rem', fontWeight: 600,
                                        cursor: 'pointer',
                                        transition: 'all 0.15s',
                                        background: isActive ? 'rgba(245,158,11,0.15)' : 'var(--bg-input)',
                                        border: isActive ? '1px solid rgba(245,158,11,0.6)' : '1px solid rgba(255,255,255,0.08)',
                                        color: isActive ? '#F59E0B' : 'var(--text-secondary)',
                                        minHeight: 'unset', minWidth: 'unset',
                                    }}
                                >
                                    <span style={{ fontSize: '0.8rem' }}>{icon}</span> {label}
                                </button>
                            );
                        })}
                    </div>

                    {/* Lighting Notes inline */}
                    <textarea
                        value={common.lightingNotes || ''}
                        onChange={(e) => setCommon({ ...common, lightingNotes: e.target.value })}
                        placeholder="Lighting notes, ratios, setup details…"
                        rows={2}
                        style={{ width: '100%', resize: 'vertical', fontSize: '0.85rem', marginTop: '0.5rem' }}
                    />
                </div>
            </Card>

            {/* Notes (SHARED) */}
            <Card>
                <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
                    Notes
                </label>
                <textarea
                    value={common.notes}
                    onChange={(e) => setCommon({ ...common, notes: e.target.value })}
                    placeholder="e.g. Good for action"
                    style={{ width: '100%', minHeight: '80px', resize: 'vertical' }}
                />
            </Card>

            {/* Photo Capture (SHARED) */}
            <Card>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                        Reference Photo
                    </label>
                    <div style={{ position: 'relative' }}>
                        <input
                            type="file"
                            accept="image/*"
                            id="photo-upload"
                            style={{ display: 'none' }}
                            onChange={async (e) => {
                                if (e.target.files && e.target.files[0]) {
                                    try {
                                        const compressed = await compressImage(e.target.files[0], 800, 0.6);
                                        setCommon(prev => ({ ...prev, photo: compressed }));
                                    } catch (err) {
                                        console.error("Compression failed", err);
                                        toast.error('Failed to process image. Try a smaller file.');
                                    }
                                }
                            }}
                        />
                        <label
                            htmlFor="photo-upload"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                background: 'var(--bg-input)',
                                border: '1px solid var(--border-color)',
                                padding: '0.4rem 0.8rem',
                                borderRadius: 'var(--radius-sm)',
                                cursor: 'pointer',
                                fontSize: '0.8rem'
                            }}
                        >
                            <CameraIcon size={16} />
                            {common.photo ? 'Change Photo' : 'Add Photo'}
                        </label>
                    </div>
                </div>
                {common.photo && (
                    <div style={{ marginTop: '1rem', position: 'relative' }}>
                        <img
                            src={common.photo}
                            alt="Reference"
                            style={{ width: '100%', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}
                        />
                        <div style={{ position: 'absolute', top: '8px', right: '8px', display: 'flex', gap: '8px' }}>
                            <button
                                type="button"
                                onClick={() => setIsEditingPhoto(true)}
                                style={{
                                    background: 'rgba(0,0,0,0.7)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '32px',
                                    height: '32px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer'
                                }}
                                title="Draw / Annotate"
                            >
                                <Edit2 size={16} />
                            </button>
                            <button
                                type="button"
                                onClick={() => setCommon(prev => ({ ...prev, photo: null }))}
                                style={{
                                    background: 'rgba(239, 68, 68, 0.9)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '32px',
                                    height: '32px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer'
                                }}
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                )}
            </Card>

            {/* Photo Editor Overlay */}
            {isEditingPhoto && common.photo && (
                <PhotoEditor
                    imageSrc={common.photo}
                    onSave={(newImage) => {
                        setCommon(prev => ({ ...prev, photo: newImage }));
                        setIsEditingPhoto(false);
                    }}
                    onCancel={() => setIsEditingPhoto(false)}
                />
            )}

            {/* Sticky Save Bar — sits above the fixed bottom nav (64px) */}
            <div style={{
                position: 'fixed',
                bottom: '64px',
                left: 0,
                right: 0,
                zIndex: 9,
                padding: '0.6rem 1rem',
                backgroundColor: 'var(--bg-dark)',
                borderTop: '1px solid var(--border-color)',
                boxShadow: '0 -4px 20px rgba(0,0,0,0.4)',
                display: 'flex',
                gap: '0.75rem',
                alignItems: 'center',
            }}>
                {/* Autosave indicator */}
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', flex: 1, whiteSpace: 'nowrap' }}>
                    {initialData ? '✏️ Editing report' : '💾 Draft auto-saved'}
                </span>
                <button
                    type="submit"
                    style={{
                        flex: '0 0 auto',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '0.65rem 1.4rem',
                        backgroundColor: 'var(--accent-primary)',
                        color: '#000',
                        border: 'none',
                        borderRadius: 'var(--radius-md)',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        minHeight: '44px',
                        transition: 'opacity 0.15s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                    onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                >
                    <Save size={17} />
                    {useCamB ? 'Save Both' : 'Save Shot'}
                </button>
            </div>

        </form>
    );
};
