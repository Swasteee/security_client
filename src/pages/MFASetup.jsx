import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaShieldAlt, FaArrowLeft, FaQrcode, FaCopy, FaCheckCircle, FaExclamationTriangle, FaLock, FaTrashAlt } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';

function MFASetup() {
    const { user, checkAuth } = useAuth();
    const [step, setStep] = useState(user?.mfaEnabled ? 'enabled' : 'initial'); // initial, setup, enabled
    const [setupData, setSetupData] = useState(null);
    const [token, setToken] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleInitiateSetup = async () => {
        setLoading(true);
        setError('');
        try {
            const result = await authService.setupMFA();
            if (result.status === 'success') {
                setSetupData(result.data);
                setStep('setup');
            } else {
                setError(result.message || 'Failed to initiate MFA setup');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Error initiating MFA setup');
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const result = await authService.verifyMFA(token);
            if (result.status === 'success') {
                await checkAuth(); // Refresh user state
                setStep('enabled');
            } else {
                setError(result.message || 'Verification failed');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Error verifying token');
        } finally {
            setLoading(false);
        }
    };

    const handleDisable = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const result = await authService.disableMFA(password);
            if (result.status === 'success') {
                await checkAuth(); // Refresh user state
                setStep('initial');
                setPassword('');
            } else {
                setError(result.message || 'Failed to disable MFA');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Error disabling MFA');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        // Could add a toast notification here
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
                    <h1 className="text-3xl font-bold gradient-text">Security Settings</h1>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 mb-6 flex items-start gap-3 animate-slide-in">
                        <FaExclamationTriangle className="text-red-400 mt-0.5 flex-shrink-0" />
                        <p className="text-red-200 text-sm">{error}</p>
                    </div>
                )}

                {/* Initial Step: MFA Not Enabled */}
                {step === 'initial' && (
                    <div className="glass-card p-8 text-center animate-fade-in">
                        <div className="flex justify-center mb-6">
                            <div className="w-20 h-20 bg-primary-500/10 rounded-full flex items-center justify-center border border-primary-500/20">
                                <FaShieldAlt className="text-primary-400 text-4xl" />
                            </div>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-4">Two-Factor Authentication (MFA)</h2>
                        <p className="text-gray-400 mb-8 max-w-md mx-auto">
                            Two-factor authentication adds an extra layer of security to your account.
                            To log in, you'll need to provide a 6-digit code from your authenticator app.
                        </p>
                        <button
                            onClick={handleInitiateSetup}
                            disabled={loading}
                            className="btn-primary flex items-center gap-2 mx-auto"
                        >
                            {loading ? 'Initiating...' : 'Enable 2FA Now'}
                        </button>
                    </div>
                )}

                {/* Setup Step: Scanning QR Code */}
                {step === 'setup' && setupData && (
                    <div className="space-y-6 animate-fade-in">
                        <div className="glass-card p-8">
                            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                <span className="bg-primary-500 text-white w-6 h-6 rounded-full inline-flex items-center justify-center text-sm">1</span>
                                Scan QR Code
                            </h2>
                            <div className="flex flex-col md:flex-row items-center gap-8">
                                <div className="bg-white p-4 rounded-xl shadow-lg shadow-primary-500/10 transition-transform hover:scale-105">
                                    <img src={setupData.qrCode} alt="QR Code" className="w-48 h-48" />
                                </div>
                                <div className="flex-1 space-y-4">
                                    <p className="text-gray-400 text-sm">
                                        Open your authenticator app (like Google Authenticator, Authy, or Microsoft Authenticator) and scan this QR code.
                                    </p>
                                    <div className="bg-black/30 rounded-lg p-3 border border-gray-700">
                                        <p className="text-xs text-gray-500 uppercase font-bold mb-1">Manual Entry Key</p>
                                        <div className="flex items-center justify-between gap-4">
                                            <code className="text-primary-400 font-mono text-lg break-all">{setupData.secret}</code>
                                            <button
                                                onClick={() => copyToClipboard(setupData.secret)}
                                                className="text-gray-400 hover:text-white transition-colors"
                                                title="Copy to clipboard"
                                            >
                                                <FaCopy />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="glass-card p-8">
                            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                <span className="bg-primary-500 text-white w-6 h-6 rounded-full inline-flex items-center justify-center text-sm">2</span>
                                Verify Code
                            </h2>
                            <form onSubmit={handleVerify} className="space-y-4">
                                <div>
                                    <label htmlFor="token" className="block text-sm font-medium text-gray-400 mb-2">
                                        Enter the 6-digit code from your app
                                    </label>
                                    <input
                                        id="token"
                                        type="text"
                                        inputMode="numeric"
                                        pattern="[0-9]{6}"
                                        maxLength="6"
                                        required
                                        value={token}
                                        onChange={(e) => setToken(e.target.value)}
                                        className="input-field text-center text-2xl tracking-widest h-16"
                                        placeholder="000000"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={loading || token.length !== 6}
                                    className="btn-primary w-full h-12 flex items-center justify-center gap-2"
                                >
                                    {loading ? 'Verifying...' : 'Verify & Enable MFA'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setStep('initial')}
                                    className="w-full text-sm text-gray-500 hover:text-gray-300 transition-colors"
                                >
                                    Cancel Setup
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Enabled Step: MFA is Active */}
                {step === 'enabled' && (
                    <div className="space-y-6 animate-fade-in">
                        <div className="glass-card p-8 text-center border-t-4 border-green-500">
                            <div className="flex justify-center mb-6">
                                <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center border border-green-500/20">
                                    <FaCheckCircle className="text-green-400 text-4xl" />
                                </div>
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">MFA is Active</h2>
                            <p className="text-gray-400 mb-6">Your account is now protected with two-factor authentication.</p>
                        </div>

                        {/* Backup Codes Section (Show only once or provide a button) */}
                        {setupData?.backupCodes && (
                            <div className="glass-card p-8">
                                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                    <FaLock className="text-primary-400" />
                                    Backup Recovery Codes
                                </h3>
                                <p className="text-gray-400 text-sm mb-6">
                                    Save these recovery codes in a safe place. If you lose access to your authenticator app, you can use these to log into your account.
                                </p>
                                <div className="grid grid-cols-2 gap-3 bg-black/40 p-6 rounded-xl border border-gray-700 font-mono text-sm">
                                    {setupData.backupCodes.map((code, index) => (
                                        <div key={index} className="flex items-center justify-between group">
                                            <span className="text-gray-300">{index + 1}. {code}</span>
                                        </div>
                                    ))}
                                </div>
                                <button
                                    onClick={() => copyToClipboard(setupData.backupCodes.join('\n'))}
                                    className="btn-secondary w-full mt-6 flex items-center justify-center gap-2"
                                >
                                    <FaCopy />
                                    <span>Copy All Codes</span>
                                </button>
                            </div>
                        )}

                        {/* Disable MFA Section */}
                        <div className="glass-card p-8 border-t-4 border-red-900/50">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                <FaTrashAlt className="text-red-400" />
                                Disable Two-Factor Authentication
                            </h3>
                            <p className="text-gray-400 text-sm mb-6">
                                If you disable MFA, your account will be less secure. You will only need your password to log in.
                            </p>
                            <form onSubmit={handleDisable} className="space-y-4">
                                <div>
                                    <label htmlFor="password-disable" className="block text-sm font-medium text-gray-400 mb-2">
                                        Enter your password to confirm
                                    </label>
                                    <input
                                        id="password-disable"
                                        type="password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="input-field"
                                        placeholder="Your password"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={loading || !password}
                                    className="w-full py-3 px-4 rounded-xl font-bold bg-red-900/20 text-red-400 border border-red-900/50 hover:bg-red-900/40 transition-all shadow-lg hover:shadow-red-900/10"
                                >
                                    {loading ? 'Disabling...' : 'Disable MFA'}
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default MFASetup;
