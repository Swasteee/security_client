import { Link } from 'react-router-dom';
import { FaShieldAlt, FaLock, FaUserShield, FaCreditCard, FaChartLine, FaCheckCircle, FaArrowRight } from 'react-icons/fa';

function Landing() {
    return (
        <div className="min-h-screen flex flex-col">
            {/* Navbar */}
            <nav className="glass-card sticky top-0 z-50 border-b border-white/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
                                S
                            </div>
                            <span className="text-xl font-bold gradient-text">SecureBank</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <Link to="/login" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
                                Sign In
                            </Link>
                            <Link to="/register" className="btn-primary text-sm px-4 py-2">
                                Get Started
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative flex-1 flex items-center pt-20 pb-32 overflow-hidden">
                {/* Background Blobs */}
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/20 rounded-full blur-[128px] pointer-events-none"></div>
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-[128px] pointer-events-none"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 animate-fade-in">
                        <FaCheckCircle className="text-green-400" />
                        <span className="text-sm text-gray-300">Bank-grade security standards</span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight animate-slide-in">
                        Banking Built for <br />
                        <span className="gradient-text">Trust & Security</span>
                    </h1>

                    <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '0.1s' }}>
                        Experience the next generation of secure financial management.
                        Advanced encryption, multi-factor authentication, and real-time monitoring keeping your assets safe.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in" style={{ animationDelay: '0.2s' }}>
                        <Link to="/register" className="btn-premium flex items-center justify-center gap-2 text-lg px-8 py-4">
                            Open Free Account <FaArrowRight />
                        </Link>
                        <Link to="/login" className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white font-bold transition-all flex items-center justify-center">
                            Access Dashboard
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-24 bg-black/20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-white mb-4">Uncompromised Security</h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">
                            We use industry-leading technology to ensure your data and funds never fall into the wrong hands.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: <FaShieldAlt className="text-4xl text-primary-400" />,
                                title: "End-to-End Encryption",
                                desc: "Your personal data is encrypted at rest and in transit using AES-256 standards."
                            },
                            {
                                icon: <FaUserShield className="text-4xl text-green-400" />,
                                title: "Multi-Factor Auth",
                                desc: "Add an extra layer of protection with TOTP-based 2FA for all sensitive actions."
                            },
                            {
                                icon: <FaChartLine className="text-4xl text-purple-400" />,
                                title: "Real-time Monitoring",
                                desc: "Our intelligent systems detect and block suspicious activity before it affects you."
                            },
                            {
                                icon: <FaLock className="text-4xl text-red-400" />,
                                title: "Brute-Force Protection",
                                desc: "Smart locking mechanisms prevent unauthorized access attempts instantly."
                            },
                            {
                                icon: <FaCreditCard className="text-4xl text-yellow-400" />,
                                title: "Secure Transactions",
                                desc: "Every transfer is verified and logged with immutable audit trails."
                            },
                            {
                                icon: <FaCheckCircle className="text-4xl text-blue-400" />,
                                title: "Compliance Ready",
                                desc: "Built following strict security guidelines and privacy regulations."
                            }
                        ].map((feature, index) => (
                            <div key={index} className="glass-card p-8 hover:-translate-y-2 transition-transform duration-300">
                                <div className="mb-6 bg-white/5 w-16 h-16 rounded-2xl flex items-center justify-center">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                                <p className="text-gray-400 leading-relaxed">
                                    {feature.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-white/5 py-12 bg-black/40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="text-center md:text-left">
                        <span className="text-2xl font-bold gradient-text">SecureBank</span>
                        <p className="text-gray-500 text-sm mt-2">© 2026 SecureBank. All rights reserved.</p>
                    </div>
                    <div className="flex gap-8 text-gray-400">
                        <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                        <a href="#" className="hover:text-white transition-colors">Security</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default Landing;
