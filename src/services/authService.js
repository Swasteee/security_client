import api from './api';

const authService = {
    /**
     * Initiate MFA setup
     */
    setupMFA: async () => {
        const response = await api.post('/auth/mfa/setup');
        return response.data;
    },

    /**
     * Verify and enable MFA
     */
    verifyMFA: async (token) => {
        const response = await api.post('/auth/mfa/verify', { token });
        return response.data;
    },

    /**
     * Disable MFA
     */
    disableMFA: async (password) => {
        const response = await api.post('/auth/mfa/disable', { password });
        return response.data;
    },

    /**
     * Get active sessions
     */
    getSessions: async () => {
        const response = await api.get('/auth/sessions');
        return response.data;
    },

    /**
     * Revoke session
     */
    revokeSession: async (sessionId) => {
        const response = await api.delete(`/auth/sessions/${sessionId}`);
        return response.data;
    },

    /**
     * Update user profile
     */
    updateProfile: async (userData) => {
        const isFormData = userData instanceof FormData;
        const config = isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
        const response = await api.put('/auth/profile', userData, config);
        return response.data;
    }
};

export default authService;
