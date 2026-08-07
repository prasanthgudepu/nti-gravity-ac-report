import React, { useRef, useEffect, useState } from 'react';
import { Button } from './Shared';
import { Save, X, Undo, Trash2 } from 'lucide-react';

export const PhotoEditor = ({ imageSrc, onSave, onCancel }) => {
    const canvasRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [color, setColor] = useState('#EF4444'); // Red default
    const [history, setHistory] = useState([]); // Array of image states
    const [ctx, setCtx] = useState(null);

    // Initialize Canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        setCtx(context);

        const img = new Image();
        img.src = imageSrc;
        img.onload = () => {
            // Calculate aspect ratio to fit within window (max 80vh height, max 90vw width)
            const maxWidth = window.innerWidth * 0.9;
            const maxHeight = window.innerHeight * 0.8;
            let width = img.width;
            let height = img.height;

            if (width > maxWidth) {
                height *= maxWidth / width;
                width = maxWidth;
            }
            if (height > maxHeight) {
                width *= maxHeight / height;
                height = maxHeight;
            }

            canvas.width = width;
            canvas.height = height;

            // Draw initial image
            context.drawImage(img, 0, 0, width, height);

            // Save initial state
            setHistory([canvas.toDataURL()]);

            // Set default styles
            context.lineJoin = 'round';
            context.lineCap = 'round';
            context.lineWidth = 3;
            context.strokeStyle = color;
        };
    }, []);

    // Update color
    useEffect(() => {
        if (ctx) ctx.strokeStyle = color;
    }, [color, ctx]);

    const startDrawing = (e) => {
        const item = e.nativeEvent.touches ? e.nativeEvent.touches[0] : e.nativeEvent;
        const rect = canvasRef.current.getBoundingClientRect();
        const offsetX = item.clientX - rect.left;
        const offsetY = item.clientY - rect.top;

        ctx.beginPath();
        ctx.moveTo(offsetX, offsetY);
        setIsDrawing(true);
    };

    const draw = (e) => {
        if (!isDrawing) return;
        const item = e.nativeEvent.touches ? e.nativeEvent.touches[0] : e.nativeEvent;
        const rect = canvasRef.current.getBoundingClientRect();
        const offsetX = item.clientX - rect.left;
        const offsetY = item.clientY - rect.top;

        ctx.lineTo(offsetX, offsetY);
        ctx.stroke();
    };

    const stopDrawing = () => {
        if (!isDrawing) return;
        ctx.closePath();
        setIsDrawing(false);

        // Add to history
        const newState = canvasRef.current.toDataURL();
        setHistory(prev => [...prev, newState]);
    };

    const handleUndo = () => {
        if (history.length <= 1) return; // Don't undo the base image

        const newHistory = history.slice(0, -1);
        setHistory(newHistory);

        const img = new Image();
        img.src = newHistory[newHistory.length - 1];
        img.onload = () => {
            ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
            ctx.drawImage(img, 0, 0);
        };
    };

    const handleSave = () => {
        onSave(canvasRef.current.toDataURL('image/jpeg', 0.8));
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.85)',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
        }}>
            {/* Toolbar */}
            <div style={{
                display: 'flex',
                gap: '1rem',
                marginBottom: '1rem',
                backgroundColor: '#2A2A2A',
                padding: '0.5rem 1rem',
                borderRadius: '8px',
                border: '1px solid #333'
            }}>
                {/* Colors */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', borderRight: '1px solid #444', paddingRight: '1rem' }}>
                    {['#EF4444', '#EAB308', '#3B82F6', '#FFFFFF'].map(c => (
                        <button
                            key={c}
                            onClick={() => setColor(c)}
                            style={{
                                width: '24px',
                                height: '24px',
                                borderRadius: '50%',
                                backgroundColor: c,
                                border: color === c ? '2px solid white' : '2px solid transparent',
                                cursor: 'pointer',
                                boxShadow: color === c ? '0 0 8px rgba(255,255,255,0.5)' : 'none'
                            }}
                        />
                    ))}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px' }}>
                    <Button variant="secondary" onClick={handleUndo} title="Undo" disabled={history.length <= 1}>
                        <Undo size={18} />
                    </Button>
                    <Button variant="secondary" onClick={() => setHistory([history[0]])} title="Clear All">
                        <Trash2 size={18} />
                    </Button>
                </div>
            </div>

            {/* Canvas Area */}
            <div style={{
                boxShadow: '0 0 20px rgba(0,0,0,0.5)',
                borderRadius: '4px',
                overflow: 'hidden',
                lineHeight: 0
            }}>
                <canvas
                    ref={canvasRef}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    style={{ cursor: 'crosshair', touchAction: 'none' }}
                />
            </div>

            {/* Bottom Controls */}
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <Button variant="secondary" onClick={onCancel} style={{ minWidth: '100px' }}>
                    <X size={18} style={{ marginRight: '6px' }} /> Cancel
                </Button>
                <Button variant="primary" onClick={handleSave} style={{ minWidth: '100px' }}>
                    <Save size={18} style={{ marginRight: '6px' }} /> Save
                </Button>
            </div>
        </div>
    );
};
