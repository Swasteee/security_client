import api from './api';

const adminService = {
    /**
     * Get system stats
     */
    getStats: async () => {
        const response = await api.get('/admin/stats');
        return response.data;
    },

    /**
     * Get all users with pagination and search
     */
    getUsers: async (page = 1, limit = 20, search = '') => {
        const response = await api.get(`/admin/users?page=${page}&limit=${limit}&search=${search}`);
        return response.data;
    },

    /**
     * Toggle user status (Lock/Unlock)
     */
    toggleUserStatus: async (userId) => {
        const response = await api.patch(`/admin/users/${userId}/toggle-status`);
        return response.data;
    },

    /**
     * Update user role
     */
    updateUserRole: async (userId, role) => {
        const response = await api.patch(`/admin/users/${userId}/role`, { role });
        return response.data;
    },

    /**
     * Get all transactions with pagination and search
     */
    getAllTransactions: async (page = 1, limit = 20, search = '', type = '', status = '') => {
        const response = await api.get(`/admin/transactions?page=${page}&limit=${limit}&search=${search}&type=${type}&status=${status}`);
        return response.data;
    },

    /**
     * Get all pending transactions
     */
    getPendingTransactions: async () => {
        const response = await api.get('/admin/transactions/pending');
        return response.data;
    },

    /**
     * Review a transaction (approve/reject)
     */
    reviewTransaction: async (id, action, reason) => {
        const response = await api.patch(`/admin/transactions/${id}/review`, { action, reason });
        return response.data;
    },

    /**
     * Get all activity logs
     */
    getLogs: async (page = 1, limit = 50) => {
        const response = await api.get(`/admin/logs?page=${page}&limit=${limit}`);
        return response.data;
    },

    /**
     * Get all blocked IPs
     */
    getBlockedIPs: async () => {
        const response = await api.get('/admin/ip-blocks');
        return response.data;
    },

    /**
     * Block an IP
     */
    blockIP: async (ipData) => {
        const response = await api.post('/admin/ip-blocks', ipData);
        return response.data;
    },

    /**
     * Unblock an IP
     */
    unblockIP: async (blockId) => {
        const response = await api.delete(`/admin/ip-blocks/${blockId}`);
        return response.data;
    },

    /**
     * Update user limits
     */
    updateLimits: async (userId, limits) => {
        const response = await api.patch(`/admin/users/${userId}/limits`, limits);
        return response.data;
    }
};

export default adminService;
