import { supabase } from '../supabaseClient';

export const lensService = {
    getAll: async () => {
        const { data, error } = await supabase
            .from('lenses')
            .select('*')
            .order('series_name');

        if (error) {
            console.error("Error fetching lenses:", error);
            throw error;
        }

        return data;
    }
};
