import React from 'react';
import { ChevronDown } from 'lucide-react';

/* 
  Reusable Card Component 
  Usage: <Card>Content</Card>
*/
export const Card = ({ children, className = '', style = {}, ...props }) => {
    return (
        <div
            className={`card ${className}`}
            style={{
                backgroundColor: 'var(--bg-card)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                border: '1px solid var(--border-color)',
                ...style
            }}
            {...props}
        >
            {children}
        </div>
    );
};

/* 
  Reusable Input Component 
  Usage: <Input label="Scene" value={val} onChange={...} />
*/
export const Input = ({ label, id, className = '', containerStyle = {}, ...props }) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
        <div className={`input-group ${className}`} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', ...containerStyle }}>
            {label && (
                <label
                    htmlFor={inputId}
                    style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}
                >
                    {label}
                </label>
            )}
            <input
                id={inputId}
                style={{ width: '100%' }}
                {...props}
            />
        </div>
    );
};

/* 
  Reusable Select Component 
  Usage: <Select label="FPS" options={['24', '48']} />
*/
export const Select = ({ label, id, options = [], value, onChange, className = '', containerStyle = {}, ...props }) => {
    const selectId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
        <div className={`select-group ${className}`} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', position: 'relative', ...containerStyle }}>
            {label && (
                <label
                    htmlFor={selectId}
                    style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}
                >
                    {label}
                </label>
            )}
            <div style={{ position: 'relative' }}>
                <select
                    id={selectId}
                    value={value}
                    onChange={onChange}
                    style={{
                        width: '100%',
                        appearance: 'none',
                        paddingRight: '2rem',
                        cursor: 'pointer'
                    }}
                    {...props}
                >
                    {options.map((opt) => (
                        <option key={opt.value || opt} value={opt.value || opt}>
                            {opt.label || opt}
                        </option>
                    ))}
                </select>
                <ChevronDown
                    size={16}
                    color="var(--text-secondary)"
                    style={{
                        position: 'absolute',
                        right: '0.5rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        pointerEvents: 'none'
                    }}
                />
            </div>
        </div>
    );
};

/* 
  Reusable Button Component 
  Usage: <Button variant="primary">Save</Button>
*/
export const Button = ({ children, variant = 'primary', className = '', ...props }) => {
    const baseStyle = {
        padding: '0.75rem 1rem',
        borderRadius: 'var(--radius-md)',
        fontWeight: 600,
        fontSize: '0.9rem',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        transition: 'opacity 0.2s'
    };

    const variants = {
        primary: {
            backgroundColor: 'var(--accent-primary)',
            color: '#000', // Contrast text for teal
        },
        secondary: {
            backgroundColor: 'var(--bg-input)', // Input background as secondary button
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)'
        },
        danger: {
            backgroundColor: '#EF4444',
            color: '#fff'
        }
    };

    return (
        <button
            className={`btn ${className}`}
            style={{ ...baseStyle, ...variants[variant] }}
            onMouseOver={(e) => e.currentTarget.style.opacity = '0.9'}
            onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
            {...props}
        >
            {children}
        </button>
    );
};
