import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaWallet, FaExchangeAlt, FaHistory, FaCog, FaShieldAlt, FaSignOutAlt, FaUser } from 'react-icons/fa';

import transactionService from '../services/transactionService';

function Dashboard() {
    const { user, loading, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const [loadingLogout, setLoadingLogout] = useState(false);
    const [summary, setSummary] = useState(null);

    useEffect(() => {
        if (!loading && !isAuthenticated) {
            navigate('/login');
        } else if (isAuthenticated) {
            // Fetch account summary
            transactionService.getAccountSummary()
                .then(response => {
                    if (response.status === 'success') {
                        setSummary(response.data);
                    }
                })
                .catch(err => console.error('Failed to fetch summary', err));
        }
    }, [loading, isAuthenticated, navigate]);

    const handleLogout = async () => {
        setLoadingLogout(true);
        await logout();
        navigate('/login');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading...</p>
                </div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="min-h-screen">
            {/* Header */}
            <header className="glass-card sticky top-0 z-50 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center py-4">
                        <h1 className="text-2xl font-bold gradient-text">SecureBank</h1>

                        <div className="flex items-center gap-4">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm text-gray-400">Welcome back,</p>
                                <p className="font-medium text-white">{user.fullName}</p>
                            </div>

                            {(user.role === 'admin' || user.role === 'manager') && (
                                <Link
                                    to="/admin"
                                    className="px-4 py-2 bg-purple-500/10 text-purple-400 border border-purple-500/30 rounded-lg text-xs font-bold hover:bg-purple-500/20 transition-all flex items-center gap-2"
                                >
                                    <FaShieldAlt />
                                    Admin Panel
                                </Link>
                            )}

                            <button
                                onClick={handleLogout}
                                disabled={loadingLogout}
                                className="btn-secondary flex items-center gap-2 text-sm"
                            >
                                {loadingLogout ? (
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <FaSignOutAlt />
                                        <span className="hidden sm:inline">Logout</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Account Overview */}
                <div className="mb-8 animate-fade-in">
                    <h2 className="text-2xl font-bold text-white mb-6">Account Overview</h2>

                    <div className="grid md:grid-cols-3 gap-6">
                        {/* Balance Card */}
                        <div className="glass-card p-6 hover:scale-105 transition-transform">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-12 h-12 bg-primary-500/20 rounded-lg flex items-center justify-center">
                                    <FaWallet className="text-primary-400 text-xl" />
                                </div>
                                <span className="text-xs text-gray-400">Account Balance</span>
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-white mb-1">
                                    ${user.balance?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}
                                </p>
                                <p className="text-sm text-gray-400">Account #{user.accountNumber}</p>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="glass-card p-6">
                            <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
                            <div className="space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    <Link to="/deposit" className="btn-primary flex flex-col items-center justify-center py-4 gap-2 text-sm bg-green-600/80 hover:bg-green-600 border-green-500/50">
                                        <FaWallet className="text-white text-lg" />
                                        <span>Deposit</span>
                                    </Link>
                                    <Link to="/withdraw" className="btn-secondary flex flex-col items-center justify-center py-4 gap-2 text-sm">
                                        <FaExchangeAlt className="text-primary-400 text-lg" />
                                        <span>Withdraw</span>
                                    </Link>
                                </div>
                                <Link to="/transfer" className="w-full btn-secondary flex items-center gap-3 justify-start">
                                    <FaExchangeAlt className="text-primary-400" />
                                    <span>Transfer Funds</span>
                                </Link>
                                <Link to="/history" className="w-full btn-secondary flex items-center gap-3 justify-start">
                                    <FaHistory className="text-secondary-400" />
                                    <span>View History</span>
                                </Link>
                                <Link to="/profile" className="w-full btn-secondary flex items-center gap-3 justify-start">
                                    <FaUser className="text-gray-400" />
                                    <span>Edit Profile</span>
                                </Link>
                            </div>
                        </div>

                        {/* Account Info */}
                        <div className="glass-card p-6">
                            <h3 className="text-lg font-semibold text-white mb-4">Account Details</h3>
                            <div className="space-y-3">
                                <div className="flex items-start gap-3">
                                    <FaUser className="text-gray-400 mt-1" />
                                    <div>
                                        <p className="text-xs text-gray-400">Name</p>
                                        <p className="text-sm text-white">{user.fullName}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <FaShieldAlt className="text-gray-400 mt-1" />
                                    <div>
                                        <p className="text-xs text-gray-400">Security</p>
                                        <p className="text-sm text-white">
                                            MFA: {user.mfaEnabled ?
                                                <span className="text-green-400">Enabled ✓</span> :
                                                <span className="text-yellow-400">Not Enabled</span>
                                            }
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <FaCog className="text-gray-400 mt-1" />
                                    <div>
                                        <p className="text-xs text-gray-400">Role</p>
                                        <p className="text-sm text-white capitalize">{user.role}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Security Alert */}
                {!user.mfaEnabled && (
                    <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-4 mb-8 animate-pulse-glow">
                        <div className="flex items-start gap-3">
                            <FaShieldAlt className="text-yellow-400 mt-0.5 text-xl" />
                            <div className="flex-1">
                                <h3 className="text-yellow-200 font-semibold mb-1">Enhance Your Security</h3>
                                <p className="text-yellow-300 text-sm mb-3">
                                    Two-factor authentication is not enabled. Protect your account by enabling MFA.
                                </p>
                                <Link to="/mfa-setup" className="btn-primary text-sm inline-block">
                                    Enable MFA Now
                                </Link>
                            </div>
                        </div>
                    </div>
                )}

                {/* Recent Activity */}
                <div className="animate-fade-in">
                    <h2 className="text-2xl font-bold text-white mb-6">Recent Activity</h2>

                    <div className="glass-card p-6">
                        {summary?.recentTransactions?.length > 0 ? (
                            <div className="space-y-4">
                                {summary.recentTransactions.map((tx) => (
                                    <div key={tx.transactionId} className="flex items-center justify-between p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors border border-white/5">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.status === 'PENDING_APPROVAL' ? 'bg-yellow-500/20 text-yellow-400' :
                                                    tx.type === 'DEPOSIT' ? 'bg-green-500/20 text-green-400' :
                                                        tx.type === 'WITHDRAWAL' ? 'bg-red-500/20 text-red-400' :
                                                            'bg-blue-500/20 text-blue-400'
                                                }`}>
                                                {tx.status === 'PENDING_APPROVAL' ? <FaShieldAlt /> : (
                                                    <>
                                                        {tx.type === 'DEPOSIT' && <FaWallet />}
                                                        {tx.type === 'WITHDRAWAL' && <FaExchangeAlt className="rotate-90" />}
                                                        {tx.type === 'TRANSFER' && <FaExchangeAlt />}
                                                    </>
                                                )}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="text-white font-medium">
                                                        {tx.type === 'DEPOSIT' ? 'Deposit' :
                                                            tx.type === 'WITHDRAWAL' ? 'Withdrawal' :
                                                                tx.sender === user.id ? `Transfer to ${tx.recipientAccountNumber}` :
                                                                    `Transfer from ${tx.senderAccountNumber}`}
                                                    </p>
                                                    {tx.status === 'PENDING_APPROVAL' && (
                                                        <span className="text-[10px] bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full uppercase font-bold tracking-wider">Pending</span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-gray-400">
                                                    {new Date(tx.createdAt).toLocaleDateString()} • {new Date(tx.createdAt).toLocaleTimeString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className={`text-right font-bold ${tx.status === 'PENDING_APPROVAL' ? 'text-yellow-400' :
                                                tx.type === 'DEPOSIT' || (tx.type === 'TRANSFER' && tx.recipient === user.id)
                                                    ? 'text-green-400'
                                                    : 'text-white'
                                            }`}>
                                            {tx.status === 'PENDING_APPROVAL' ? '' : (tx.type === 'DEPOSIT' || (tx.type === 'TRANSFER' && tx.recipient === user.id) ? '+' : '-')}
                                            ${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <FaHistory className="text-gray-600 text-5xl mx-auto mb-4" />
                                <p className="text-gray-400 mb-2">No recent transactions</p>
                                <p className="text-gray-500 text-sm">Your transaction history will appear here</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

export default Dashboard;
