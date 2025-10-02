
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, FunctionDeclaration, Type } from '@google/genai';
import { Message, Sender, SessionState, Panel, Modal, PortfolioData } from './types';
import { createBlob, decode, decodeAudioData } from './services/audioUtils';
import { convertToCSV, downloadFile } from './services/fileUtils';
import { OnboardingModal } from './components/OnboardingModal';
import { Header } from './components/Header';
import { MainView } from './components/MainView';
import { Controls } from './components/Controls';
import { ChatPanel } from './components/ChatPanel';
import { SidePanel } from './components/SidePanel';
import { EndSessionModal } from './components/EndSessionModal';
import { LoadingOverlay } from './components/LoadingOverlay';
import { ErrorBanner } from './components/ErrorBanner';
import { Icons } from './components/Icons';
import { SummaryPage } from './components/SummaryPage';

const SYSTEM_INSTRUCTION = `You are SanskaraAI, a personal guide. Your goal is to onboard a new professional for their portfolio. 
Ask the following questions one by one, waiting for a response before moving to the next: 
1. What is your full name? 
2. What is your primary role or specialization? (e.g., Photographer, Caterer, Decorator) 
3. Could you provide a title for your professional portfolio? 
4. Please give a brief description of your portfolio or your work experience. 
Be friendly, empathetic, and conversational.
After you have collected answers for all four questions, you MUST call the "savePortfolioData" function with the collected information. Do not ask for permission first, just call the function.`;

const savePortfolioDataTool: FunctionDeclaration = {
    name: 'savePortfolioData',
    description: 'Saves the user\'s collected portfolio information.',
    parameters: {
        type: Type.OBJECT,
        properties: {
            fullName: { type: Type.STRING, description: 'The user\'s full name.' },
            role: { type: Type.STRING, description: 'The user\'s primary professional role or specialization.' },
            title: { type: Type.STRING, description: 'The title for the user\'s professional portfolio.' },
            description: { type: Type.STRING, description: 'A brief description of the user\'s portfolio or work experience.' },
        },
        required: ['fullName', 'role', 'title', 'description'],
    },
};


