
import React from 'react';

interface SidePanelProps {
    id: string;
    title: string;
    isOpen: boolean;
    onClose: () => void;
    position: 'left' | 'right';
    children?: React.ReactNode;
}

export const SidePanel: React.FC<SidePanelProps> = ({ id, title, isOpen, onClose, position, children }) => {
    return (
        <div
            id={id}
            className={`fixed top-0 h-full w-[80%] max-w-[320px] bg-white shadow-lg z-40 p-6 pt-20 transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]
                ${position === 'left' ? 'left-0' : 'right-0'}
                ${isOpen ? 'translate-x-0' : (position === 'left' ? '-translate-x-full' : 'translate-x-full')}`}
        >
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-medium">{title}</h2>
                <button className="text-3xl font-light text-[#6c757d]" onClick={onClose}>&times;</button>
            </div>
            {children || <p className="text-[#6c757d]">Content coming soon.</p>}
        </div>
    );
};
