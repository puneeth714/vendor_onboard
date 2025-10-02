import React from 'react';
import { PortfolioData } from '../types';

interface SummaryPageProps {
    data: PortfolioData;
    onRestart: () => void;
}

const SummaryItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className="border-b border-gray-200 py-4">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <p className="text-lg text-gray-800 mt-1">{value || '-'}</p>
    </div>
);

export const SummaryPage: React.FC<SummaryPageProps> = ({ data, onRestart }) => {
    return (
        <div className="flex flex-col h-screen max-w-[450px] md:max-w-[600px] md:h-[90vh] md:max-h-[800px] mx-auto bg-white shadow-lg md:rounded-2xl overflow-hidden p-6 md:p-10 animate-fadeIn">
            <div className="flex-grow overflow-y-auto">
                <h1 className="text-3xl font-bold text-center text-[#4A4A4A] mb-2">Your Portfolio Summary</h1>
                <p className="text-center text-gray-500 mb-8">Here is the information you provided.</p>

                <div className="bg-white rounded-lg p-6 space-y-4">
                    <SummaryItem label="Full Name" value={data.fullName} />
                    <SummaryItem label="Primary Role / Specialization" value={data.role} />
                    <SummaryItem label="Portfolio Title" value={data.title} />
                    <div className="py-4">
                        <p className="text-sm font-medium text-gray-500">Description / Experience</p>
                        <p className="text-lg text-gray-800 mt-1 whitespace-pre-wrap">{data.description || '-'}</p>
                    </div>
                </div>
            </div>

            <div className="mt-8 flex-shrink-0">
                <button
                    onClick={onRestart}
                    className="w-full py-3 px-4 rounded-full border-none cursor-pointer font-medium text-base transition-colors bg-[#8B0000] text-white hover:bg-[#a50000]"
                >
                    Start New Session
                </button>
            </div>
        </div>
    );
};