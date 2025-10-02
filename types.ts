export enum Sender {
    USER = 'user',
    AI = 'ai',
}

export interface Message {
    id: number;
    text: string;
    sender: Sender;
}

export interface PortfolioData {
    fullName: string;
    role: string;
    title: string;
    description: string;
}

export type SessionState = 'idle' | 'connecting' | 'listening' | 'speaking' | 'error';

export type Panel = 'settings' | 'profile';

export type Modal = 'endSession';