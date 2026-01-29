import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaArrowLeft, FaWallet, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import transactionService from '../services/transactionService';
import { useAuth } from '../context/AuthContext';

function Deposit() {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [txId, setTxId] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const result = await transactionService.depositFunds({
                amount: parseFloat(amount),
                description
            });

            if (result.status === 'success') {
                setSuccess(true);
                setTxId(result.data.transactionId);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to process deposit');
        } finally {
            setLoading(false);
        }
    };

    if (authLoading) return null;

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center px-4">
                <div className="glass-card p-8 max-w-md w-full text-center animate-fade-in">
                    <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <FaCheckCircle className="text-green-500 text-4xl" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-2">Deposit Successful</h2>
                    <p className="text-gray-400 mb-6">
                        Your deposit of <span className="text-white font-bold">${parseFloat(amount).toLocaleString()}</span> has been processed.
                    </p>
                    <div className="bg-white/5 rounded-lg p-4 mb-8 text-left">
                        <div className="flex justify-between mb-2">
                            <span className="text-gray-500 text-sm">Transaction ID</span>
                            <span className="text-gray-300 text-sm font-mono">{txId}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500 text-sm">Status</span>
                            <span className="text-green-400 text-sm font-bold">COMPLETED</span>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <Link to="/dashboard" className="flex-1 btn-primary">
                            Dashboard
                        </Link>
                        <button
                            onClick={() => {
                                setSuccess(false);
                                setAmount('');
                                setDescription('');
                            }}
                            className="flex-1 btn-secondary"
                        >
                            New Deposit
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md mx-auto">
                {/* Back Link */}
                <Link to="/dashboard" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 group">
                    <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" />
                    <span>Back to Dashboard</span>
                </Link>

                <div className="glass-card p-8 animate-fade-in">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-primary-500/20 rounded-xl flex items-center justify-center">
                            <FaWallet className="text-primary-400 text-xl" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-white">Deposit Funds</h1>
                            <p className="text-gray-400 text-sm">Add money to your account</p>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-lg mb-6 flex items-center gap-3 animate-shake">
                            <FaExclamationTriangle className="flex-shrink-0" />
                            <p className="text-sm font-medium">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Current Balance Hint */}
                        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                            <p className="text-xs text-gray-500 mb-1 uppercase font-bold tracking-wider">Available Balance</p>
                            <p className="text-xl font-bold text-primary-400">${user?.balance?.toLocaleString() || '0.00'}</p>
                        </div>

                        <div>
                            <label htmlFor="amount" className="block text-sm font-medium text-gray-400 mb-2">
                                Amount ($)
                            </label>
                            <div className="relative group">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary-400 transition-colors">$</span>
                                <input
                                    id="amount"
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    required
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-10 pr-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all text-2xl font-bold"
                                    placeholder="0.00"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-400 mb-2">
                                Description (Optional)
                            </label>
                            <textarea
                                id="description"
                                rows="3"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all resize-none"
                                placeholder="What is this deposit for?"
                                maxLength="200"
                            ></textarea>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !amount || parseFloat(amount) <= 0}
                            className="w-full btn-primary py-4 text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
                        >
                            <span className="relative z-10 flex items-center justify-center gap-2">
                                {loading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>Processing...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Complete Deposit</span>
                                        <FaWallet className="group-hover:rotate-12 transition-transform" />
                                    </>
                                )}
                            </span>
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Deposit;
