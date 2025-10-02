
import React from 'react';
import { Icons } from './Icons';

interface HeaderProps {
    onSettingsClick: () => void;
    onProfileClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSettingsClick, onProfileClick }) => {
    return (
        <header className="absolute top-0 left-0 w-full flex justify-between items-center p-6 z-10">
            <button title="Settings" className="bg-none border-none cursor-pointer text-[#6c757d] hover:text-[#8B0000] transition-colors" onClick={onSettingsClick}>
                <Icons.Settings />
            </button>
            <button title="Profile" className="bg-none border-none cursor-pointer text-[#6c757d] hover:text-[#8B0000] transition-colors" onClick={onProfileClick}>
                <Icons.Profile />
            </button>
        </header>
    );
};
