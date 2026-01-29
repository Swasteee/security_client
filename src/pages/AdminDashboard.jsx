import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    FaUsers, FaExchangeAlt, FaShieldAlt, FaHistory, FaUserLock,
    FaArrowRight, FaChartLine, FaExclamationTriangle, FaSearch,
    FaArrowLeft, FaSignOutAlt,
    FaWallet, FaCheckCircle
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import adminService from '../services/adminService';

function AdminDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [logs, setLogs] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [pendingTransactions, setPendingTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState('overview'); // overview, users, logs, transactions
    const [txnSearch, setTxnSearch] = useState('');
    const [txnType, setTxnType] = useState('');
    const [ipBlocks, setIpBlocks] = useState([]);
    const [showIPModal, setShowIPModal] = useState(false);
    const [showLimitModal, setShowLimitModal] = useState(false);
    const [showSessionModal, setShowSessionModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [tempLimits, setTempLimits] = useState({ dailyTransfer: 0, dailyWithdrawal: 0, monthlyTotal: 0 });
    const [newIP, setNewIP] = useState({ ip: '', reason: '' });

    useEffect(() => {
        if (!user || (user.role !== 'admin' && user.role !== 'manager')) {
            navigate('/dashboard');
            return;
        }
        fetchData();
    }, [user, navigate]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const statsResult = await adminService.getStats();
            if (statsResult.status === 'success') {
                setStats(statsResult.data);
                setLogs(statsResult.data.recentLogs);
            }

            const usersResult = await adminService.getUsers(1, 100);
            if (usersResult.status === 'success') {
                setUsers(usersResult.data.users);
            }

            const txnResult = await adminService.getAllTransactions(1, 50);
            if (txnResult.status === 'success') {
                setTransactions(txnResult.data.transactions);
            }

            const pendingResult = await adminService.getPendingTransactions();
            if (pendingResult.status === 'success') {
                setPendingTransactions(pendingResult.data.transactions || pendingResult.data);
            }

            const ipResult = await adminService.getBlockedIPs();
            if (ipResult.status === 'success') {
                setIpBlocks(ipResult.data);
            }
        } catch (err) {
            setError('Failed to fetch admin data');
        } finally {
            setLoading(false);
        }
    };

    const handleReviewTransaction = async (id, action, reason) => {
        if (!window.confirm(`Are you sure you want to ${action} this transaction?`)) return;
        try {
            const result = await adminService.reviewTransaction(id, action, reason);
            if (result.status === 'success') {
                setPendingTransactions(pendingTransactions.filter(t => t._id !== id));
                alert(`Transaction ${action}D successfully`);
                fetchData(); // Refresh all data to update balances/logs
            }
        } catch (err) {
            alert(err.response?.data?.message || `Failed to ${action} transaction`);
        }
    };

    const handleBlockIP = async (e) => {
        e.preventDefault();
        try {
            const result = await adminService.blockIP(newIP);
            if (result.status === 'success') {
                setIpBlocks([result.data, ...ipBlocks]);
                setNewIP({ ip: '', reason: '' });
                setShowIPModal(false);
                alert('IP blocked successfully');
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to block IP');
        }
    };

    const handleUnblockIP = async (blockId) => {
        if (!window.confirm('Are you sure you want to unblock this IP?')) return;
        try {
            const result = await adminService.unblockIP(blockId);
            if (result.status === 'success') {
                setIpBlocks(ipBlocks.filter(b => b._id !== blockId));
                alert('IP unblocked successfully');
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to unblock IP');
        }
    };

    const handleRoleChange = async (userId, newRole) => {
        try {
            const result = await adminService.updateUserRole(userId, newRole);
            if (result.status === 'success') {
                setUsers(users.map(u => u._id === userId ? { ...u, role: newRole } : u));
                alert(`Role updated to ${newRole}`);
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update user role');
        }
    };

    const handleToggleStatus = async (userId) => {
        try {
            const result = await adminService.toggleUserStatus(userId);
            if (result.status === 'success') {
                setUsers(users.map(u => u._id === userId ? { ...u, isLocked: result.data.isLocked } : u));
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update user status');
        }
    };

    const handleUpdateLimits = async (e) => {
        e.preventDefault();
        try {
            const result = await adminService.updateLimits(selectedUser._id, tempLimits);
            if (result.status === 'success') {
                setUsers(users.map(u => u._id === selectedUser._id ? { ...u, limits: result.data.limits } : u));
                setShowLimitModal(false);
                alert('Limits updated successfully');
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update limits');
        }
    };

    const openLimitModal = (u) => {
        setSelectedUser(u);
        setTempLimits({
            dailyTransfer: u.limits?.dailyTransfer || 5000,
            dailyWithdrawal: u.limits?.dailyWithdrawal || 1000,
            monthlyTotal: u.limits?.monthlyTotal || 20000
        });
        setShowLimitModal(true);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading && !stats) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0f18]">
            {/* Admin Sidebar/Header */}
            <header className="glass-card sticky top-0 z-50 backdrop-blur-xl border-b border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center py-4">
                        <div className="flex items-center gap-6">
                            <div className="flex flex-col">
                                <h1 className="text-2xl font-black gradient-text tracking-tighter leading-none">SECUREBANK</h1>
                                <span className="text-[10px] text-gray-500 font-bold tracking-[4px] uppercase mt-1">Intelligence Portal</span>
                            </div>
                            <span className="bg-primary-500/10 text-primary-400 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-primary-500/20">Oversight Active</span>
                        </div>

                        <div className="flex items-center gap-4">
                            <Link to="/dashboard" className="text-sm text-gray-400 hover:text-white flex items-center gap-2">
                                <FaArrowLeft size={12} />
                                User Dashboard
                            </Link>
                            <button onClick={logout} className="text-gray-400 hover:text-red-400 transition-colors">
                                <FaSignOutAlt />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Grid */}
                {stats && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <StatCard icon={<FaUsers />} label="Total Users" value={stats.totalUsers} color="primary" />
                        <StatCard icon={<FaExchangeAlt />} label="Transactions" value={stats.totalTransactions} color="secondary" />
                        <StatCard icon={<FaWallet />} label="Total Volume" value={new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(stats.totalVolume)} color="green" />
                        <StatCard icon={<FaShieldAlt />} label="Security Threats" value={stats.securityAlerts || 0} color="red" pulse={stats.securityAlerts > 0} />
                    </div>
                )}

                {/* Main View Tabs */}
                <div className="flex gap-2 mb-8 p-1.5 bg-black/40 backdrop-blur-xl border border-white/5 rounded-2xl w-fit overflow-x-auto no-scrollbar">
                    <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} label="Overview" />
                    <TabButton active={activeTab === 'governance'} onClick={() => setActiveTab('governance')} label="Governance" />
                    <TabButton active={activeTab === 'users'} onClick={() => setActiveTab('users')} label="User Management" />
                    <TabButton active={activeTab === 'transactions'} onClick={() => setActiveTab('transactions')} label="Transactions" />
                    <TabButton active={activeTab === 'security'} onClick={() => setActiveTab('security')} label="Security Control" />
                    <TabButton active={activeTab === 'logs'} onClick={() => setActiveTab('logs')} label="Audit Logs" />
                </div>

                {/* Content Area */}
                <div className="space-y-8 animate-fade-in">
                    {activeTab === 'overview' && (
                        <div className="grid lg:grid-cols-2 gap-8">
                            {/* Recent Security Activity */}
                            <div className="stat-card group !p-0 overflow-hidden">
                                <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
                                    <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></div>
                                        Security Nexus
                                    </h3>
                                    <button onClick={() => setActiveTab('logs')} className="text-[10px] font-black text-primary-400 hover:text-white uppercase tracking-widest transition-colors">Audit Trail</button>
                                </div>
                                <div className="divide-y divide-white/5">
                                    {logs.map((log) => (
                                        <div key={log._id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-2 h-2 rounded-full ${getActionColor(log.action)}`}></div>
                                                <div>
                                                    <p className="text-sm text-gray-300 font-medium">{log.action.replace(/_/g, ' ')}</p>
                                                    <p className="text-xs text-gray-500">{log.user?.email || 'System'}</p>
                                                </div>
                                            </div>
                                            <p className="text-[10px] text-gray-600">{formatDate(log.createdAt)}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* New Users */}
                            <div className="stat-card group !p-0 overflow-hidden">
                                <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
                                    <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-secondary-500"></div>
                                        Custodial Growth
                                    </h3>
                                    <button onClick={() => setActiveTab('users')} className="text-[10px] font-black text-secondary-400 hover:text-white uppercase tracking-widest transition-colors">Governance</button>
                                </div>
                                <div className="divide-y divide-white/5">
                                    {users.slice(0, 5).map((u) => (
                                        <div key={u._id} className="p-4 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-gray-700 to-gray-800 rounded-full flex items-center justify-center text-xs font-bold text-gray-400">
                                                    {u.fullName.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-sm text-white font-medium">{u.fullName}</p>
                                                    <p className="text-xs text-gray-500">#{u.accountNumber}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className={`text-[10px] px-2 py-0.5 rounded-full ${u.isLocked ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                                                    {u.isLocked ? 'Locked' : 'Active'}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'governance' && (
                        <div className="stat-card group">
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Transaction Governance</h3>
                                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Review and approve high-value transactions</p>
                                </div>
                                <div className="bg-white/5 px-4 py-2 rounded-lg border border-white/10">
                                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Pending Actions: {pendingTransactions.length}</span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {pendingTransactions.length === 0 ? (
                                    <div className="text-center py-12 bg-white/5 rounded-xl border border-dashed border-white/10">
                                        <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-3">
                                            <FaCheckCircle className="text-green-500" size={24} />
                                        </div>
                                        <p className="text-sm text-gray-400 font-bold">All caught up!</p>
                                        <p className="text-xs text-gray-600">No pending transactions requiring approval.</p>
                                    </div>
                                ) : (
                                    pendingTransactions.map((t) => (
                                        <div key={t._id} className="p-6 bg-white/5 rounded-xl border border-white/10 flex flex-col lg:flex-row items-center justify-between gap-6 hover:bg-white/10 transition-colors">
                                            <div className="flex items-start gap-4 flex-1">
                                                <div className="p-3 bg-yellow-500/10 text-yellow-500 rounded-xl">
                                                    <FaExclamationTriangle size={20} />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-sm font-bold text-white">Transaction Approval</span>
                                                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-500 font-black uppercase tracking-widest">Pending Approval</span>
                                                    </div>
                                                    <p className="text-2xl font-black text-white mb-2">${t.amount.toLocaleString()}</p>
                                                    <div className="flex gap-8 text-xs text-gray-400">
                                                        <div>
                                                            <p className="font-bold uppercase tracking-wider text-[9px] text-gray-600 mb-0.5">FROM</p>
                                                            <p className="text-white">{t.sender?.fullName}</p>
                                                            <p className="font-mono text-[10px]">{t.senderAccountNumber}</p>
                                                        </div>
                                                        <div className="flex items-center text-gray-600"><FaArrowRight /></div>
                                                        <div>
                                                            <p className="font-bold uppercase tracking-wider text-[9px] text-gray-600 mb-0.5">TO</p>
                                                            <p className="text-white">{t.recipient?.fullName}</p>
                                                            <p className="font-mono text-[10px]">{t.recipientAccountNumber}</p>
                                                        </div>
                                                    </div>
                                                    <p className="text-[10px] text-gray-500 mt-3 font-mono">ID: {t.transactionId} • {formatDate(t.createdAt)}</p>
                                                </div>
                                            </div>

                                            <div className="flex gap-3 w-full lg:w-auto">
                                                <button
                                                    onClick={() => handleReviewTransaction(t._id, 'REJECT', prompt('Reason for rejection:'))}
                                                    className="flex-1 lg:flex-none px-6 py-3 rounded-xl bg-red-500/10 text-red-500 font-bold hover:bg-red-500/20 transition-all text-xs uppercase tracking-widest border border-red-500/20"
                                                >
                                                    Reject
                                                </button>
                                                <button
                                                    onClick={() => handleReviewTransaction(t._id, 'APPROVE')}
                                                    className="flex-1 lg:flex-none px-6 py-3 rounded-xl bg-green-500 text-white font-bold hover:bg-green-400 transition-all text-xs uppercase tracking-widest shadow-lg shadow-green-500/20"
                                                >
                                                    Approve Transfer
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'users' && (
                        <div className="stat-card group">
                            <div className="flex flex-col sm:flex-row gap-6 justify-between items-center mb-8">
                                <div>
                                    <h3 className="text-2xl font-black text-white uppercase tracking-tighter">System Governance</h3>
                                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Managing all registered accounts and access protocols</p>
                                </div>
                                <div className="relative w-full sm:w-64">
                                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 size-3" />
                                    <input
                                        type="text"
                                        placeholder="Search by name, email, account..."
                                        className="input-field pl-10 h-10 text-xs"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-white/5 text-[10px] text-gray-500 uppercase tracking-wider">
                                            <th className="pb-4 px-2">User</th>
                                            <th className="pb-4 px-2">Account Details</th>
                                            <th className="pb-4 px-2">Role</th>
                                            <th className="pb-4 px-2 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {users.map((u) => (
                                            <tr key={u._id} className="group hover:bg-white/5 transition-colors">
                                                <td className="py-4 px-2">
                                                    <p className="text-sm font-medium text-white">{u.fullName}</p>
                                                    <p className="text-xs text-gray-500">{u.email}</p>
                                                </td>
                                                <td className="py-4 px-2">
                                                    <p className="text-xs text-gray-300 font-mono">{u.accountNumber}</p>
                                                    <p className="text-xs text-green-400 font-bold">${u.balance.toLocaleString()}</p>
                                                </td>
                                                <td className="py-4 px-2">
                                                    <select
                                                        value={u.role}
                                                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                                                        disabled={u._id === user._id}
                                                        className="bg-[#1a2234] border border-white/10 rounded text-[10px] text-gray-300 px-2 py-1 outline-none focus:border-primary-500 transition-colors"
                                                    >
                                                        <option value="customer">Customer</option>
                                                        <option value="manager">Manager</option>
                                                        <option value="admin">Admin</option>
                                                    </select>
                                                </td>
                                                <td className="py-4 px-2 text-right">
                                                    <div className="flex justify-end gap-3">
                                                        <button
                                                            onClick={() => openLimitModal(u)}
                                                            className="px-3 py-1.5 rounded-xl bg-primary-500/5 text-primary-400 border border-primary-500/10 hover:bg-primary-500/10 hover:border-primary-500/30 transition-all text-[10px] font-black uppercase tracking-widest"
                                                            title="Set Transaction Limits"
                                                        >
                                                            Limits
                                                        </button>
                                                        <button
                                                            onClick={() => { setSelectedUser(u); setShowSessionModal(true); }}
                                                            className="px-3 py-1.5 rounded-xl bg-secondary-500/5 text-secondary-400 border border-secondary-500/10 hover:bg-secondary-500/10 hover:border-secondary-500/30 transition-all text-[10px] font-black uppercase tracking-widest"
                                                            title="View Sessions"
                                                        >
                                                            Forensics
                                                        </button>
                                                        <button
                                                            onClick={() => handleToggleStatus(u._id)}
                                                            className={`w-8 h-8 rounded-xl transition-all flex items-center justify-center ${u.isLocked ?
                                                                'bg-green-500/10 text-green-400 hover:bg-green-500/20' :
                                                                'bg-red-500/5 text-red-400/50 hover:text-red-400 hover:bg-red-500/10'
                                                                }`}
                                                            title={u.isLocked ? 'Unlock User' : 'Lock User'}
                                                        >
                                                            <FaUserLock size={12} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'transactions' && (
                        <div className="stat-card group">
                            <div className="flex flex-col lg:flex-row gap-6 justify-between items-center mb-8">
                                <div>
                                    <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Global Ledger</h3>
                                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Real-time monitoring of all fiscal movements across the network</p>
                                </div>
                                <div className="flex flex-wrap gap-4 w-full lg:w-auto">
                                    <div className="relative flex-1 lg:w-64">
                                        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 size-3" />
                                        <input
                                            type="text"
                                            placeholder="Txn ID, account number..."
                                            className="input-field pl-10 h-10 text-xs"
                                            value={txnSearch}
                                            onChange={(e) => setTxnSearch(e.target.value)}
                                        />
                                    </div>
                                    <select
                                        value={txnType}
                                        onChange={(e) => setTxnType(e.target.value)}
                                        className="bg-[#1a2234] border border-white/10 rounded-lg text-xs text-gray-300 px-4 py-2 outline-none focus:border-primary-500"
                                    >
                                        <option value="">All Types</option>
                                        <option value="TRANSFER">Transfer</option>
                                        <option value="DEPOSIT">Deposit</option>
                                        <option value="WITHDRAWAL">Withdrawal</option>
                                    </select>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-white/5 text-[10px] text-gray-500 uppercase tracking-wider">
                                            <th className="pb-4 px-2">Date/ID</th>
                                            <th className="pb-4 px-2">Type</th>
                                            <th className="pb-4 px-2">Parties</th>
                                            <th className="pb-4 px-2">Amount</th>
                                            <th className="pb-4 px-2">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {transactions
                                            .filter(t => (
                                                (!txnSearch || t.transactionId.toLowerCase().includes(txnSearch.toLowerCase()) ||
                                                    t.senderAccountNumber.includes(txnSearch) || t.recipientAccountNumber.includes(txnSearch)) &&
                                                (!txnType || t.type === txnType)
                                            ))
                                            .map((t) => (
                                                <tr key={t._id} className="hover:bg-white/5 transition-colors">
                                                    <td className="py-4 px-2">
                                                        <p className="text-[10px] text-gray-500">{formatDate(t.createdAt)}</p>
                                                        <p className="text-[10px] font-mono text-gray-400">{t.transactionId}</p>
                                                    </td>
                                                    <td className="py-4 px-2">
                                                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${t.type === 'DEPOSIT' ? 'bg-green-500/10 text-green-400' :
                                                            t.type === 'WITHDRAWAL' ? 'bg-red-500/10 text-red-400' :
                                                                'bg-blue-500/10 text-blue-400'
                                                            }`}>
                                                            {t.type}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 px-3">
                                                        <p className="text-xs text-white capitalize">{t.sender?.fullName || 'External'} → {t.recipient?.fullName || 'External'}</p>
                                                        <p className="text-[10px] text-gray-500 font-mono">{t.senderAccountNumber} → {t.recipientAccountNumber}</p>
                                                    </td>
                                                    <td className="py-4 px-2 font-bold text-sm text-white">
                                                        ${t.amount.toLocaleString()}
                                                    </td>
                                                    <td className="py-4 px-2">
                                                        <span className={`text-[9px] font-bold uppercase ${t.status === 'COMPLETED' ? 'text-green-500' : 'text-yellow-500'}`}>
                                                            {t.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <div className="glass-card p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-white flex items-center gap-3">
                                    <div className="p-2 bg-red-500/10 text-red-500 rounded-lg">
                                        <FaShieldAlt size={18} />
                                    </div>
                                    Advanced Security Controls
                                </h3>
                                <button
                                    onClick={() => setShowIPModal(true)}
                                    className="btn-premium !bg-red-600 !px-4 !py-2 text-xs flex items-center gap-2"
                                >
                                    <FaShieldAlt size={12} />
                                    Block New IP
                                </button>
                            </div>

                            <div className="grid lg:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest border-l-2 border-red-500 pl-3">IP Blacklist</h4>
                                    <div className="space-y-3">
                                        {ipBlocks.length === 0 ? (
                                            <p className="text-sm text-gray-600 py-8 text-center bg-white/5 rounded-2xl border border-dashed border-white/10">No IP addresses currently blocked.</p>
                                        ) : (
                                            ipBlocks.map((block) => (
                                                <div key={block._id} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between group hover:border-red-500/30 transition-all duration-300">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <p className="text-sm font-bold text-white font-mono">{block.ip}</p>
                                                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 font-bold uppercase">Blocked</span>
                                                        </div>
                                                        <p className="text-xs text-gray-400 mt-1">{block.reason}</p>
                                                        <p className="text-[10px] text-gray-600 mt-2">By: {block.blockedBy?.fullName || 'System'} • {formatDate(block.createdAt)}</p>
                                                    </div>
                                                    <button
                                                        onClick={() => handleUnblockIP(block._id)}
                                                        className="w-10 h-10 rounded-xl bg-white/5 text-gray-600 hover:text-green-400 hover:bg-green-500/10 transition-all flex items-center justify-center"
                                                        title="Unblock IP"
                                                    >
                                                        <FaShieldAlt size={16} />
                                                    </button>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>

                                <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                                    <h4 className="text-sm font-black text-white uppercase tracking-widest mb-6 border-l-2 border-primary-500 pl-3">Active Security Protocols</h4>
                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm text-gray-200 font-bold">Brute-Force Protection</p>
                                                <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mt-1">Status: Active • 5 attempts / hr</p>
                                            </div>
                                            <div className="w-10 h-5 bg-primary-500/20 rounded-full relative border border-primary-500/30">
                                                <div className="absolute right-1 top-1 w-3 h-3 bg-primary-400 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm text-gray-200 font-bold">Transaction Velocity Control</p>
                                                <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mt-1">Status: Active • 5 txn / min</p>
                                            </div>
                                            <div className="w-10 h-5 bg-primary-500/20 rounded-full relative border border-primary-500/30">
                                                <div className="absolute right-1 top-1 w-3 h-3 bg-primary-400 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm text-gray-200 font-bold">API Global Throttling</p>
                                                <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mt-1">Status: Active • 100 req / 15 min</p>
                                            </div>
                                            <div className="w-10 h-5 bg-primary-500/20 rounded-full relative border border-primary-500/30">
                                                <div className="absolute right-1 top-1 w-3 h-3 bg-primary-400 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-8 p-4 bg-primary-500/5 rounded-xl border border-primary-500/10">
                                        <p className="text-[10px] text-primary-400 leading-relaxed font-bold uppercase tracking-widest">
                                            System Intelligence: All rate limiters are synchronized across distributed nodes for unified enforcement.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Block IP Modal */}
                            {showIPModal && (
                                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-xl animate-fade-in">
                                    <div className="glass-card w-full max-w-md p-8 border border-white/10 shadow-2xl relative overflow-hidden group">
                                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-600 via-red-500 to-red-600 opacity-50"></div>
                                        <h3 className="text-2xl font-black text-white mb-2 uppercase tracking-tighter">Security Block</h3>
                                        <p className="text-sm text-gray-400 mb-8 leading-relaxed">
                                            Blacklisting an IP address will immediately terminate all active sessions and block future traffic from this source.
                                        </p>

                                        <form onSubmit={handleBlockIP} className="space-y-6">
                                            <div className="space-y-2">
                                                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[2px]">Target IP Address</label>
                                                <input
                                                    type="text"
                                                    required
                                                    className="input-field"
                                                    placeholder="e.g. 192.168.1.1"
                                                    value={newIP.ip}
                                                    onChange={(e) => setNewIP({ ...newIP, ip: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[2px]">Enforcement Reason</label>
                                                <textarea
                                                    required
                                                    rows="3"
                                                    className="input-field py-4 resize-none"
                                                    placeholder="e.g., Brute-force detection, anomalous patterns..."
                                                    value={newIP.reason}
                                                    onChange={(e) => setNewIP({ ...newIP, reason: e.target.value })}
                                                ></textarea>
                                            </div>
                                            <div className="flex gap-4 pt-4">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowIPModal(false)}
                                                    className="flex-1 px-4 py-4 rounded-xl text-gray-400 font-bold hover:bg-white/5 transition-all text-xs uppercase tracking-widest"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="submit"
                                                    className="btn-premium flex-1 !bg-red-600 !py-4 text-xs uppercase tracking-widest shadow-lg shadow-red-600/30"
                                                >
                                                    Authorize Block
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            )}

                            {/* Limit Management Modal */}
                            {showLimitModal && selectedUser && (
                                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
                                    <div className="glass-card w-full max-w-md p-8 border border-primary-500/20 shadow-2xl shadow-primary-500/10">
                                        <div className="flex justify-between items-center mb-6">
                                            <div>
                                                <h3 className="text-xl font-bold text-white">Manage Limits</h3>
                                                <p className="text-xs text-gray-500">{selectedUser.fullName} (acc: {selectedUser.accountNumber})</p>
                                            </div>
                                            <button onClick={() => setShowLimitModal(false)} className="text-gray-500 hover:text-white transition-colors">✕</button>
                                        </div>

                                        <form onSubmit={handleUpdateLimits} className="space-y-6">
                                            <div className="space-y-4">
                                                <div className="space-y-2">
                                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[2px]">Daily Transfer Cap ($)</label>
                                                    <input
                                                        type="number"
                                                        required
                                                        className="input-field"
                                                        value={tempLimits.dailyTransfer}
                                                        onChange={(e) => setTempLimits({ ...tempLimits, dailyTransfer: parseFloat(e.target.value) })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[2px]">Daily Withdrawal Cap ($)</label>
                                                    <input
                                                        type="number"
                                                        required
                                                        className="input-field"
                                                        value={tempLimits.dailyWithdrawal}
                                                        onChange={(e) => setTempLimits({ ...tempLimits, dailyWithdrawal: parseFloat(e.target.value) })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[2px]">Monthly Expenditure Cap ($)</label>
                                                    <input
                                                        type="number"
                                                        required
                                                        className="input-field"
                                                        value={tempLimits.monthlyTotal}
                                                        onChange={(e) => setTempLimits({ ...tempLimits, monthlyTotal: parseFloat(e.target.value) })}
                                                    />
                                                </div>
                                            </div>

                                            <div className="pt-4 flex gap-4">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowLimitModal(false)}
                                                    className="flex-1 px-4 py-3 rounded-xl border border-white/5 text-gray-400 font-bold hover:bg-white/5 transition-all text-sm"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="submit"
                                                    className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white font-bold shadow-lg shadow-primary-500/20 hover:scale-105 active:scale-95 transition-all text-sm"
                                                >
                                                    Update Limits
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            )}

                            {/* Session Visibility Modal */}
                            {showSessionModal && selectedUser && (
                                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-xl animate-fade-in">
                                    <div className="glass-card w-full max-w-2xl p-8 border border-white/10 shadow-2xl relative overflow-hidden">
                                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-secondary-600 to-secondary-400"></div>
                                        <div className="flex justify-between items-center mb-8">
                                            <div>
                                                <h3 className="text-xl font-black text-white uppercase tracking-tighter">Session Inspection</h3>
                                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1">{selectedUser.fullName} • Active Forensic Data</p>
                                            </div>
                                            <button onClick={() => setShowSessionModal(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/5 text-gray-500 transition-colors">✕</button>
                                        </div>

                                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                                            {selectedUser.refreshTokens?.length === 0 ? (
                                                <p className="text-sm text-gray-500 text-center py-8">No active sessions found.</p>
                                            ) : (
                                                selectedUser.refreshTokens?.map((session, idx) => (
                                                    <div key={session._id || idx} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between group hover:border-secondary-500/30 transition-all duration-300">
                                                        <div className="flex items-center gap-4">
                                                            <div className="p-3 bg-secondary-500/10 text-secondary-500 rounded-xl">
                                                                <FaShieldAlt size={16} />
                                                            </div>
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <p className="text-sm text-white font-bold font-mono">{session.ipAddress}</p>
                                                                    <span className="text-[9px] bg-green-500/10 text-green-400 px-1.5 py-0.5 rounded-full font-black uppercase tracking-widest">Active</span>
                                                                </div>
                                                                <p className="text-[10px] text-gray-500 max-w-[300px] truncate mt-1">{session.device}</p>
                                                                <p className="text-[9px] text-gray-600 mt-2 font-bold uppercase tracking-widest">ID: {session._id?.slice(-12) || 'Preview'}</p>
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{formatDate(session.createdAt)}</p>
                                                            <p className="text-[10px] text-gray-700 mt-1">Read-Only Oversight</p>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>

                                        <div className="mt-8 flex justify-end">
                                            <button
                                                onClick={() => setShowSessionModal(false)}
                                                className="px-6 py-2 rounded-xl bg-white/5 text-gray-400 font-bold hover:bg-white/10 transition-all text-sm"
                                            >
                                                Close
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'logs' && (
                        <div className="stat-card group">
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Forensic Audit Trail</h3>
                                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Immutable security ledger of all administrative and suspicious events</p>
                                </div>
                            </div>
                            <div className="space-y-3">
                                {logs.map((log) => (
                                    <div key={log._id} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-wrap gap-4 items-center justify-between group hover:border-white/10 transition-all duration-300">
                                        <div className="flex items-center gap-4">
                                            <div className={`p-3 rounded-xl ${getActionColor(log.action, true)} shadow-lg shadow-black/20`}>
                                                <FaShieldAlt size={16} />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm text-white font-black uppercase tracking-tight">{log.action.replace(/_/g, ' ')}</span>
                                                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${log.status === 'SUCCESS' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                                                        {log.status}
                                                    </span>
                                                </div>
                                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1">{log.user?.fullName || 'System Enforcement'} • <span className="font-mono">{log.ipAddress}</span></p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{formatDate(log.createdAt)}</p>
                                            <p className="text-[9px] text-gray-700 font-mono mt-1 opacity-0 group-hover:opacity-100 transition-opacity truncate max-w-[200px]">{log.userAgent}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

function StatCard({ icon, label, value, color, pulse }) {
    const iconColors = {
        primary: 'text-primary-400',
        secondary: 'text-secondary-400',
        green: 'text-green-400',
        red: 'text-red-400'
    };

    return (
        <div className={`stat-card group border-white/5 ${pulse ? 'animate-pulse-glow' : ''}`}>
            <div className="relative z-10">
                <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">{label}</div>
                <div className="text-2xl font-black text-white">{value}</div>
            </div>
            <div className={`stat-card-icon ${iconColors[color]}`}>
                {icon}
            </div>
        </div>
    );
}

function TabButton({ active, onClick, label }) {
    return (
        <button
            onClick={onClick}
            className={`px-6 py-2 rounded-xl text-xs font-black transition-all duration-300 tracking-wider uppercase
                ${active
                    ? 'bg-white/10 text-white shadow-[0_4px_12px_rgba(0,0,0,0.5)] border border-white/10'
                    : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                }`}
        >
            {label}
        </button>
    );
}

const getActionColor = (action, isBg = false) => {
    if (['FAILED_LOGIN_ATTEMPT', 'ACCOUNT_LOCKED', 'SUSPICIOUS_ACTIVITY', 'TRANSACTION_FAILED'].includes(action)) {
        return isBg ? 'bg-red-500/10 text-red-400' : 'bg-red-500';
    }
    if (['MFA_ENABLED', 'ROLE_CHANGED', 'PASSWORD_CHANGE'].includes(action)) {
        return isBg ? 'bg-yellow-500/10 text-yellow-400' : 'bg-yellow-500';
    }
    return isBg ? 'bg-green-500/10 text-green-400' : 'bg-green-500';
};

export default AdminDashboard;
