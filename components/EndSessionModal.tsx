import React from 'react';

interface EndSessionModalProps {
    show: boolean;
    onConfirmEnd: () => void;
    onCancel: () => void;
}

const ModalButton: React.FC<{ onClick: () => void; className: string; children: React.ReactNode; }> = ({ onClick, className, children }) => (
    <button
        onClick={onClick}
        className={`py-3 px-4 rounded-full border-none cursor-pointer font-medium text-base transition-colors ${className}`}
    >
        {children}
    </button>
);

export const EndSessionModal: React.FC<EndSessionModalProps> = ({ show, onConfirmEnd, onCancel }) => {
    if (!show) return null;

    return (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl p-8 w-[90%] max-w-[350px] text-center shadow-lg z-40 transition-all transform scale-100">
            <h3 className="text-xl font-medium mb-4 text-[#4A4A4A]">End this Session?</h3>
            <p className="mb-8 text-[#6c757d]">Your current progress will be lost. Are you sure you want to end the session?</p>
            <div className="flex flex-col gap-2">
                <ModalButton 
                    onClick={onConfirmEnd} 
                    className="bg-[#8B0000] text-white hover:bg-[#a50000]"
                >
                    End Session
                </ModalButton>
                <ModalButton onClick={onCancel} className="bg-transparent text-[#6c757d] hover:bg-gray-100">Cancel</ModalButton>
            </div>
        </div>
    );
};