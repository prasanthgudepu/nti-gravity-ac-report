import React, { useState, useEffect } from 'react';
import { Card, Input, Button } from '../Shared';
import { lensService } from '../../services/lensService';
import { X, Save, Loader } from 'lucide-react';

export const CreateProject = ({ onSave, onCancel, initialData = null }) => {
    const [title, setTitle] = useState('');
    const [production, setProduction] = useState('');
    const [director, setDirector] = useState('');
    const [dop, setDop] = useState('');
    const [lensKit, setLensKit] = useState('');

    // Lens data state
    const [availableLenses, setAvailableLenses] = useState([]);
    const [loadingLenses, setLoadingLenses] = useState(true);

    useEffect(() => {
        const fetchLenses = async () => {
            try {
                const lenses = await lensService.getAll();
                const sortedNames = lenses.map(l => l.series_name).sort();
                setAvailableLenses(sortedNames);

                // If making a new project, default to the first available lens (or Zeiss if it's there)
                if (!initialData) {
                    const defaultLens = sortedNames.find(n => n.includes('Zeiss - Supreme Primes')) || sortedNames[0] || '';
                    setLensKit(defaultLens);
                }
            } catch (err) {
                console.error("Failed to fetch lenses for creation form", err);
            } finally {
                setLoadingLenses(false);
            }
        };
        fetchLenses();
    }, [initialData]);

    useEffect(() => {
        if (initialData) {
            setTitle(initialData.title || '');
            setProduction(initialData.production || '');
            setDirector(initialData.director || '');
            setDop(initialData.dop || '');
            if (initialData.lensKit) setLensKit(initialData.lensKit);
        }
    }, [initialData]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            ...initialData,
            title,
            production,
            director,
            dop,
            lensKit,
            createdAt: initialData?.createdAt || new Date().toISOString()
        });
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <Card style={{ width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold">{initialData ? 'Edit Project' : 'New Project'}</h2>
                    <button onClick={onCancel} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <Input label="Project Title" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Commercial Spot 1" />
                    <Input label="Production House" value={production} onChange={(e) => setProduction(e.target.value)} />

                    <div className="flex gap-4">
                        <div style={{ flex: 1 }}>
                            <Input label="Director" value={director} onChange={(e) => setDirector(e.target.value)} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <Input label="Cinematographer (DOP)" value={dop} onChange={(e) => setDop(e.target.value)} />
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Default Lens Kit</label>
                        {loadingLenses ? (
                            <div className="flex items-center gap-2 text-sm text-gray-400 p-2">
                                <Loader className="animate-spin" size={14} /> Loading Lenses...
                            </div>
                        ) : (
                            <select
                                value={lensKit}
                                onChange={(e) => setLensKit(e.target.value)}
                                style={{
                                    padding: '0.6rem',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--border-color)',
                                    backgroundColor: 'var(--bg-input)',
                                    color: 'var(--text-primary)',
                                    width: '100%'
                                }}
                            >
                                {availableLenses.map(kit => (
                                    <option key={kit} value={kit}>{kit}</option>
                                ))}
                            </select>
                        )}
                    </div>

                    <div className="flex justify-end gap-2 mt-4">
                        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                        <Button type="submit" variant="primary"><Save size={18} /> {initialData ? 'Update Project' : 'Create Project'}</Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};
