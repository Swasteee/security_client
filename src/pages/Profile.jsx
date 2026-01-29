import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaArrowLeft, FaUser, FaPhone, FaMapMarkerAlt, FaCamera, FaSave, FaExclamationTriangle, FaCheckCircle, FaCloudUploadAlt } from 'react-icons/fa';
import authService from '../services/authService';
import { useAuth } from '../context/AuthContext';

function Profile() {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        address: ''
    });
    const [profilePhotoFile, setProfilePhotoFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [currentPhoto, setCurrentPhoto] = useState('');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (user) {
            setFormData({
                fullName: user.fullName || '',
                phone: user.phone || '',
                address: user.address || ''
            });
            setCurrentPhoto(user.profilePhoto || '');
        }
    }, [user]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setError('Image size should be less than 5MB');
                return;
            }
            setProfilePhotoFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setError('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const data = new FormData();
            data.append('fullName', formData.fullName);
            data.append('phone', formData.phone);
            data.append('address', formData.address);

            if (profilePhotoFile) {
                data.append('profilePhoto', profilePhotoFile);
            }

            const result = await authService.updateProfile(data);
            if (result.status === 'success') {
                setSuccess('Profile updated successfully');
                // Ideally trigger a context refresh here, but for now user will see updated data on refresh or navigation
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto">
                <Link to="/dashboard" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 group">
                    <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" />
                    <span>Back to Dashboard</span>
                </Link>

                <div className="glass-card p-8 animate-fade-in relative overflow-hidden">
                    {/* Background Pattern */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                    <div className="flex items-center gap-6 mb-8 relative z-10 flex-col sm:flex-row">
                        <div className="relative group">
                            <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg shadow-primary-500/20 overflow-hidden border-4 border-white/10">
                                {previewUrl ? (
                                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                ) : currentPhoto ? (
                                    <img src={currentPhoto} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <FaUser className="text-white text-4xl" />
                                )}
                            </div>
                            <label htmlFor="profilePhoto" className="absolute bottom-0 right-0 bg-secondary-500 hover:bg-secondary-600 text-white p-2 rounded-full cursor-pointer shadow-lg transition-colors">
                                <FaCamera className="text-sm" />
                            </label>
                            <input
                                type="file"
                                id="profilePhoto"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                        </div>
                        <div className="text-center sm:text-left">
                            <h1 className="text-3xl font-bold text-white">Edit Profile</h1>
                            <p className="text-gray-400">Update your personal information and photo</p>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-lg mb-6 flex items-center gap-3 animate-shake">
                            <FaExclamationTriangle className="flex-shrink-0" />
                            <p className="text-sm font-medium">{error}</p>
                        </div>
                    )}

                    {success && (
                        <div className="bg-green-500/10 border border-green-500/50 text-green-500 p-4 rounded-lg mb-6 flex items-center gap-3 animate-fade-in">
                            <FaCheckCircle className="flex-shrink-0" />
                            <p className="text-sm font-medium">{success}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Full Name */}
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">
                                    <FaUser className="inline mr-2" /> Full Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.fullName}
                                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all"
                                    placeholder="John Doe"
                                />
                            </div>

                            {/* Phone Number */}
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">
                                    <FaPhone className="inline mr-2" /> Phone Number
                                </label>
                                <input
                                    type="text"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all"
                                    placeholder="+1 (555) 000-0000"
                                />
                            </div>
                        </div>

                        {/* Address */}
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">
                                <FaMapMarkerAlt className="inline mr-2" /> Address
                            </label>
                            <input
                                type="text"
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all"
                                placeholder="123 Main St, City, Country"
                            />
                        </div>

                        {/* Image Upload Area (Alternative) */}
                        <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center hover:border-primary-500/50 transition-colors cursor-pointer" onClick={() => document.getElementById('profilePhoto').click()}>
                            <FaCloudUploadAlt className="text-4xl text-gray-500 mx-auto mb-2" />
                            <p className="text-gray-400 text-sm">
                                {profilePhotoFile ? profilePhotoFile.name : "Click to upload a new profile photo"}
                            </p>
                            <p className="text-gray-600 text-xs mt-1">
                                Max size 5MB. Supported formats: JPG, PNG, GIF
                            </p>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full btn-primary py-4 text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
                            >
                                <span className="relative z-10 flex items-center justify-center gap-2">
                                    {loading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            <span>Updating...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Save Changes</span>
                                            <FaSave className="group-hover:scale-110 transition-transform" />
                                        </>
                                    )}
                                </span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Profile;
