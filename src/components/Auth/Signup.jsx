import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserPlus, Eye, EyeOff } from 'lucide-react';

const FilmStrip = ({ side }) => {
    const holes = Array.from({ length: 12 });
    return (
        <div style={{
            position: 'absolute', top: 0, bottom: 0,
            [side]: 0, width: '28px',
            display: 'flex', flexDirection: 'column',
            justifyContent: 'space-around', alignItems: 'center',
            padding: '1rem 0', zIndex: 1, opacity: 0.18,
        }}>
            {holes.map((_, i) => (
                <div key={i} style={{ width: '12px', height: '10px', borderRadius: '2px', backgroundColor: '#fff' }} />
            ))}
        </div>
    );
};

const ApertureLogo = () => (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="26" cy="26" r="24" stroke="#00B4D8" strokeWidth="2.5" />
        <circle cx="26" cy="26" r="10" stroke="#00B4D8" strokeWidth="2" />
        {[0, 60, 120, 180, 240, 300].map((angle) => (
            <line key={angle} x1="26" y1="2" x2="26" y2="16"
                stroke="#00B4D8" strokeWidth="2" strokeLinecap="round"
                style={{ transform: `rotate(${angle}deg)`, transformOrigin: '26px 26px' }}
            />
        ))}
        <circle cx="26" cy="26" r="4" fill="#00B4D8" />
    </svg>
);

