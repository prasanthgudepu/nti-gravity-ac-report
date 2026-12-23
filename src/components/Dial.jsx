import React, { useRef, useEffect } from 'react';

export const Dial = ({
    items,
    value,
    onChange,
    label,
    height = 180,
    itemHeight = 40,
    accentColor = 'var(--accent-primary)',
    labelStyle = {},
}) => {
    const scrollRef = useRef(null);
    const timeoutRef = useRef(null);

    // Scroll to value on mount or value change
    useEffect(() => {
        if (scrollRef.current) {
            const index = items.indexOf(value);
            if (index !== -1) {
                scrollRef.current.scrollTop = index * itemHeight;
            }
        }
    }, [value, items, itemHeight]);

    // Clear pending debounce timer on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    const onScroll = () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            if (!scrollRef.current) return;
            const index = Math.round(scrollRef.current.scrollTop / itemHeight);
            if (items[index] && items[index] !== value) {
                onChange(items[index]);
            }
        }, 100);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
            {label && (
                <label style={{
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                    marginBottom: '0.5rem',
                    width: '100%',
                    textAlign: 'center',
                    fontWeight: 500,
                    ...labelStyle
                }}>
                    {label}
                </label>
            )}
            <div style={{
                position: 'relative',
                height: `${height}px`,
                width: '100%',
                overflow: 'hidden',
                backgroundColor: 'var(--bg-card)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
            }}>
                {/* Selection Highlight */}
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '8%',
                    right: '8%',
                    height: `${itemHeight}px`,
                    transform: 'translateY(-50%)',
                    background: `linear-gradient(90deg, transparent 0%, ${accentColor}33 50%, transparent 100%)`,
                    borderTop: `1px solid ${accentColor}80`,
                    borderBottom: `1px solid ${accentColor}80`,
                    borderRadius: '8px',
                    pointerEvents: 'none',
                    zIndex: 1,
                    boxShadow: `0 0 12px ${accentColor}22`,
                    transition: 'background 0.3s, border-color 0.3s, box-shadow 0.3s',
                }} />

                {/* Top fade */}
                <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0,
                    height: '35%',
                    background: 'linear-gradient(to bottom, var(--bg-card) 0%, transparent 100%)',
                    pointerEvents: 'none', zIndex: 2,
                }} />
                {/* Bottom fade */}
                <div style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0,
                    height: '35%',
                    background: 'linear-gradient(to top, var(--bg-card) 0%, transparent 100%)',
                    pointerEvents: 'none', zIndex: 2,
                }} />

                <div
                    ref={scrollRef}
                    onScroll={onScroll}
                    style={{
                        height: '100%',
                        overflowY: 'scroll',
                        scrollSnapType: 'y mandatory',
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none',
                    }}
                >
                    {/* Spacer top */}
                    <div style={{ height: `${height / 2 - itemHeight / 2}px`, flexShrink: 0 }} />

                    {items.map((item) => (
                        <div
                            key={item}
                            onClick={() => onChange(item)}
                            style={{
                                height: `${itemHeight}px`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                scrollSnapAlign: 'center',
                                fontSize: item === value ? '1.05rem' : '0.85rem',
                                fontWeight: item === value ? 700 : 400,
                                color: item === value ? accentColor : 'var(--text-secondary)',
                                cursor: 'pointer',
                                transition: 'all 0.15s',
                                letterSpacing: item === value ? '0.02em' : 'normal',
                                userSelect: 'none',
                            }}
                        >
                            {item}
                        </div>
                    ))}

                    {/* Spacer bottom */}
                    <div style={{ height: `${height / 2 - itemHeight / 2}px`, flexShrink: 0 }} />
                </div>
            </div>
        </div>
    );
};
