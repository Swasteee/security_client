import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowLeft, FaHistory, FaSearch, FaChevronLeft, FaChevronRight, FaArrowUp, FaArrowDown, FaCalendarAlt } from 'react-icons/fa';
import transactionService from '../services/transactionService';

function TransactionHistory() {
    const [transactions, setTransactions] = useState([]);
    const [pagination, setPagination] = useState({ page: 1, pages: 1 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [userAccountNumber, setUserAccountNumber] = useState('');

    useEffect(() => {
        fetchHistory(1);
        fetchSummary();
    }, []);

    const fetchSummary = async () => {
        try {
            const result = await transactionService.getAccountSummary();
            if (result.status === 'success') {
                setUserAccountNumber(result.data.accountNumber);
            }
        } catch (err) {
            console.error('Failed to load summary');
        }
    };

    const fetchHistory = async (page) => {
        setLoading(true);
        try {
            const result = await transactionService.getTransactionHistory(page);
            if (result.status === 'success') {
                setTransactions(result.data.transactions);
                setPagination(result.data.pagination);
            } else {
                setError(result.message || 'Failed to load transactions');
            }
        } catch (err) {
            setError('An error occurred while fetching transactions');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="min-h-screen py-12 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <Link to="/dashboard" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
                        <FaArrowLeft />
                        <span>Back to Dashboard</span>
                    </Link>
                    <h1 className="text-3xl font-bold gradient-text">Transaction History</h1>
                </div>

                {/* Filters/Search (Visual representation) */}
                <div className="glass-card p-4 mb-6 flex flex-wrap gap-4 items-center justify-between">
                    <div className="relative flex-1 min-w-[200px]">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <FaSearch className="text-gray-500" />
                        </div>
                        <input
                            type="text"
                            className="input-field pl-10 h-10"
                            placeholder="Search transactions..."
                            disabled
                        />
                    </div>
                    <div className="flex gap-2">
                        <button className="btn-secondary h-10 flex items-center gap-2 text-sm" disabled>
                            <FaCalendarAlt />
                            <span>Date Range</span>
                        </button>
                    </div>
                </div>

                {/* Transactions Table */}
                <div className="glass-card overflow-hidden">
                    {loading ? (
                        <div className="p-12 text-center text-gray-400">
                            <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin mx-auto mb-4"></div>
                            <p>Loading transactions...</p>
                        </div>
                    ) : error ? (
                        <div className="p-12 text-center text-red-400">
                            <p>{error}</p>
                        </div>
                    ) : transactions.length === 0 ? (
                        <div className="p-12 text-center text-gray-400">
                            <FaHistory className="text-4xl mx-auto mb-4 opacity-20" />
                            <p>No transactions found</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-gray-700 bg-gray-800/50">
                                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date & ID</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Transaction Info</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Type</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-700/50">
                                    {transactions.map((txn) => {
                                        const isOutgoing = txn.senderAccountNumber === userAccountNumber;
                                        return (
                                            <tr key={txn._id} className="hover:bg-white/5 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-white font-medium">{formatDate(txn.createdAt)}</div>
                                                    <div className="text-xs text-gray-500 font-mono mt-1">{txn.transactionId}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-gray-200">
                                                        {isOutgoing ? (
                                                            <>To: <span className="text-white font-medium">{txn.recipientAccountNumber}</span></>
                                                        ) : (
                                                            <>From: <span className="text-white font-medium">{txn.senderAccountNumber}</span></>
                                                        )}
                                                    </div>
                                                    {txn.description && (
                                                        <div className="text-xs text-gray-500 mt-1 italic line-clamp-1">
                                                            "{txn.description}"
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col gap-1 items-start">
                                                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${txn.status === 'PENDING_APPROVAL' ? 'bg-yellow-500/10 text-yellow-400' :
                                                                isOutgoing ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'
                                                            }`}>
                                                            {txn.status === 'PENDING_APPROVAL' ? <FaShieldAlt size={10} /> : (isOutgoing ? <FaArrowUp size={10} /> : <FaArrowDown size={10} />)}
                                                            {txn.status === 'PENDING_APPROVAL' ? 'Pending Approval' : txn.type}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className={`px-6 py-4 text-right text-sm font-bold ${isOutgoing ? 'text-white' : 'text-green-400'
                                                    }`}>
                                                    {isOutgoing ? '-' : '+'}${txn.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {pagination.pages > 1 && (
                        <div className="px-6 py-4 bg-gray-800/20 border-t border-gray-700 flex items-center justify-between">
                            <div className="text-xs text-gray-500">
                                Showing page {pagination.page} of {pagination.pages}
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => fetchHistory(pagination.page - 1)}
                                    disabled={pagination.page === 1}
                                    className="p-2 rounded-lg bg-gray-700/50 text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-600 transition-colors"
                                >
                                    <FaChevronLeft size={14} />
                                </button>
                                <button
                                    onClick={() => fetchHistory(pagination.page + 1)}
                                    disabled={pagination.page === pagination.pages}
                                    className="p-2 rounded-lg bg-gray-700/50 text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-600 transition-colors"
                                >
                                    <FaChevronRight size={14} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default TransactionHistory;
