
import React, { useRef, useEffect } from 'react';
import { SessionState } from '../types';

interface MainViewProps {
    sessionState: SessionState;
    isVideo: boolean;
    localStream: MediaStream | null;
    aiStatus: string;
}

const Visualizer: React.FC<{ sessionState: SessionState }> = ({ sessionState }) => {
    const isSpeaking = sessionState === 'speaking';
    const isListening = sessionState === 'listening';

    return (
        <div className={`relative w-[180px] h-[180px] mb-4 transition-all duration-500 group ${isSpeaking ? 'speaking' : ''} ${isListening ? 'listening' : ''}`}>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 w-[200px] h-[200px] border-2 border-[#ffd7004d] gentle-pulse-2 speaking-ring-2"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 w-[160px] h-[160px] border-2 border-[#ffd7004d] gentle-pulse-1 speaking-ring-1"></div>
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 w-[120px] h-[120px] bg-[radial-gradient(circle,var(--gold-highlight),#ffd7004d)] shadow-[0_0_20px_var(--gold-highlight),0_0_40px_#ffd70080] gentle-pulse speaking-pulse group-[.listening]:-translate-x-1/2 group-[.listening]:-translate-y-1/2 group-[.listening]:scale-110 group-[.listening]:shadow-[0_0_30px_var(--primary-accent)]`}></div>
        </div>
    );
};

export const MainView: React.FC<MainViewProps> = ({ sessionState, isVideo, localStream, aiStatus }) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (videoRef.current && localStream) {
            videoRef.current.srcObject = localStream;
        }
    }, [localStream]);

    return (
        <main className={`flex-grow flex flex-col justify-center items-center text-center p-8 pb-[180px] transition-all duration-500 relative ${isVideo ? 'video-active' : ''}`}>
            <div className={`absolute inset-0 flex flex-col justify-center items-center gap-4 p-4 pt-24 transition-opacity duration-500 ${isVideo ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="w-full flex-1 bg-gray-200 rounded-2xl flex justify-center items-center text-[#6c757d] text-sm overflow-hidden">
                    <span>Partner's Video</span>
                </div>
                <div className="w-[120px] h-[150px] md:w-[150px] md:h-[120px] absolute bottom-[180px] md:bottom-[200px] right-4 md:right-8 border-2 border-white shadow-lg bg-gray-200 rounded-2xl overflow-hidden">
                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover"></video>
                </div>
            </div>

            <div className={`transition-all duration-500 ${isVideo ? 'transform scale-[0.4] -translate-x-[120%] -translate-y-[350%] md:-translate-x-[100%] md:-translate-y-[450%]' : ''}`}>
                <Visualizer sessionState={sessionState} />
            </div>

            <div className={`transition-opacity duration-500 ${isVideo ? 'opacity-0 pointer-events-none' : ''}`}>
                <h1 className="text-3xl font-medium text-[#4A4A4A] mb-2">Sanskara</h1>
                <p className="text-base text-[#6c757d] min-h-6 transition-opacity duration-300">{aiStatus}</p>
            </div>
        </main>
    );
};
