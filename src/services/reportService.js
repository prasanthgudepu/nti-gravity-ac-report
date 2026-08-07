import { supabase } from '../supabaseClient';

export const reportService = {
    // Get all reports for a project
    async getByProject(projectId) {
        const { data, error } = await supabase
            .from('reports')
            .select('*')
            .eq('project_id', projectId)
            .order('created_at', { ascending: false }); // Latest first

        if (error) throw error;
        return data;
    },

    // Subscribe to realtime changes for a project
    subscribeToProject(projectId, callback) {
        return supabase
            .channel(`public:reports:project_id=eq.${projectId}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'reports',
                    filter: `project_id=eq.${projectId}`
                },
                (payload) => {
                    callback(payload);
                }
            )
            .subscribe();
    },

    // Create a new report
    async create(reportData) {
        // Ensure photo is handled correctly (base64 string is fine for text column)
        const { data, error } = await supabase
            .from('reports')
            .insert([reportData])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    // Update a report
    async update(id, updates) {
        const { data, error } = await supabase
            .from('reports')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    // Delete a report
    async delete(id) {
        const { error } = await supabase
            .from('reports')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return true;
    }
};
