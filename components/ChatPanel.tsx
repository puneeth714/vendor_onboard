
import React, { useState, useRef, useEffect } from 'react';
import { Message, Sender } from '../types';
import { Icons } from './Icons';

interface ChatPanelProps {
    isOpen: boolean;
    isCollapsed: boolean;
    onClose: () => void;
    messages: Message[];
    onSendMessage: (text: string) => void;
}

const MessageBubble: React.FC<{ message: Message }> = ({ message }) => {
    const isUser = message.sender === Sender.USER;
    return (
        <div className={`max-w-[80%] py-3 px-4 rounded-2xl mb-4 leading-normal animate-fadeIn ${isUser ? 'bg-[#e9e1d2] text-[#4A4A4A] ml-auto rounded-br-md' : 'bg-[#000080] text-white mr-auto rounded-bl-md'}`}>
            {message.text}
        </div>
    );
};

export const ChatPanel: React.FC<ChatPanelProps> = ({ isOpen, isCollapsed, onClose, messages, onSendMessage }) => {
    const [inputValue, setInputValue] = useState('');
    const chatHistoryRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (chatHistoryRef.current) {
            chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (inputValue.trim()) {
            onSendMessage(inputValue.trim());
            setInputValue('');
        }
    };
    
    const copyTranscript = () => {
        const transcript = messages.map(m => `${m.sender.toUpperCase()}: ${m.text}`).join('\n');
        navigator.clipboard.writeText(transcript).then(() => {
            alert('Transcript copied!');
        }).catch(err => {
            console.error('Failed to copy transcript: ', err);
        });
    }

    return (
        <div className={`absolute bottom-0 left-0 w-full h-[80%] bg-white border-t border-[#eee] rounded-t-3xl shadow-[0_-10px_30px_rgba(0,0,0,0.1)] z-20 flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
            md:relative md:h-full md:transform-none md:shadow-none md:rounded-none md:border-t-0 md:transition-all md:duration-400
            ${isOpen ? 'translate-y-0' : 'translate-y-full'}
            ${isCollapsed ? 'md:flex-0 md:p-0 md:opacity-0 md:overflow-hidden' : 'md:flex-[2] md:opacity-100'}`}
        >
            <div className="flex justify-center items-center relative p-4 border-b border-[#eee] flex-shrink-0 md:justify-between">
                <button title="Copy Transcript" className="absolute left-4 md:static text-[#6c757d]" onClick={copyTranscript}>
                    <Icons.Copy />
                </button>
                <span className="font-medium hidden md:block absolute left-1/2 -translate-x-1/2">Conversation History</span>
                <button className="absolute right-4 text-2xl font-light text-[#6c757d] md:hidden" onClick={onClose}>&times;</button>
            </div>

            <div ref={chatHistoryRef} className="flex-grow p-4 overflow-y-auto">
                {messages.map((msg) => (
                    <MessageBubble key={msg.id} message={msg} />
                ))}
            </div>

            <form onSubmit={handleSubmit} className="flex p-4 border-t border-[#eee] bg-white flex-shrink-0 items-center gap-2">
                <button type="button" title="Attach File" className="w-11 h-11 flex-shrink-0 flex items-center justify-center text-[#6c757d] hover:text-[#000080]">
                    <Icons.Attach />
                </button>
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Or type your message..."
                    autoComplete="off"
                    className="flex-grow border border-gray-300 rounded-full py-2 px-4 text-base bg-gray-50 focus:outline-none focus:border-[#000080] focus:ring-2 focus:ring-[#000080]/20"
                />
                <button type="submit" title="Send Message" className="w-11 h-11 flex-shrink-0 flex items-center justify-center bg-[#000080] text-white rounded-full hover:bg-[#0000a0]">
                    <Icons.Send />
                </button>
            </form>
        </div>
    );
};