export const Signup = ({ onSwitchToLogin }) => {
    const { signup } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => { setMounted(true); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        setLoading(true);
        const result = await signup(email, password);
        if (!result.success) setError(result.error);
        setLoading(false);
    };

    const inputStyle = {
        width: '100%', padding: '0.8rem 1rem',
        backgroundColor: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: '8px', color: '#F5F5F5',
        fontSize: '15px', outline: 'none',
        transition: 'border-color 0.2s, background 0.2s',
        fontFamily: 'Inter, system-ui, sans-serif',
    };

    const labelStyle = {
        fontSize: '0.78rem', fontWeight: 600,
        color: 'rgba(255,255,255,0.5)',
        letterSpacing: '0.06em', textTransform: 'uppercase',
        fontFamily: 'Inter, system-ui, sans-serif',
    };

    const onFocus = e => { e.target.style.borderColor = '#00B4D8'; e.target.style.backgroundColor = 'rgba(0,180,216,0.06)'; };
    const onBlur  = e => { e.target.style.borderColor = 'rgba(255,255,255,0.12)'; e.target.style.backgroundColor = 'rgba(255,255,255,0.06)'; };

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center',
            justifyContent: 'center', position: 'relative', overflow: 'hidden',
            background: 'linear-gradient(135deg, #0a0a0f 0%, #0d1117 40%, #091420 100%)',
            padding: '1.5rem',
        }}>
            <FilmStrip side="left" />
            <FilmStrip side="right" />

            <div style={{
                position: 'absolute', top: '20%', left: '50%',
                transform: 'translateX(-50%)',
                width: '500px', height: '300px',
                background: 'radial-gradient(ellipse, rgba(0,180,216,0.08) 0%, transparent 70%)',
                pointerEvents: 'none',
            }} />
            <div style={{
                position: 'absolute', bottom: '10%', right: '10%',
                width: '300px', height: '300px',
                background: 'radial-gradient(ellipse, rgba(245,158,11,0.05) 0%, transparent 70%)',
                pointerEvents: 'none',
            }} />

            <div style={{
                width: '100%', maxWidth: '400px', position: 'relative', zIndex: 2,
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(20px)',
                transition: 'opacity 0.5s ease, transform 0.5s ease',
            }}>
                {/* Branding */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                        <ApertureLogo />
                    </div>
                    <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.03em', color: '#F5F5F5', margin: 0, fontFamily: 'Inter, system-ui, sans-serif' }}>
                        AC Report
                    </h1>
                    <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.4)', marginTop: '0.35rem', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'Inter, system-ui, sans-serif' }}>
                        Camera Assistant's Log
                    </p>
                </div>

                {/* Glass card */}
                <div style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.09)',
                    borderRadius: '16px', padding: '2rem',
                    backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
                    boxShadow: '0 24px 64px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
                }}>
                    <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#F5F5F5', marginBottom: '1.5rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
                        Create Account
                    </h2>

                    {error && (
                        <div style={{
                            background: 'rgba(239,68,68,0.1)', color: '#f87171',
                            border: '1px solid rgba(239,68,68,0.2)',
                            padding: '0.75rem 1rem', borderRadius: '8px',
                            marginBottom: '1.25rem', fontSize: '0.85rem',
                            fontFamily: 'Inter, system-ui, sans-serif',
                        }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {/* Email */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={labelStyle}>Email</label>
                            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                                required disabled={loading} placeholder="you@studio.com"
                                style={inputStyle} onFocus={onFocus} onBlur={onBlur}
                            />
                        </div>

                        {/* Password */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={labelStyle}>Password</label>
                            <div style={{ position: 'relative' }}>
                                <input type={showPassword ? 'text' : 'password'} value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    required disabled={loading} placeholder="Min. 6 characters"
                                    style={{ ...inputStyle, paddingRight: '3rem' }}
                                    onFocus={onFocus} onBlur={onBlur}
                                />
                                <button type="button" onClick={() => setShowPassword(v => !v)}
                                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.35)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', minHeight: 'unset', minWidth: 'unset' }}
                                    tabIndex={-1}>
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={labelStyle}>Confirm Password</label>
                            <div style={{ position: 'relative' }}>
                                <input type={showConfirm ? 'text' : 'password'} value={confirmPassword}
                                    onChange={e => setConfirmPassword(e.target.value)}
                                    required disabled={loading} placeholder="••••••••"
                                    style={{ ...inputStyle, paddingRight: '3rem', borderColor: confirmPassword && confirmPassword !== password ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.12)' }}
                                    onFocus={onFocus} onBlur={onBlur}
                                />
                                <button type="button" onClick={() => setShowConfirm(v => !v)}
                                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.35)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', minHeight: 'unset', minWidth: 'unset' }}
                                    tabIndex={-1}>
                                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            {confirmPassword && confirmPassword !== password && (
                                <span style={{ fontSize: '0.75rem', color: '#f87171', fontFamily: 'Inter, system-ui, sans-serif' }}>
                                    Passwords don't match
                                </span>
                            )}
                        </div>

                        {/* Submit */}
                        <button type="submit" disabled={loading}
                            style={{
                                marginTop: '0.5rem', padding: '0.85rem',
                                background: loading ? 'rgba(0,180,216,0.4)' : 'linear-gradient(135deg, #00B4D8 0%, #0077A8 100%)',
                                color: '#000', border: 'none', borderRadius: '8px',
                                fontWeight: 700, fontSize: '0.95rem',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                transition: 'opacity 0.2s, transform 0.1s',
                                minHeight: '48px', fontFamily: 'Inter, system-ui, sans-serif',
                                boxShadow: '0 4px 16px rgba(0,180,216,0.3)',
                            }}
                            onMouseEnter={e => { if (!loading) e.currentTarget.style.opacity = '0.9'; }}
                            onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
                            onMouseDown={e => { if (!loading) e.currentTarget.style.transform = 'scale(0.98)'; }}
                            onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                        >
                            {loading ? '◌  Creating Account…' : <><UserPlus size={18} /> Create Account</>}
                        </button>
                    </form>
                </div>

                <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'rgba(255,255,255,0.35)', fontFamily: 'Inter, system-ui, sans-serif' }}>
                    Already have an account?{' '}
                    <button onClick={onSwitchToLogin}
                        style={{ background: 'none', border: 'none', color: '#00B4D8', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', fontFamily: 'Inter, system-ui, sans-serif' }}
                        onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                        onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
                    >
                        Sign In
                    </button>
                </p>

                <p style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.7rem', color: 'rgba(255,255,255,0.15)', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'Inter, system-ui, sans-serif' }}>
                    For use on set · Camera Department
                </p>
            </div>
        </div>
    );
};
