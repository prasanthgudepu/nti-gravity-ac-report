export const OPTICS = {
    // Parse "35mm" -> 35
    parseFocalLength: (str) => {
        if (!str) return 0;
        return parseFloat(str.replace('mm', ''));
    },

    // Parse "T2.8 5/10" -> 3.4 (approx)
    parseAperture: (str) => {
        if (!str) return 0;
        const parts = str.split(' ');
        let base = parseFloat(parts[0].replace('T', ''));

        if (parts.length > 1 && parts[1].includes('/')) {
            const [num, den] = parts[1].split('/');
            const fraction = parseFloat(num) / parseFloat(den);

            // Standard Stops: 1, 1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22
            // We need to interpolate to the next stop to be accurate-ish
            // But simple lerp is often good enough for on-set quick ref
            // Let's find the next standard stop
            const stops = [1.0, 1.4, 2.0, 2.8, 4.0, 5.6, 8.0, 11.0, 16.0, 22.0, 32.0];
            const idx = stops.findIndex(s => s >= base); // Should match exactly usually

            if (idx !== -1 && idx < stops.length - 1) {
                const current = stops[idx];
                const next = stops[idx + 1];
                // Linear interpolation between f-stops (approximation)
                return current + (next - current) * fraction;
            }
        }
        return base;
    },

    // Parse "5'6" or "10'" or "Close" -> mm
    parseDistance: (str) => {
        if (!str || str === 'Close' || str === 'Inf') return null; // Handle Inf separately

        // Check for feet/inches format
        let feet = 0;
        let inches = 0;

        if (str.includes("'")) {
            const parts = str.split("'");
            feet = parseFloat(parts[0]);
            if (parts[1]) {
                inches = parseFloat(parts[1].replace('"', '')); // Remove double quote if exists (though usually just number in our UI)
                // Our UI uses "5'6", "5'", so parts[1] is "6"
            }
        } else {
            // Assume meters if no quotes? Or just ignore? 
            // Our tool only has feet in the dial for now
            return null;
        }

        const totalInches = (feet * 12) + (inches || 0);
        return totalInches * 25.4; // inches to mm
    },

    calculateDoF: (focalLength, aperture, focusDistMM, coc) => {
        if (!focalLength || !aperture || !focusDistMM || !coc) return null;

        // Formula uses mm for everything
        const H = (focalLength * focalLength) / (aperture * coc) + focalLength; // Hyperfocal distance

        const near = (H * focusDistMM) / (H + (focusDistMM - focalLength));
        let far = (H * focusDistMM) / (H - (focusDistMM - focalLength));

        if (focusDistMM >= H) {
            far = Infinity;
        }

        return {
            near: near,
            far: far,
            total: far === Infinity ? Infinity : far - near,
            hyperfocal: H
        };
    },

    formatDistance: (mm) => {
        if (mm === Infinity) return 'Inf';
        if (isNaN(mm) || mm < 0) return '-';

        const totalInches = mm / 25.4;
        const feet = Math.floor(totalInches / 12);
        const inches = Math.round(totalInches % 12);

        return `${feet}'${inches}"`;
    }
};
