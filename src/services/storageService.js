import { supabase } from '../supabaseClient';

const BUCKET_NAME = 'shot-photos';

const dataUrlToBlob = (dataUrl) => {
    const [meta, base64] = dataUrl.split(',');
    const mimeMatch = meta.match(/:(.*?);/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return { blob: new Blob([bytes], { type: mimeType }), mimeType };
};

export const storageService = {
    /**
     * Uploads a data-URL photo to Supabase Storage and returns its public URL.
     * Falls back to the original data URL if Storage isn't configured or upload fails,
     * so saving a shot never breaks.
     */
    async uploadPhoto(photo, projectId) {
        if (!photo || typeof photo !== 'string') return photo;
        // Already uploaded (URL or non-data string)
        if (!photo.startsWith('data:image/')) return photo;

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return photo;

            const { blob, mimeType } = dataUrlToBlob(photo);
            const ext = mimeType === 'image/png' ? 'png' : 'jpg';
            const fileName = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
            const filePath = `${user.id}/${projectId}/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from(BUCKET_NAME)
                .upload(filePath, blob, {
                    contentType: mimeType,
                    upsert: false,
                });

            if (uploadError) {
                console.warn('Photo upload to Supabase Storage failed; falling back to inline data URL:', uploadError.message);
                return photo;
            }

            const { data: { publicUrl } } = supabase.storage
                .from(BUCKET_NAME)
                .getPublicUrl(filePath);

            return publicUrl || photo;
        } catch (err) {
            console.warn('Photo upload error; falling back to inline data URL:', err.message);
            return photo;
        }
    },
};
