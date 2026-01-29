import api from './api';

const transactionService = {
    /**
     * Transfer funds to another account
     */
    transferFunds: async (transferData) => {
        const response = await api.post('/transactions/transfer', transferData);
        return response.data;
    },

    /**
     * Get transaction history with pagination
     */
    getTransactionHistory: async (page = 1, limit = 10) => {
        const response = await api.get(`/transactions/history?page=${page}&limit=${limit}`);
        return response.data;
    },

    /**
     * Get account summary (balance, recent transactions)
     */
    getAccountSummary: async () => {
        const response = await api.get('/transactions/summary');
        return response.data;
    },

    /**
     * Get details for a specific transaction
     */
    getTransactionDetails: async (transactionId) => {
        const response = await api.get(`/transactions/${transactionId}`);
        return response.data;
    },

    /**
     * Deposit funds into authenticated user's account
     */
    depositFunds: async (depositData) => {
        const response = await api.post('/transactions/deposit', depositData);
        return response.data;
    },

    /**
     * Withdraw funds from authenticated user's account
     */
    withdrawFunds: async (withdrawData) => {
        const response = await api.post('/transactions/withdraw', withdrawData);
        return response.data;
    }
};

export default transactionService;
