
{/* Camera Position */ }
<Card>
    <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '1rem' }}>
        Camera Position
    </label>
    <div className="flex gap-4 mb-4">
        <Input
            label="Tilt"
            value={formData.tilt || ''}
            onChange={(e) => setFormData({ ...formData, tilt: e.target.value })}
            placeholder="0"
            containerStyle={{ flex: 1 }}
        />
        <Input
            label="Roll"
            value={formData.roll || ''}
            onChange={(e) => setFormData({ ...formData, roll: e.target.value })}
            placeholder="0"
            containerStyle={{ flex: 1 }}
        />
    </div>
    <div className="flex gap-4">
        <Input
            label="Height"
            value={formData.height || ''}
            onChange={(e) => setFormData({ ...formData, height: e.target.value })}
            placeholder="Eye"
            containerStyle={{ flex: 1 }}
        />
        <Input
            label="Mount"
            value={formData.mount || ''}
            onChange={(e) => setFormData({ ...formData, mount: e.target.value })}
            placeholder="Dolly"
            containerStyle={{ flex: 1 }}
        />
    </div>
</Card>

{/* VFX & Lights */ }
<Card>
    <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '1rem' }}>
        VFX & Lighting
    </label>

    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1rem' }}>
        {['2D Comp', '3D Char', 'Blue Screen', 'Green Screen', 'Digi Makeup', 'Set Ext.', 'Plate', 'Ref Cube', 'Tracking'].map(opt => (
            <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                <input
                    type="checkbox"
                    checked={formData.vfx?.includes(opt)}
                    onChange={(e) => {
                        if (e.target.checked) setFormData({ ...formData, vfx: [...(formData.vfx || []), opt] });
                        else setFormData({ ...formData, vfx: formData.vfx?.filter(x => x !== opt) });
                    }}
                />
                {opt}
            </label>
        ))}
    </div>

    <div className="flex gap-4">
        <Select
            label="Lights Used"
            options={['Day', 'Warm', 'Mixed', 'Tungsten', 'HMI']}
            value={formData.lights}
            onChange={(e) => setFormData({ ...formData, lights: e.target.value })}
            containerStyle={{ flex: 1 }}
        />
    </div>
</Card>
