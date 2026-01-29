import { useState, useEffect } from 'react';
import { FaSyncAlt } from 'react-icons/fa';
import axios from 'axios';

// Create a configured axios instance if you don't use a global one
// Usually this would come from your services/api.js
const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    withCredentials: true
});

const Captcha = ({ onCaptchaChange }) => {
    const [captchaSvg, setCaptchaSvg] = useState('');
    const [captchaHash, setCaptchaHash] = useState('');
    const [answer, setAnswer] = useState('');
    const [loading, setLoading] = useState(false);

    const fetchCaptcha = async () => {
        setLoading(true);
        try {
            const response = await api.get('/auth/captcha');
            if (response.data.status === 'success') {
                setCaptchaSvg(response.data.data.data);
                setCaptchaHash(response.data.data.hash);
                // Clear parent state
                onCaptchaChange('', response.data.data.hash);
                setAnswer('');
            }
        } catch (error) {
            console.error('Failed to load CAPTCHA', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCaptcha();
    }, []);

    const handleChange = (e) => {
        const val = e.target.value;
        setAnswer(val);
        onCaptchaChange(val, captchaHash);
    };

    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-300">
                Security Check
            </label>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <div
                    className="bg-white rounded p-2 min-w-[200px] h-[60px] flex items-center justify-center cursor-pointer relative group"
                    onClick={fetchCaptcha}
                    title="Click to refresh"
                >
                    <div dangerouslySetInnerHTML={{ __html: captchaSvg }} />
                    {/* Hover overlay hint */}
                    <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <FaSyncAlt className="text-gray-800" />
                    </div>
                </div>

                <button
                    type="button"
                    onClick={fetchCaptcha}
                    disabled={loading}
                    className="p-2 text-gray-400 hover:text-white transition-colors"
                >
                    <FaSyncAlt className={loading ? "animate-spin" : ""} />
                </button>

                <input
                    type="text"
                    required
                    value={answer}
                    onChange={handleChange}
                    placeholder="Enter code"
                    className="input-field max-w-[150px] text-center tracking-widest uppercase font-mono"
                    autoComplete="off"
                />
            </div>
            <p className="text-xs text-gray-500">Case-insensitive. Click image to refresh.</p>
        </div>
    );
};

export default Captcha;
