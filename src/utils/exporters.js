import jsPDF from 'jspdf';

// ─── CSV Export ──────────────────────────────────────────────
export const exportToCSV = (reports, filename = 'camera_reports.csv') => {
    if (!reports || reports.length === 0) throw new Error('No reports to export.');

    const headers = [
        'Scene', 'Shot', 'Camera', 'Int/Ext', 'Day/Night',
        'Camera Model', 'Lens', 'Stop', 'Focus', 'Filter', 'LUT',
        'FPS', 'ISO', 'Shutter', 'WB', 'Tint',
        'Height', 'Mount', 'Card', 'Clip',
        'VFX', 'Lights', 'Notes', 'Time'
    ];

    const csvRows = [headers.join(',')];
    reports.forEach(report => {
        const row = [
            `"${report.scene || ''}"`,
            `"${report.take || ''}"`,
            `"${report.camera || ''}"`,
            `"${report.intExt || ''}"`,
            `"${report.dayNight || ''}"`,
            `"${report.cameraModel || ''}"`,
            `"${report.lens || ''}"`,
            `"${report.stop || ''}"`,
            `"${report.focalDist || ''}"`,
            `"${report.filter || ''}"`,
            `"${report.lut || ''}"`,
            `"${report.settings?.fps || ''}"`,
            `"${report.settings?.iso || ''}"`,
            `"${report.settings?.shutter || ''}"`,
            `"${report.settings?.wb || ''}"`,
            `"${report.settings?.tint || ''}"`,
            `"${report.height || ''}"`,
            `"${report.mount || ''}"`,
            `"${report.card || ''}"`,
            `"${report.clip || ''}"`,
            `"${(report.vfx || []).join('; ')}"`,
            `"${(report.lights || []).join('; ')}"`,
            `"${(report.notes || '').replace(/"/g, '""')}"`,
            `"${report.created_at ? new Date(report.created_at).toLocaleString() : ''}"`,
        ];
        csvRows.push(row.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

// ─── JSON Export ─────────────────────────────────────────────
export const downloadJSON = (data, filename) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename.endsWith('.json') ? filename : `${filename}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

// ─── PDF Export — card-based per-shot layout ──────────────────
export const exportToPDF = (reports, globalSettings) => {
    try {
        if (!reports || reports.length === 0) throw new Error('No reports to export.');

        const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const PW = doc.internal.pageSize.width;   // 210
        const PH = doc.internal.pageSize.height;  // 297
        const M  = 10; // page margin

        // ── Colour palette ──────────────────────────────────────
        const C = {
            camA:      [0, 180, 216],
            camB:      [245, 158, 11],
            black:     [18, 18, 24],
            darkGrey:  [35, 35, 45],
            midGrey:   [70, 70, 85],
            lightGrey: [140, 140, 155],
            rule:      [55, 55, 68],
            cardBg:    [26, 26, 36],
            white:     [255, 255, 255],
            rowAlt:    [30, 30, 42],
        };

        // ── Helpers ─────────────────────────────────────────────
        const rgb = (arr) => ({ r: arr[0], g: arr[1], b: arr[2] });

        const setFill = (arr) => doc.setFillColor(...arr);
        const setDraw = (arr) => doc.setDrawColor(...arr);
        const setTxt  = (arr) => doc.setTextColor(...arr);

        const label = (txt, x, y, opts = {}) => {
            doc.setFontSize(opts.size || 6.5);
            doc.setFont('helvetica', opts.style || 'normal');
            setTxt(opts.color || C.lightGrey);
            doc.text(txt, x, y, opts);
        };

        const value = (txt, x, y, opts = {}) => {
            doc.setFontSize(opts.size || 8.5);
            doc.setFont('helvetica', opts.style || 'bold');
            setTxt(opts.color || C.white);
            doc.text(String(txt || '—'), x, y, opts);
        };

        const hRule = (x, y, w, color = C.rule) => {
            setDraw(color);
            doc.setLineWidth(0.2);
            doc.line(x, y, x + w, y);
        };

        // ── Page header ─────────────────────────────────────────
        let currentPage = 0;

        const drawPageHeader = () => {
            currentPage++;
            // Dark header bar
            setFill(C.black);
            doc.rect(0, 0, PW, 22, 'F');

            // Project title
            doc.setFontSize(13);
            doc.setFont('helvetica', 'bold');
            setTxt(C.white);
            doc.text((globalSettings?.projectTitle || 'CAMERA REPORT').toUpperCase(), M, 10);

            // Sub-info
            doc.setFontSize(7);
            doc.setFont('helvetica', 'normal');
            setTxt(C.lightGrey);
            const director = globalSettings?.director ? `DIR: ${globalSettings.director.toUpperCase()}` : '';
            const dop      = globalSettings?.cinematographer ? `DOP: ${globalSettings.cinematographer.toUpperCase()}` : '';
            const infoLine = [director, dop].filter(Boolean).join('   ·   ');
            if (infoLine) doc.text(infoLine, M, 16);

            // Date + page number (right-aligned)
            const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
            const pageCountRef = reports.length; // approximate, real count set in footer
            setTxt(C.lightGrey);
            doc.text(dateStr, PW - M, 10, { align: 'right' });

            // Thin cyan accent line under header
            setFill(C.camA);
            doc.rect(0, 22, PW, 0.8, 'F');
        };

        // ── Page footer ─────────────────────────────────────────
        const drawPageFooter = (pageNum, totalPages) => {
            hRule(M, PH - 12, PW - M * 2);
            doc.setFontSize(7);
            doc.setFont('helvetica', 'normal');
            setTxt(C.lightGrey);
            doc.text('Generated by AntiGravity AC Report', M, PH - 7);
            doc.text(`Page ${pageNum} of ${totalPages}`, PW - M, PH - 7, { align: 'right' });

            // Signature box
            setDraw(C.rule);
            doc.setLineWidth(0.3);
            doc.rect(PW - M - 45, PH - 20, 45, 10);
            label('SIGNATURE', PW - M - 43, PH - 14);
        };

        // ── Shot card renderer ───────────────────────────────────
        // cardX, cardY = top-left corner; cardW, cardH = dimensions
        const CARD_W = PW - M * 2;
        const CARD_H = 105; // mm per card
        const CARDS_PER_PAGE = 2;
        const FIRST_CARD_Y = 26; // just below page header
        const CARD_GAP = 5;

        const drawShotCard = (report, cx, cy) => {
            const cw = CARD_W;
            const ch = CARD_H;
            const camColor = report.camera === 'B' ? C.camB : C.camA;

            // Card background
            setFill(C.cardBg);
            setDraw(C.rule);
            doc.setLineWidth(0.3);
            doc.roundedRect(cx, cy, cw, ch, 2, 2, 'FD');

            // Camera colour stripe (top 3mm)
            setFill(camColor);
            doc.rect(cx, cy, cw, 3, 'F');

            // ── Header row ──────────────────────────────────────
            const hY = cy + 9;

            // CAM badge
            setFill(camColor);
            doc.roundedRect(cx + 4, cy + 4, 16, 5.5, 1, 1, 'F');
            doc.setFontSize(7);
            doc.setFont('helvetica', 'bold');
            setTxt(C.black);
            doc.text(`CAM ${report.camera || 'A'}`, cx + 12, cy + 8.2, { align: 'center' });

            // Scene · Shot
            doc.setFontSize(11);
            doc.setFont('helvetica', 'bold');
            setTxt(C.white);
            doc.text(`Sc ${report.scene || '—'}  ·  Sh ${report.take || '—'}`, cx + 24, cy + 8.5);

            // Right: Int/Ext, Day/Night, Time
            const envStr = [report.intExt, report.dayNight].filter(Boolean).join(' / ');
            const timeStr = report.created_at
                ? new Date(report.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : '';
            doc.setFontSize(7.5);
            doc.setFont('helvetica', 'normal');
            setTxt(C.lightGrey);
            doc.text([envStr, timeStr].filter(Boolean).join('   '), cx + cw - 5, cy + 8.5, { align: 'right' });

            // Camera model
            if (report.cameraModel) {
                doc.setFontSize(7);
                setTxt(C.lightGrey);
                doc.text(report.cameraModel, cx + 24, cy + 13);
            }

            hRule(cx + 3, cy + 16, cw - 6, C.rule);

            // ── Three-column data grid ───────────────────────────
            // Col widths: OPTICS 38% | SENSOR 28% | MEDIA 34%
            const gridY  = cy + 20;
            const colW1  = cw * 0.38;
            const colW2  = cw * 0.28;
            const colW3  = cw * 0.34;
            const x1     = cx + 4;
            const x2     = x1 + colW1 + 2;
            const x3     = x2 + colW2 + 2;
            const rowH   = 9;

            // Column headers
            const colHeaders = [['OPTICS', x1], ['SENSOR', x2], ['MEDIA', x3]];
            colHeaders.forEach(([hdr, hx]) => {
                doc.setFontSize(6);
                doc.setFont('helvetica', 'bold');
                setTxt(camColor);
                doc.text(hdr, hx, gridY);
            });

            hRule(cx + 3, gridY + 2, cw - 6, C.rule);

            // OPTICS rows
            const opticsRows = [
                ['Lens',   report.lens],
                ['Stop',   report.stop],
                ['Focus',  report.focalDist],
                ['Filter', report.filter || 'Clear'],
                ['LUT',    report.lut],
            ];

            opticsRows.forEach(([lbl, val], i) => {
                const ry = gridY + 6 + i * rowH;
                if (i % 2 === 1) {
                    setFill(C.rowAlt);
                    doc.rect(x1 - 1, ry - 4.5, colW1, rowH, 'F');
                }
                label(lbl.toUpperCase(), x1, ry - 1);
                value(val, x1, ry + 3.5, { size: 8 });
            });

            // SENSOR rows
            const sensorRows = [
                ['FPS',     report.settings?.fps],
                ['ISO',     report.settings?.iso],
                ['Shutter', report.settings?.shutter],
                ['WB',      report.settings?.wb],
                ['Tint',    report.settings?.tint],
            ];

            sensorRows.forEach(([lbl, val], i) => {
                const ry = gridY + 6 + i * rowH;
                if (i % 2 === 1) {
                    setFill(C.rowAlt);
                    doc.rect(x2 - 1, ry - 4.5, colW2, rowH, 'F');
                }
                label(lbl.toUpperCase(), x2, ry - 1);
                value(val, x2, ry + 3.5, { size: 8 });
            });

            // MEDIA rows
            const mediaRows = [
                ['Height', report.height],
                ['Mount',  report.mount],
                ['Roll',   report.card],
                ['Clip',   report.clip],
                ['Tilt',   report.tilt],
            ];

            mediaRows.forEach(([lbl, val], i) => {
                const ry = gridY + 6 + i * rowH;
                if (i % 2 === 1) {
                    setFill(C.rowAlt);
                    doc.rect(x3 - 1, ry - 4.5, colW3 - 2, rowH, 'F');
                }
                label(lbl.toUpperCase(), x3, ry - 1);
                value(val, x3, ry + 3.5, { size: 8 });
            });

            // Vertical column separators
            setDraw(C.rule);
            doc.setLineWidth(0.15);
            const sepTop = gridY - 1;
            const sepBot = gridY + 6 + opticsRows.length * rowH;
            doc.line(x2 - 2, sepTop, x2 - 2, sepBot);
            doc.line(x3 - 2, sepTop, x3 - 2, sepBot);

            // ── VFX + Lighting tags ──────────────────────────────
            let tagsY = cy + ch - 28;
            hRule(cx + 3, tagsY - 2, cw - 6, C.rule);

            const vfx    = report.vfx    || [];
            const lights = report.lights || [];

            if (vfx.length > 0) {
                label('VFX', cx + 4, tagsY + 3);
                let tx = cx + 18;
                vfx.forEach(tag => {
                    const tw = doc.getTextWidth(tag) + 4;
                    if (tx + tw > cx + cw - 4) return; // clip overflow
                    setFill([80, 40, 120]);
                    doc.setLineWidth(0);
                    doc.roundedRect(tx, tagsY, tw, 5, 1, 1, 'F');
                    doc.setFontSize(6);
                    doc.setFont('helvetica', 'normal');
                    setTxt([200, 160, 255]);
                    doc.text(tag, tx + tw / 2, tagsY + 3.5, { align: 'center' });
                    tx += tw + 2;
                });
                tagsY += 8;
            }

            if (lights.length > 0) {
                label('LIGHTS', cx + 4, tagsY + 3);
                let tx = cx + 22;
                lights.forEach(tag => {
                    const tw = doc.getTextWidth(tag) + 4;
                    if (tx + tw > cx + cw - 4) return;
                    setFill([70, 50, 10]);
                    doc.setLineWidth(0);
                    doc.roundedRect(tx, tagsY, tw, 5, 1, 1, 'F');
                    doc.setFontSize(6);
                    doc.setFont('helvetica', 'normal');
                    setTxt([245, 180, 60]);
                    doc.text(tag, tx + tw / 2, tagsY + 3.5, { align: 'center' });
                    tx += tw + 2;
                });
                tagsY += 8;
            }

            // ── Notes row ────────────────────────────────────────
            hRule(cx + 3, cy + ch - 16, cw - 6, C.rule);
            label('NOTES', cx + 4, cy + ch - 11);
            if (report.notes) {
                const maxW = cw - 25;
                const noteLines = doc.splitTextToSize(report.notes, maxW);
                doc.setFontSize(7);
                doc.setFont('helvetica', 'normal');
                setTxt(C.white);
                doc.text(noteLines[0], cx + 20, cy + ch - 11); // only first line to fit
            }
        };

        // ── Main render loop ─────────────────────────────────────
        // Sort: scene → take
        const sorted = [...reports].sort((a, b) => {
            const sc = (a.scene || '').toString().localeCompare((b.scene || '').toString(), undefined, { numeric: true, sensitivity: 'base' });
            if (sc !== 0) return sc;
            const tk = (parseInt(a.take) || 0) - (parseInt(b.take) || 0);
            if (tk !== 0) return tk;
            // Within same scene/take: CAM A before CAM B
            return (a.camera || 'A').localeCompare(b.camera || 'A');
        });

        // Paginate: 2 cards per page
        let cardIdx = 0;
        const totalPages = Math.ceil(sorted.length / CARDS_PER_PAGE);

        for (let page = 1; page <= totalPages; page++) {
            if (page > 1) doc.addPage();
            drawPageHeader();

            for (let slot = 0; slot < CARDS_PER_PAGE; slot++) {
                if (cardIdx >= sorted.length) break;
                const report = sorted[cardIdx++];
                const cardY = FIRST_CARD_Y + slot * (CARD_H + CARD_GAP);
                drawShotCard(report, M, cardY);
            }
        }

        // Stamp footers now we know the total page count
        const totalPgs = doc.internal.getNumberOfPages();
        for (let p = 1; p <= totalPgs; p++) {
            doc.setPage(p);
            drawPageFooter(p, totalPgs);
        }

        const fileName = `Report_${(globalSettings?.projectTitle || 'Project').replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`;
        doc.save(fileName);

    } catch (error) {
        console.error('PDF Export Error:', error);
        throw new Error(error.message);
    }
};
