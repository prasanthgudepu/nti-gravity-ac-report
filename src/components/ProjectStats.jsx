import React from 'react';
import { HardDrive, Camera, Film, PieChart } from 'lucide-react';

export const ProjectStats = ({ reports }) => {
    if (!reports || reports.length === 0) return null;

    // Calculate Stats
    const storageSize = React.useMemo(() => {
        const totalBytes = JSON.stringify(reports).length;
        if (totalBytes > 1024 * 1024) {
            return `${(totalBytes / (1024 * 1024)).toFixed(2)} MB`;
        } else if (totalBytes > 1024) {
            return `${(totalBytes / 1024).toFixed(1)} KB`;
        }
        return `${totalBytes} B`;
    }, [reports]);

    // Lens Usage
    const topLens = React.useMemo(() => {
        const lensCounts = {};
        reports.forEach(r => {
            const lens = r.lens || 'Unknown';
            lensCounts[lens] = (lensCounts[lens] || 0) + 1;
        });
        const sortedLenses = Object.entries(lensCounts).sort((a, b) => b[1] - a[1]);
        return sortedLenses[0] ? sortedLenses[0][0] : '-';
    }, [reports]);

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '0.5rem',
            marginBottom: '1rem',
            background: 'var(--bg-card)',
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)'
        }}>
            <StatCard icon={<Film size={16} />} label="Total Shots" value={reports.length} />
            <StatCard icon={<HardDrive size={16} />} label="Storage" value={storageSize} />
            <StatCard icon={<Camera size={16} />} label="Top Lens" value={topLens} />
        </div>
    );
};

const StatCard = ({ icon, label, value }) => (
    <div className="flex flex-col items-center justify-center p-2 text-center" style={{ background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
        <div style={{ color: 'var(--accent-primary)', marginBottom: '4px' }}>{icon}</div>
        <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{label}</div>
        <div style={{ fontSize: '0.85rem', fontWeight: 'bold', wordBreak: 'break-word', lineHeight: '1.2' }}>{value}</div>
    </div>
);
