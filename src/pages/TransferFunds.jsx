import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaExchangeAlt, FaArrowLeft, FaShieldAlt, FaExclamationCircle, FaCheckCircle, FaMoneyBillWave } from 'react-icons/fa';
import transactionService from '../services/transactionService';
import Captcha from '../components/Captcha';

function TransferFunds() {
    const [formData, setFormData] = useState({
        recipientAccountNumber: '',
        amount: '',
        description: '',
        captchaAnswer: '',
        captchaHash: ''
    });
    const [summary, setSummary] = useState(null);
    const [mfaToken, setMfaToken] = useState('');
    const [mfaRequired, setMfaRequired] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchSummary();
    }, []);

    const fetchSummary = async () => {
        try {
            const result = await transactionService.getAccountSummary();
            if (result.status === 'success') {
                setSummary(result.data);
            }
        } catch (err) {
            setError('Failed to load account summary');
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const result = await transactionService.transferFunds({
                ...formData,
                amount: parseFloat(formData.amount),
                mfaToken
            });

            if (result.status === 'success') {
                if (result.data?.status === 'PENDING_APPROVAL') {
                    setSuccess('pending');
                } else {
                    setSuccess(true);
                }
                setFormData({ recipientAccountNumber: '', amount: '', description: '' });
                setMfaToken('');
                setMfaRequired(false);
                fetchSummary();
            } else if (result.status === 'mfa_required') {
                setMfaRequired(true);
                setError('');
            } else {
                setError(result.message || 'Transfer failed');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'An unexpected error occurred during transfer');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen py-12 px-4">
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <Link to="/dashboard" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
                        <FaArrowLeft />
                        <span>Back to Dashboard</span>
                    </Link>
                    <h1 className="text-3xl font-bold gradient-text">Transfer Funds</h1>
                </div>

                {/* Account card */}
                {summary && (
                    <div className="glass-card p-6 mb-8 border-l-4 border-primary-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-400 text-sm">Main Account ({summary.accountNumber})</p>
                                <p className="text-2xl font-bold text-white mt-1">
                                    ${summary.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </p>
                            </div>
                            <div className="bg-primary-500/20 p-3 rounded-full">
                                <FaMoneyBillWave className="text-primary-400 text-xl" />
                            </div>
                        </div>
                    </div>
                )}

                {/* Success/Pending Message */}
                {success && (
                    <div className="glass-card p-8 mb-8 text-center animate-scale-in">
                        <div className="flex justify-center mb-4">
                            {success === 'pending' ? (
                                <FaShieldAlt className="text-yellow-400 text-6xl" />
                            ) : (
                                <FaCheckCircle className="text-green-400 text-6xl" />
                            )}
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">
                            {success === 'pending' ? 'Transaction Pending Approval' : 'Transfer Successful!'}
                        </h2>
                        <p className="text-gray-400 mb-6">
                            {success === 'pending'
                                ? 'Your transaction is under review for security purposes. You will be notified once approved.'
                                : 'Your funds have been transferred successfully.'}
                        </p>
                        <div className="flex gap-4 justify-center">
                            <button
                                onClick={() => setSuccess(false)}
                                className="btn-secondary"
                            >
                                New Transfer
                            </button>
                            <Link to="/dashboard" className="btn-primary">
                                Go to Dashboard
                            </Link>
                        </div>
                    </div>
                )}

                {!success && (
                    <div className="glass-card p-8">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Error Message */}
                            {error && (
                                <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 flex items-start gap-3 animate-slide-in">
                                    <FaExclamationCircle className="text-red-400 mt-0.5 flex-shrink-0" />
                                    <p className="text-red-200 text-sm">{error}</p>
                                </div>
                            )}

                            {/* Recipient Account */}
                            <div>
                                <label htmlFor="recipientAccountNumber" className="block text-sm font-medium text-gray-300 mb-2">
                                    Recipient Account Number
                                </label>
                                <div className="relative">
                                    <input
                                        id="recipientAccountNumber"
                                        name="recipientAccountNumber"
                                        type="text"
                                        required
                                        maxLength="12"
                                        value={formData.recipientAccountNumber}
                                        onChange={handleChange}
                                        className="input-field"
                                        placeholder="Enter 12-digit account number"
                                    />
                                </div>
                            </div>

                            {/* Amount */}
                            <div>
                                <label htmlFor="amount" className="block text-sm font-medium text-gray-300 mb-2">
                                    Amount ($)
                                </label>
                                <div className="relative">
                                    <input
                                        id="amount"
                                        name="amount"
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        required
                                        value={formData.amount}
                                        onChange={handleChange}
                                        className="input-field"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
                                    Description (Optional)
                                </label>
                                <textarea
                                    id="description"
                                    name="description"
                                    rows="3"
                                    value={formData.description}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="What is this transfer for?"
                                    maxLength="200"
                                ></textarea>
                            </div>

                            {/* MFA Token Field */}
                            {mfaRequired && (
                                <div className="animate-scale-in">
                                    <div className="bg-primary-500/10 border border-primary-500/30 rounded-lg p-4 mb-4 flex items-center gap-3">
                                        <FaShieldAlt className="text-primary-400" />
                                        <p className="text-primary-200 text-sm">Two-Factor Authentication Required</p>
                                    </div>
                                    <label htmlFor="mfaToken" className="block text-sm font-medium text-gray-300 mb-2">
                                        Authenticator Code
                                    </label>
                                    <input
                                        id="mfaToken"
                                        type="text"
                                        inputMode="numeric"
                                        pattern="[0-9]{6}"
                                        maxLength="6"
                                        required
                                        value={mfaToken}
                                        onChange={(e) => setMfaToken(e.target.value)}
                                        className="input-field text-center text-2xl tracking-[0.5em] font-mono"
                                        placeholder="000000"
                                        autoFocus
                                    />
                                </div>
                            )}

                            {/* CAPTCHA */}
                            <div className="bg-gray-800/50 rounded-lg p-4">
                                <Captcha
                                    onCaptchaChange={(answer, hash) => {
                                        setFormData(prev => ({ ...prev, captchaAnswer: answer, captchaHash: hash }));
                                    }}
                                />
                            </div>

                            {/* Notice */}
                            <div className="bg-gray-800/50 rounded-lg p-4 flex items-start gap-3">
                                <FaShieldAlt className="text-primary-400 mt-0.5" />
                                <p className="text-gray-400 text-xs text-balance">
                                    For your security, high-value transfers may require additional verification.
                                    Please ensure all recipient details are correct before proceeding.
                                </p>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={loading || !formData.recipientAccountNumber || !formData.amount}
                                className="btn-primary w-full flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>Processing...</span>
                                    </>
                                ) : (
                                    <>
                                        <FaExchangeAlt />
                                        <span>Send Funds</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                )
                }
            </div >
        </div >
    );
}

export default TransferFunds;
