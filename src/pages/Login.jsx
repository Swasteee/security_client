import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaLock, FaEnvelope, FaShieldAlt, FaExclamationCircle } from 'react-icons/fa';

function Login() {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        mfaToken: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [mfaRequired, setMfaRequired] = useState(false);
    const [attemptsRemaining, setAttemptsRemaining] = useState(null);

    const { login } = useAuth();
    const navigate = useNavigate();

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
            const result = await login(formData);

            if (result.success) {
                navigate('/dashboard');
            } else if (result.mfaRequired) {
                setMfaRequired(true);
                setError('');
            } else {
                setError(result.message || 'Login failed');
                if (result.attemptsRemaining !== undefined) {
                    setAttemptsRemaining(result.attemptsRemaining);
                }
            }
        } catch (err) {
            setError('An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
            <div className="max-w-md w-full">
                {/* Header */}
                <div className="text-center mb-8 animate-fade-in">
                    <Link to="/" className="inline-block">
                        <h1 className="text-4xl font-bold gradient-text mb-2">SecureBank</h1>
                    </Link>
                    <p className="text-gray-400">Sign in to your account</p>
                </div>

                {/* Login Form */}
                <div className="glass-card p-8 animate-fade-in">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 flex items-start gap-3 animate-slide-in">
                                <FaExclamationCircle className="text-red-400 mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                    <p className="text-red-200 text-sm">{error}</p>
                                    {attemptsRemaining !== null && attemptsRemaining > 0 && (
                                        <p className="text-red-300 text-xs mt-1">
                                            {attemptsRemaining} attempt{attemptsRemaining !== 1 ? 's' : ''} remaining
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Email Field */}
                        {!mfaRequired && (
                            <>
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <FaEnvelope className="text-gray-400" />
                                        </div>
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            autoComplete="email"
                                            required
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="input-field pl-10"
                                            placeholder="you@example.com"
                                        />
                                    </div>
                                </div>

                                {/* Password Field */}
                                <div>
                                    <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                                        Password
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <FaLock className="text-gray-400" />
                                        </div>
                                        <input
                                            id="password"
                                            name="password"
                                            type="password"
                                            autoComplete="current-password"
                                            required
                                            value={formData.password}
                                            onChange={handleChange}
                                            className="input-field pl-10"
                                            placeholder="Enter your password"
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        {/* MFA Token Field */}
                        {mfaRequired && (
                            <div className="animate-slide-in">
                                <div className="bg-primary-500/20 border border-primary-500/50 rounded-lg p-4 mb-4 flex items-start gap-3">
                                    <FaShieldAlt className="text-primary-400 mt-0.5" />
                                    <div>
                                        <p className="text-primary-200 text-sm font-medium">Two-Factor Authentication Required</p>
                                        <p className="text-primary-300 text-xs mt-1">Enter the 6-digit code from your authenticator app</p>
                                    </div>
                                </div>

                                <label htmlFor="mfaToken" className="block text-sm font-medium text-gray-300 mb-2">
                                    Authentication Code
                                </label>
                                <input
                                    id="mfaToken"
                                    name="mfaToken"
                                    type="text"
                                    inputMode="numeric"
                                    pattern="[0-9]{6}"
                                    maxLength="6"
                                    required
                                    value={formData.mfaToken}
                                    onChange={handleChange}
                                    className="input-field text-center text-2xl tracking-widest"
                                    placeholder="000000"
                                    autoFocus
                                />
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    <span>Signing in...</span>
                                </>
                            ) : (
                                <>
                                    <FaLock />
                                    <span>{mfaRequired ? 'Verify & Sign In' : 'Sign In'}</span>
                                </>
                            )}
                        </button>
                    </form>

                    {/* Links */}
                    <div className="mt-6 text-center text-sm">
                        <p className="text-gray-400">
                            Don't have an account?{' '}
                            <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                                Sign up
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Security Notice */}
                <div className="mt-6 text-center">
                    <p className="text-xs text-gray-500 flex items-center justify-center gap-2">
                        <FaShieldAlt />
                        <span>Your connection is secured with 256-bit encryption</span>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;
