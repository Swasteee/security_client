import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaArrowLeft, FaMoneyBillWave, FaCheckCircle, FaExclamationTriangle, FaLock } from 'react-icons/fa';
import transactionService from '../services/transactionService';
import { useAuth } from '../context/AuthContext';

function Withdraw() {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [mfaToken, setMfaToken] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [txId, setTxId] = useState('');
    const [mfaRequired, setMfaRequired] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const result = await transactionService.withdrawFunds({
                amount: parseFloat(amount),
                description,
                mfaToken: mfaToken || undefined
            });

            if (result.status === 'mfa_required') {
                setMfaRequired(true);
            } else if (result.status === 'success') {
                setSuccess(true);
                setTxId(result.data.transactionId);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to process withdrawal');
        } finally {
            setLoading(false);
        }
    };

    if (authLoading) return null;

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center px-4">
                <div className="glass-card p-8 max-w-md w-full text-center animate-fade-in">
                    <div className="w-20 h-20 bg-primary-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <FaCheckCircle className="text-primary-400 text-4xl" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-2">Withdrawal Successful</h2>
                    <p className="text-gray-400 mb-6">
                        Your withdrawal of <span className="text-white font-bold">${parseFloat(amount).toLocaleString()}</span> has been processed.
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
                                setMfaToken('');
                                setMfaRequired(false);
                            }}
                            className="flex-1 btn-secondary"
                        >
                            New Withdrawal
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
                        <div className="w-12 h-12 bg-secondary-500/20 rounded-xl flex items-center justify-center">
                            <FaMoneyBillWave className="text-secondary-400 text-xl" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-white">Withdraw Funds</h1>
                            <p className="text-gray-400 text-sm">Securely remove funds from account</p>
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
                            <p className="text-xl font-bold text-secondary-400">${user?.balance?.toLocaleString() || '0.00'}</p>
                        </div>

                        {!mfaRequired ? (
                            <>
                                <div>
                                    <label htmlFor="amount" className="block text-sm font-medium text-gray-400 mb-2">
                                        Amount ($)
                                    </label>
                                    <div className="relative group">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-secondary-400 transition-colors">$</span>
                                        <input
                                            id="amount"
                                            type="number"
                                            step="0.01"
                                            min="0.01"
                                            max={user?.balance}
                                            required
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-10 pr-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-secondary-500/50 focus:border-secondary-500 transition-all text-2xl font-bold"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    {amount && parseFloat(amount) > user?.balance && (
                                        <p className="mt-2 text-xs text-red-400">Amount exceeds available balance</p>
                                    )}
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
                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-secondary-500/50 focus:border-secondary-500 transition-all resize-none"
                                        placeholder="Reason for withdrawal"
                                        maxLength="200"
                                    ></textarea>
                                </div>
                            </>
                        ) : (
                            <div className="animate-fade-in">
                                <div className="bg-primary-500/10 border border-primary-500/30 p-4 rounded-lg mb-6">
                                    <div className="flex items-center gap-3 text-primary-400 mb-2">
                                        <FaLock />
                                        <span className="font-bold">MFA Verification Required</span>
                                    </div>
                                    <p className="text-xs text-gray-400">
                                        Please enter the 6-digit code from your authenticator app to authorize this withdrawal of ${parseFloat(amount).toLocaleString()}.
                                    </p>
                                </div>
                                <label htmlFor="mfaToken" className="block text-sm font-medium text-gray-400 mb-2">
                                    Authenticator Code
                                </label>
                                <input
                                    id="mfaToken"
                                    type="text"
                                    maxLength="6"
                                    required
                                    autoFocus
                                    value={mfaToken}
                                    onChange={(e) => setMfaToken(e.target.value.replace(/\D/g, ''))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white text-center text-3xl font-mono tracking-[1em] focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all"
                                    placeholder="000000"
                                />
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading || !amount || parseFloat(amount) <= 0 || (mfaRequired && mfaToken.length !== 6)}
                            className={`w-full btn-primary py-4 text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden ${mfaRequired ? 'bg-primary-600 hover:bg-primary-700' : 'bg-secondary-600 hover:bg-secondary-700'}`}
                        >
                            <span className="relative z-10 flex items-center justify-center gap-2">
                                {loading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>Processing...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>{mfaRequired ? 'Verify & Withdraw' : 'Proceed to Withdrawal'}</span>
                                        <FaMoneyBillWave className="group-hover:translate-y-[-2px] transition-transform" />
                                    </>
                                )}
                            </span>
                        </button>

                        {mfaRequired && (
                            <button
                                type="button"
                                onClick={() => setMfaRequired(false)}
                                className="w-full text-gray-500 hover:text-gray-300 text-sm transition-colors"
                            >
                                Change Amount
                            </button>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Withdraw;
