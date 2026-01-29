import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import TransferFunds from './pages/TransferFunds';
import TransactionHistory from './pages/TransactionHistory';
import MFASetup from './pages/MFASetup';
import AdminDashboard from './pages/AdminDashboard';
import Deposit from './pages/Deposit';
import Withdraw from './pages/Withdraw';
import Profile from './pages/Profile';
import Landing from './pages/Landing';

function App() {
    return (
        <Router>
            <AuthProvider>
                <div className="min-h-screen">
                    <Routes>
                        {/* Public Routes */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        {/* Protected Routes */}
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/transfer" element={<TransferFunds />} />
                        <Route path="/history" element={<TransactionHistory />} />
                        <Route path="/mfa-setup" element={<MFASetup />} />
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="/deposit" element={<Deposit />} />
                        <Route path="/withdraw" element={<Withdraw />} />
                        <Route path="/profile" element={<Profile />} />

                        {/* Landing Page */}
                        <Route path="/" element={<Landing />} />

                        {/* Catch all */}
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </div>
            </AuthProvider>
        </Router>
    );
}

export default App;
