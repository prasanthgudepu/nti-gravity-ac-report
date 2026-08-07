import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export const SlateView = ({ onClose, common, currentCam, globalSettings }) => {
    const [isClapped, setIsClapped] = useState(false);
    const [time, setTime] = useState(new Date());

    // Update time every second
    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const handleClap = () => {
        setIsClapped(true);
        // Reset after flash
        setTimeout(() => setIsClapped(false), 200);
    };

    // Derived Data
    const scene = common.scene || '---';
    const take = common.take || '-';
    const cam = common.cameraModel || 'Cam';
    const activeCam = common.camera || 'A'; // Assuming we pass this or derive it

    // Tech specs often needed on slate
    const fps = currentCam.fps || '24';
    const iso = currentCam.iso || '800';
    const wb = currentCam.wb || '5600';
    const shutter = currentCam.shutter || '180';

    return (
        <div
            onClick={handleClap}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: isClapped ? 'white' : 'black',
                color: isClapped ? 'black' : 'white',
                zIndex: 9999,
                display: 'flex',
                flexDirection: 'column',
                userSelect: 'none',
                cursor: 'pointer'
            }}
        >
            {/* Close Button (Absolute) */}
            <button
                onClick={(e) => { e.stopPropagation(); onClose(); }}
                style={{
                    position: 'absolute',
                    top: '20px',
                    right: '20px',
                    background: 'rgba(50,50,50,0.5)',
                    border: 'none',
                    borderRadius: '50%',
                    padding: '10px',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}
            >
                <X size={24} />
            </button>

            {/* Header: Production & Date */}
            <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', padding: '20px', borderBottom: '2px solid white', alignItems: 'flex-end' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{globalSettings.production || 'PRODUCTION NAME'}</span>
                    <span style={{ fontSize: '1rem', opacity: 0.8 }}>DP: {globalSettings.cinematographer || 'DP NAME'}</span>
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', fontFamily: 'monospace' }}>
                    {time.toLocaleDateString()} {time.toLocaleTimeString()}
                </div>
            </div>

            {/* Main Content: SCENE / TAKE aligned for visibility */}
            <div style={{ flex: 3, display: 'flex', borderBottom: '2px solid white' }}>
                {/* Scene */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRight: '2px solid white' }}>
                    <span style={{ fontSize: 'clamp(1rem, 3vw, 1.5rem)', textTransform: 'uppercase', opacity: 0.6 }}>SCENE</span>
                    <span style={{ fontSize: 'clamp(3rem, 15vw, 8rem)', fontWeight: 'bold', lineHeight: 1 }}>{scene}</span>
                </div>
                {/* Shot */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: 'clamp(1rem, 3vw, 1.5rem)', textTransform: 'uppercase', opacity: 0.6 }}>SHOT</span>
                    <span style={{ fontSize: 'clamp(3rem, 15vw, 8rem)', fontWeight: 'bold', lineHeight: 1 }}>{take}</span>
                </div>
            </div>

            {/* Bottom Row: Tech Specs */}
            <div style={{ flex: 1.5, display: 'flex' }}>
                {/* Camera Badge */}
                <div style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isClapped ? 'black' : 'var(--accent-primary)',
                    color: isClapped ? 'white' : 'black',
                    fontSize: 'clamp(3rem, 12vw, 6rem)',
                    fontWeight: 'bold'
                }}>
                    {activeCam}
                </div>

                {/* Tech Grid */}
                <div style={{ flex: 3, display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', padding: '10px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: 'clamp(0.6rem, 2vw, 0.8rem)', opacity: 0.6 }}>FPS</span>
                        <span style={{ fontSize: 'clamp(1rem, 3vw, 1.5rem)', fontWeight: 'bold' }}>{fps}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: 'clamp(0.6rem, 2vw, 0.8rem)', opacity: 0.6 }}>ISO</span>
                        <span style={{ fontSize: 'clamp(1rem, 3vw, 1.5rem)', fontWeight: 'bold' }}>{iso}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: 'clamp(0.6rem, 2vw, 0.8rem)', opacity: 0.6 }}>SHUTTER</span>
                        <span style={{ fontSize: 'clamp(1rem, 3vw, 1.5rem)', fontWeight: 'bold' }}>{shutter}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: 'clamp(0.6rem, 2vw, 0.8rem)', opacity: 0.6 }}>WB</span>
                        <span style={{ fontSize: 'clamp(1rem, 3vw, 1.5rem)', fontWeight: 'bold' }}>{wb}</span>
                    </div>
                </div>
            </div>

            {/* Clap Hint */}
            <div style={{ position: 'absolute', bottom: '10px', width: '100%', textAlign: 'center', opacity: 0.3, fontSize: '0.8rem' }}>
                TAP SCREEN TO SYNC CLAP
            </div>
        </div>
    );
};
