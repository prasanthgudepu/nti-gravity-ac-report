import { useEffect, useRef } from 'react';

const DRAFT_VERSION = 1; // Bump this if the draft schema changes

/**
 * Autosave hook. Saves draft to localStorage on a debounce, keyed by projectId.
 * Only active in "new shot" mode (not edit mode).
 *
 * @param {string} projectId - The project to scope the draft to.
 * @param {object} state - The full draft state to persist { common, camA, camB, activeCam, useCamB }.
 * @param {boolean} isEditMode - If true, draft saving is disabled.
 */
export const useAutosave = (projectId, state, isEditMode) => {
    const debounceTimer = useRef(null);

    useEffect(() => {
        if (isEditMode || !projectId) return;

        // Debounce: wait 1.5s after last change before writing to localStorage
        clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(() => {
            try {
                const draft = {
                    version: DRAFT_VERSION,
                    savedAt: new Date().toISOString(),
                    state
                };
                localStorage.setItem(`draft_${projectId}`, JSON.stringify(draft));
            } catch (e) {
                console.warn('Could not save draft:', e);
            }
        }, 1500);

        return () => clearTimeout(debounceTimer.current);
    }, [projectId, state, isEditMode]);
};

/**
 * Returns the saved draft for a project, or null if none exists.
 * @param {string} projectId
 * @returns {{ savedAt: string, state: object } | null}
 */
export const getDraft = (projectId) => {
    if (!projectId) return null;
    try {
        const raw = localStorage.getItem(`draft_${projectId}`);
        if (!raw) return null;
        const draft = JSON.parse(raw);
        if (draft.version !== DRAFT_VERSION) {
            clearDraft(projectId); // Discard stale drafts from old schema
            return null;
        }
        return draft;
    } catch (e) {
        return null;
    }
};

/**
 * Clears the draft for a project.
 * @param {string} projectId
 */
export const clearDraft = (projectId) => {
    if (!projectId) return;
    localStorage.removeItem(`draft_${projectId}`);
};

/**
 * Formats a savedAt ISO string into a human-readable "X minutes ago" string.
 * @param {string} isoString
 * @returns {string}
 */
export const formatDraftAge = (isoString) => {
    if (!isoString) return '';
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'just now';
    if (diffMins === 1) return '1 minute ago';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours === 1) return '1 hour ago';
    if (diffHours < 24) return `${diffHours} hours ago`;
    return 'over a day ago';
};
