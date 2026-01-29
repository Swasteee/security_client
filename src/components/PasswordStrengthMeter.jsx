import { useState, useEffect } from 'react';

const PasswordStrengthMeter = ({ password }) => {
    const [strength, setStrength] = useState({ score: 0, level: 'very-weak' });
    const [requirements, setRequirements] = useState({
        length: false,
        uppercase: false,
        lowercase: false,
        number: false,
        special: false
    });

    useEffect(() => {
        if (!password) {
            setStrength({ score: 0, level: 'very-weak' });
            setRequirements({
                length: false,
                uppercase: false,
                lowercase: false,
                number: false,
                special: false
            });
            return;
        }

        // Calculate password strength
        let score = 0;

        // Length score (up to 30 points)
        score += Math.min(password.length * 2, 30);

        // Character variety (up to 40 points)
        const hasLowercase = /[a-z]/.test(password);
        const hasUppercase = /[A-Z]/.test(password);
        const hasNumber = /\d/.test(password);
        const hasSpecial = /[^a-zA-Z0-9]/.test(password);

        if (hasLowercase) score += 10;
        if (hasUppercase) score += 10;
        if (hasNumber) score += 10;
        if (hasSpecial) score += 10;

        // Additional complexity (up to 30 points)
        if (password.length >= 16) score += 10;
        if (hasLowercase && hasUppercase && hasNumber && hasSpecial) score += 10;
        if (!/(.)\1{2,}/.test(password)) score += 10; // No repeated characters

        // Determine level
        let level;
        if (score < 30) level = 'very-weak';
        else if (score < 50) level = 'weak';
        else if (score < 70) level = 'medium';
        else if (score < 90) level = 'strong';
        else level = 'very-strong';

        setStrength({ score: Math.min(score, 100), level });

        // Update requirements
        setRequirements({
            length: password.length >= 12,
            uppercase: hasUppercase,
            lowercase: hasLowercase,
            number: hasNumber,
            special: hasSpecial
        });
    }, [password]);

    const getColor = () => {
        if (strength.level === 'very-weak') return 'bg-red-500';
        if (strength.level === 'weak') return 'bg-orange-500';
        if (strength.level === 'medium') return 'bg-yellow-500';
        if (strength.level === 'strong') return 'bg-blue-500';
        return 'bg-green-500';
    };

    const getTextColor = () => {
        if (strength.level === 'very-weak') return 'text-red-400';
        if (strength.level === 'weak') return 'text-orange-400';
        if (strength.level === 'medium') return 'text-yellow-400';
        if (strength.level === 'strong') return 'text-blue-400';
        return 'text-green-400';
    };

    if (!password) return null;

    return (
        <div className="mt-2 space-y-2 animate-fade-in">
            {/* Strength Bar */}
            <div>
                <div className="flex justify-between items-center mb-1">
                    <span className="text-xs text-gray-400">Password Strength</span>
                    <span className={`text-xs font-medium ${getTextColor()}`}>
                        {strength.level.replace('-', ' ').toUpperCase()}
                    </span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                        className={`h-full ${getColor()} transition-all duration-300`}
                        style={{ width: `${strength.score}%` }}
                    />
                </div>
            </div>

            {/* Requirements Checklist */}
            <div className="grid grid-cols-2 gap-2 text-xs">
                <RequirementItem met={requirements.length} text="12+ characters" />
                <RequirementItem met={requirements.uppercase} text="Uppercase letter" />
                <RequirementItem met={requirements.lowercase} text="Lowercase letter" />
                <RequirementItem met={requirements.number} text="Number" />
                <RequirementItem met={requirements.special} text="Special character" />
            </div>
        </div>
    );
};

const RequirementItem = ({ met, text }) => (
    <div className={`flex items-center gap-1 ${met ? 'text-green-400' : 'text-gray-500'}`}>
        <span>{met ? '✓' : '○'}</span>
        <span>{text}</span>
    </div>
);

export default PasswordStrengthMeter;
