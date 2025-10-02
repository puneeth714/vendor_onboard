
import React from 'react';

interface OnboardingModalProps {
    show: boolean;
    onDismiss: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ show, onDismiss }) => {
    if (!show) return null;

    return (
        <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center transition-opacity">
            <div className="bg-white rounded-2xl p-8 w-[90%] max-w-[350px] text-center shadow-lg transition-all transform scale-100">
                <h3 className="text-xl font-medium mb-4 text-[#4A4A4A]">Welcome to SanskaraAI</h3>
                <p className="mb-8 text-[#6c757d]">Your personal guide for reflection and connection. Tap the large button to speak, or swipe up to chat.</p>
                <div className="flex flex-col gap-2">
                    <button
                        className="py-3 px-4 rounded-full border-none cursor-pointer font-medium text-base transition-colors bg-[#8B0000] text-white hover:bg-[#a50000]"
                        onClick={onDismiss}
                    >
                        Begin Journey
                    </button>
                </div>
            </div>
        </div>
    );
};