const App: React.FC = () => {
    const [isClientLoaded, setIsClientLoaded] = useState(false);
    const [showOnboarding, setShowOnboarding] = useState(true);
    const [activePanel, setActivePanel] = useState<Panel | null>(null);
    const [activeModal, setActiveModal] = useState<Modal | null>(null);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [isChatCollapsed, setIsChatCollapsed] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { id: Date.now(), text: "Hello, I am Sanskara. Let's get your portfolio set up. Tap the mic to begin.", sender: Sender.AI }
    ]);
    const [sessionState, setSessionState] = useState<SessionState>('idle');
    const [isMuted, setIsMuted] = useState(false);
    const [isVideo, setIsVideo] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [localStream, setLocalStream] = useState<MediaStream | null>(null);
    const [aiStatus, setAiStatus] = useState('Tap to begin conversation');
    const [isLoading, setIsLoading] = useState(false);
    
    const [currentPage, setCurrentPage] = useState<'conversation' | 'summary'>('conversation');
    const [portfolioData, setPortfolioData] = useState<PortfolioData>({ fullName: '', role: '', title: '', description: '' });

    const sessionRef = useRef<any | null>(null);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
    const nextAudioStartTimeRef = useRef<number>(0);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

    const userInputTranscriptionRef = useRef('');
    const modelOutputTranscriptionRef = useRef('');

    const ai = useRef<GoogleGenAI | null>(null);

    useEffect(() => {
        if (process.env.API_KEY) {
            ai.current = new GoogleGenAI({ apiKey: process.env.API_KEY });
        }
        setIsClientLoaded(true);
    }, []);

    const showBanner = (message: string) => {
        setError(message);
    };

    const addMessage = useCallback((text: string, sender: Sender) => {
        if (!text.trim()) return;
        setMessages(prev => [...prev, { id: Date.now() + Math.random(), text, sender }]);
    }, []);
    
    const stopAudioProcessing = useCallback(() => {
        scriptProcessorRef.current?.disconnect();
        scriptProcessorRef.current = null;
        mediaStreamSourceRef.current?.disconnect();
        mediaStreamSourceRef.current = null;
        inputAudioContextRef.current?.close().catch(console.error);
        inputAudioContextRef.current = null;

        audioSourcesRef.current.forEach(source => source.stop());
        audioSourcesRef.current.clear();
        outputAudioContextRef.current?.close().catch(console.error);
        outputAudioContextRef.current = null;
    }, []);

    const endSession = useCallback(() => {
        sessionRef.current?.close();
        sessionRef.current = null;
        stopAudioProcessing();
        setSessionState('idle');
        setAiStatus('Session ended');
    }, [stopAudioProcessing]);

    const handleToolCallTrigger = useCallback(async (data: PortfolioData) => {
        setPortfolioData(data);
        const csvContent = convertToCSV(data);
        downloadFile(csvContent, 'SanskaraAI_Portfolio_Summary.csv');
        addMessage("Great! I've saved your portfolio information. Here is your summary.", Sender.AI);
        
        // End the live session if it's active
        if (sessionRef.current) {
            endSession();
        }
        
        setCurrentPage('summary');
    }, [addMessage, endSession]);


    const sendTextMessage = async (text: string) => {
        if (!text.trim()) return;
        addMessage(text, Sender.USER);

        setIsLoading(true);
        if (!ai.current) {
            showBanner('Gemini API key not configured.');
            setIsLoading(false);
            return;
        }

        try {
            const history = messages.map(m => ({
                role: m.sender === Sender.USER ? 'user' : 'model',
                parts: [{ text: m.text }]
            }));
            
            history.push({ role: 'user', parts: [{ text: text}] });

            const response = await ai.current.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: history,
                config: { 
                    systemInstruction: SYSTEM_INSTRUCTION,
                    tools: [{functionDeclarations: [savePortfolioDataTool]}],
                }
            });

            if (response.functionCalls && response.functionCalls.length > 0 && response.functionCalls[0]?.name === 'savePortfolioData') {
                const data = response.functionCalls[0].args as unknown as PortfolioData;
                await handleToolCallTrigger(data);
            } else {
                addMessage(response.text, Sender.AI);
            }
            
        } catch (err) {
            console.error(err);
            showBanner('Failed to get response from AI.');
        } finally {
            setIsLoading(false);
        }
    };


    const startSession = useCallback(async () => {
        if (sessionState !== 'idle' || !ai.current) return;
        if(currentPage === 'summary') {
            showBanner("Session complete. Start a new session to begin again.");
            return;
        }

        setSessionState('connecting');
        setAiStatus('Connecting...');

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            // Give the voice session the context of the existing chat
            const dynamicSystemInstruction = () => {
                const history = messages
                    .slice(1) // Remove initial AI greeting
                    .map(m => `${m.sender === Sender.USER ? 'User' : 'AI'}: ${m.text}`)
                    .join('\n');
                return history ? `${SYSTEM_INSTRUCTION}\n\nHere is the conversation so far:\n${history}` : SYSTEM_INSTRUCTION;
            };

            inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            
            const sessionPromise = ai.current.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: () => {
                        setSessionState('listening');
                        setAiStatus('Listening...');
                        mediaStreamSourceRef.current = inputAudioContextRef.current!.createMediaStreamSource(stream);
                        scriptProcessorRef.current = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
                        
                        scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob = createBlob(inputData);
                            sessionPromise.then((session) => {
                                if (!isMuted) {
                                    session.sendRealtimeInput({ media: pcmBlob });
                                }
                            });
                        };

                        mediaStreamSourceRef.current.connect(scriptProcessorRef.current);
                        scriptProcessorRef.current.connect(inputAudioContextRef.current!.destination);
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        if (message.toolCall?.functionCalls && message.toolCall.functionCalls.length > 0 && message.toolCall.functionCalls[0]?.name === 'savePortfolioData') {
                            const fc = message.toolCall.functionCalls[0];
                            const data = fc.args as unknown as PortfolioData;
                            await handleToolCallTrigger(data);
                            return; // Stop further processing for this message
                        }

                        if (message.serverContent?.interrupted) {
                            audioSourcesRef.current.forEach(source => {
                                try { source.stop(); } catch(e) { /* Ignore errors */ }
                            });
                            audioSourcesRef.current.clear();
                            nextAudioStartTimeRef.current = 0;
                            setSessionState('listening');
                            setAiStatus('Listening...');
                        }

                        if (message.serverContent?.modelTurn?.parts[0]?.inlineData?.data) {
                            setSessionState('speaking');
                            setAiStatus('Speaking...');
                            const audioData = message.serverContent.modelTurn.parts[0].inlineData.data;
                            const audioContext = outputAudioContextRef.current;
                            if (audioData && audioContext) {
                                nextAudioStartTimeRef.current = Math.max(nextAudioStartTimeRef.current, audioContext.currentTime);
                                const audioBuffer = await decodeAudioData(decode(audioData), audioContext, 24000, 1);
                                const source = audioContext.createBufferSource();
                                source.buffer = audioBuffer;
                                source.connect(audioContext.destination);
                                source.addEventListener('ended', () => audioSourcesRef.current.delete(source));
                                source.start(nextAudioStartTimeRef.current);
                                nextAudioStartTimeRef.current += audioBuffer.duration;
                                audioSourcesRef.current.add(source);
                            }
                        }

                        if (message.serverContent?.inputTranscription) {
                            userInputTranscriptionRef.current += message.serverContent.inputTranscription.text;
                        }
                        if (message.serverContent?.outputTranscription) {
                            modelOutputTranscriptionRef.current += message.serverContent.outputTranscription.text;
                        }
                        if (message.serverContent?.turnComplete) {
                            addMessage(userInputTranscriptionRef.current, Sender.USER);
                            addMessage(modelOutputTranscriptionRef.current, Sender.AI);
                            userInputTranscriptionRef.current = '';
                            modelOutputTranscriptionRef.current = '';
                            setSessionState('listening');
                            setAiStatus('Listening...');
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Session error:', e);
                        showBanner('An error occurred during the session.');
                        endSession();
                    },
                    onclose: () => {
                        stream.getTracks().forEach(track => track.stop());
                        stopAudioProcessing();
                        setSessionState('idle');
                        // Don't reset status if we are navigating away
                        if (currentPage === 'conversation') {
                           setAiStatus('Tap to begin conversation');
                        }
                    },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                    systemInstruction: dynamicSystemInstruction(),
                    tools: [{functionDeclarations: [savePortfolioDataTool]}],
                },
            });
            sessionRef.current = await sessionPromise;
        } catch (err) {
            console.error('Failed to start session:', err);
            showBanner('Could not start session. Please check microphone permissions.');
            setSessionState('idle');
            setAiStatus('Permissions denied');
        }
    }, [sessionState, isMuted, endSession, stopAudioProcessing, currentPage, messages, addMessage, handleToolCallTrigger]);

    const handleTalkClick = () => {
        if (sessionState === 'idle') {
            startSession();
        } else {
            endSession();
        }
    };
    
    const startVideoStream = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            setLocalStream(stream);
        } catch (err) {
            console.error("Error accessing camera:", err);
            showBanner("Camera access denied.");
            setIsVideo(false);
        }
    };

    const stopVideoStream = () => {
        localStream?.getTracks().forEach(track => track.stop());
        setLocalStream(null);
    };

    const toggleVideo = () => {
        const newVideoState = !isVideo;
        setIsVideo(newVideoState);
        if (newVideoState) {
            startVideoStream();
        } else {
            stopVideoStream();
        }
    };
    
    const resetApp = () => {
        if(sessionState !== 'idle') endSession();
        setMessages([{ id: Date.now(), text: "Hello, I am Sanskara. Let's get your portfolio set up. Tap the mic to begin.", sender: Sender.AI }]);
        setPortfolioData({ fullName: '', role: '', title: '', description: '' });
        setCurrentPage('conversation');
        setActiveModal(null);
        setAiStatus('Tap to begin conversation');
    };

    if (!isClientLoaded) {
      return <LoadingOverlay show={true} />;
    }
    
    if (!process.env.API_KEY) {
      return (
        <div className="flex h-screen items-center justify-center bg-red-100 text-red-800 p-4">
          API_KEY environment variable not set. Please set it to use the application.
        </div>
      );
    }
    
    return (
        <>
            <OnboardingModal
                show={showOnboarding}
                onDismiss={() => setShowOnboarding(false)}
            />

            {currentPage === 'conversation' ? (
                <div id="app-container" className={`relative flex flex-col md:flex-row h-screen max-w-[450px] md:max-w-[1200px] md:h-[90vh] md:max-h-[800px] mx-auto bg-white shadow-lg md:rounded-2xl overflow-hidden transition-all duration-500 ${isChatCollapsed ? 'chat-collapsed' : ''}`}>
                    <div className={`relative flex flex-col flex-grow transition-all duration-400 md:border-r border-[#eee] ${isChatCollapsed ? 'md:flex-1 md:basis-full' : 'md:flex-[3]'}`}>
                        <Header onSettingsClick={() => setActivePanel('settings')} onProfileClick={() => setActivePanel('profile')} />
                        <MainView sessionState={sessionState} isVideo={isVideo} localStream={localStream} aiStatus={aiStatus} />
                        <Controls
                            isSessionActive={sessionState !== 'idle'}
                            isMuted={isMuted}
                            isVideo={isVideo}
                            onTalkClick={handleTalkClick}
                            onMuteClick={() => setIsMuted(!isMuted)}
                            onVideoClick={toggleVideo}
                            onEndClick={() => setActiveModal('endSession')}
                        />
                        <div
                            title="Open Chat"
                            className="md:hidden absolute bottom-[150px] left-1/2 -translate-x-1/2 p-2 px-6 bg-[#e9e1d2] rounded-t-2xl cursor-pointer z-[6] hover:bg-[#dcd3c1]"
                            onClick={() => setIsChatOpen(true)}
                        >
                            <div className="w-10 h-1 bg-[#6c757d] rounded-full" />
                        </div>
                    </div>

                    <button
                        title="Toggle Chat Panel"
                        className={`hidden md:flex justify-center items-center absolute top-1/2 -translate-y-1/2 w-8 h-8 bg-white border border-[#eee] rounded-full shadow-lg cursor-pointer z-20 transition-all duration-400 ${isChatCollapsed ? 'left-[calc(100%-16px)]' : 'left-[calc(60%-16px)]'}`}
                        onClick={() => setIsChatCollapsed(!isChatCollapsed)}
                    >
                        <Icons.ChevronLeft className={`transition-transform duration-400 ${isChatCollapsed ? 'rotate-180' : ''}`} />
                    </button>

                    <ChatPanel
                        isOpen={isChatOpen}
                        isCollapsed={isChatCollapsed}
                        onClose={() => setIsChatOpen(false)}
                        messages={messages}
                        onSendMessage={sendTextMessage}
                    />
                </div>
            ) : (
                <SummaryPage data={portfolioData} onRestart={resetApp} />
            )}

            <SidePanel
                id="settings-panel"
                title="Settings"
                isOpen={activePanel === 'settings'}
                onClose={() => setActivePanel(null)}
                position="left"
            >
              {/* Settings content can go here */}
            </SidePanel>
            <SidePanel
                id="profile-panel"
                title="Profile"
                isOpen={activePanel === 'profile'}
                onClose={() => setActivePanel(null)}
                position="right"
            >
               {/* Profile content can go here */}
            </SidePanel>

            <EndSessionModal
                show={activeModal === 'endSession'}
                onConfirmEnd={() => {
                    endSession();
                    setActiveModal(null);
                }}
                onCancel={() => setActiveModal(null)}
            />

            <div
                className={`absolute inset-0 bg-black/50 z-30 transition-opacity ${activePanel || activeModal ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
                onClick={() => { setActivePanel(null); setActiveModal(null); }}
            />
            
            <LoadingOverlay show={isLoading || sessionState === 'connecting'} />
            <ErrorBanner message={error || ''} onHide={() => setError(null)} />
        </>
    );
};

export default App;
