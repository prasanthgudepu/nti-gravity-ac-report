import React from 'react';
import { Card, Select, Input } from './Shared';

const FPS_OPTIONS = ['23.976', '24', '25', '29.97', '30', '40', '48', '50', '60', 'High'];
const SHUTTER_OPTIONS = ['11.2', '22.5', '45', '90', '144', '172.8', '180', '270', '356'];
const ISO_OPTIONS = ['160', '200', '400', '800', '1280', '1600', '3200'];
const ND_OPTIONS = ['Clear', '0.6', '1.2', '1.8'];
const WB_OPTIONS = ['3200', '4300', '5600', '6500', '7500'];

export const CameraSettings = ({ settings, onChange }) => {
    const handleChange = (key, value) => {
        onChange({ ...settings, [key]: value });
    };

    return (
        <Card>
            <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '1rem' }}>
                Camera Settings
            </label>

            <div className="flex flex-col gap-4">
                {/* Row 1: FPS & Shutter */}
                <div className="flex gap-4">
                    <Select
                        label="FPS"
                        options={FPS_OPTIONS}
                        value={settings.fps}
                        onChange={(e) => handleChange('fps', e.target.value)}
                        containerStyle={{ flex: 1 }}
                    />
                    <Select
                        label="Shutter (°)"
                        options={SHUTTER_OPTIONS}
                        value={settings.shutter}
                        onChange={(e) => handleChange('shutter', e.target.value)}
                        containerStyle={{ flex: 1 }}
                    />
                </div>

                {/* Row 2: ISO & ND */}
                <div className="flex gap-4">
                    <Select
                        label="ISO"
                        options={ISO_OPTIONS}
                        value={settings.iso}
                        onChange={(e) => handleChange('iso', e.target.value)}
                        containerStyle={{ flex: 1 }}
                    />
                    <Select
                        label="Internal ND"
                        options={ND_OPTIONS}
                        value={settings.nd}
                        onChange={(e) => handleChange('nd', e.target.value)}
                        containerStyle={{ flex: 1 }}
                    />
                </div>

                {/* Row 3: WB & Tint */}
                <div className="flex gap-4">
                    <div style={{ flex: 1, display: 'flex', gap: '0.5rem' }}>
                        <Select
                            label="WB (K)"
                            options={WB_OPTIONS}
                            value={settings.wb}
                            onChange={(e) => handleChange('wb', e.target.value)}
                            containerStyle={{ flex: 1 }}
                        />
                        {/* Allow manual entry if preset doesn't match? For now preset + simple input if needed. 
                Actually, let's make WB editable or just a combo. 
                Standard <input> might be better for detailed WB, but Select is faster. 
                Start with Select. 
            */}
                    </div>
                    <Input
                        label="Tint"
                        value={settings.tint}
                        onChange={(e) => handleChange('tint', e.target.value)}
                        containerStyle={{ flex: 1 }}
                        placeholder="+0.0"
                    />
                </div>
            </div>
        </Card>
    );
};
