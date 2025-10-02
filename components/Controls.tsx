
import React from 'react';
import { Icons } from './Icons';

interface ControlsProps {
    isSessionActive: boolean;
    isMuted: boolean;
    isVideo: boolean;
    onTalkClick: () => void;
    onMuteClick: () => void;
    onVideoClick: () => void;
    onEndClick: () => void;
}

const ControlButton: React.FC<{ title: string; onClick: () => void; active?: boolean; children: React.ReactNode }> = ({ title, onClick, active, children }) => (
    <button title={title} onClick={onClick} className={`bg-none border-none cursor-pointer text-[#6c757d] transition-all duration-300 w-12 h-12 rounded-full flex justify-center items-center hover:text-[#8B0000] hover:bg-[#f0eada] ${active ? 'text-[#8B0000] bg-[#f0eada]' : ''}`}>
        {children}
    </button>
);

export const Controls: React.FC<ControlsProps> = ({ isSessionActive, isMuted, isVideo, onTalkClick, onMuteClick, onVideoClick, onEndClick }) => {
    return (
        <div className="absolute bottom-0 left-0 w-full p-6 px-8 bg-gradient-to-t from-white to-transparent z-[5]">
            <div className="flex justify-around items-center">
                <ControlButton title="Toggle Video" onClick={onVideoClick} active={isVideo}>
                    {isVideo ? <Icons.VideoOff /> : <Icons.VideoOn />}
                </ControlButton>
                <ControlButton title="Mute/Unmute" onClick={onMuteClick} active={isMuted}>
                    {isMuted ? <Icons.MicOff /> : <Icons.MicOn />}
                </ControlButton>

                <button
                    title={isSessionActive ? "End Conversation" : "Tap to Talk"}
                    onClick={onTalkClick}
                    className={`w-20 h-20 text-white rounded-full shadow-[0_4px_15px_rgba(139,0,0,0.4)] transition-all duration-300 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] flex justify-center items-center ${isSessionActive ? 'scale-90 bg-[#000080] shadow-[0_2px_8px_rgba(0,0,128,0.5)]' : 'bg-[#8B0000] hover:scale-105 hover:bg-[#a50000]'}`}
                >
                    <Icons.MicOn className="w-8 h-8" />
                </button>
                
                <ControlButton title="End Session" onClick={onEndClick}>
                    <Icons.EndCall />
                </ControlButton>
            </div>
        </div>
    );
};
