
import React, { useState, useRef, useEffect, useCallback } from 'react';
import * as geminiService from '../services/geminiService';
import type { Chat } from '@google/genai';
import { ChatIcon, XIcon, PaperAirplaneIcon } from './icons/EditorIcons';


interface Message {
    sender: 'user' | 'bot';
    text: string;
}

export const Chatbot: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatRef = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);
    
    useEffect(() => {
        if(isOpen && !chatRef.current) {
            chatRef.current = geminiService.startChat();
            setMessages([{ sender: 'bot', text: "Hello! How can I help you with your creative project today?"}]);
        }
    }, [isOpen]);

    const handleSend = useCallback(async () => {
        if (input.trim() === '' || !chatRef.current || isLoading) return;
        
        const userMessage: Message = { sender: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const result = await chatRef.current.sendMessage({ message: input });
            const botMessage: Message = { sender: 'bot', text: result.text };
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            console.error('Chat error:', error);
            const errorMessage: Message = { sender: 'bot', text: "Sorry, I encountered an error. Please try again." };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    }, [input, isLoading]);

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-500 transition-transform transform hover:scale-110 z-50"
            >
                {isOpen ? <XIcon /> : <ChatIcon />}
            </button>

            {isOpen && (
                <div className="fixed bottom-24 right-6 w-96 h-[32rem] bg-gray-800 border border-gray-700 rounded-lg shadow-2xl flex flex-col z-50">
                    <header className="p-4 bg-gray-900 rounded-t-lg">
                        <h3 className="font-bold text-white">AI Assistant</h3>
                    </header>
                    <div className="flex-1 p-4 overflow-y-auto space-y-4">
                        {messages.map((msg, index) => (
                            <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-xs px-4 py-2 rounded-2xl ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none'}`}>
                                    <p className="text-sm">{msg.text}</p>
                                </div>
                            </div>
                        ))}
                        {isLoading && <div className="flex justify-start"><div className="px-4 py-2 rounded-2xl bg-gray-700 text-gray-200 rounded-bl-none"><p className="text-sm">...</p></div></div>}
                        <div ref={messagesEndRef} />
                    </div>
                    <div className="p-4 border-t border-gray-700">
                        <div className="flex items-center bg-gray-700 rounded-lg">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Ask me anything..."
                                className="flex-1 bg-transparent p-3 outline-none text-white"
                                disabled={isLoading}
                            />
                            <button onClick={handleSend} disabled={isLoading || !input.trim()} className="p-3 text-gray-400 disabled:text-gray-600 enabled:hover:text-blue-400 transition">
                                <PaperAirplaneIcon />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
