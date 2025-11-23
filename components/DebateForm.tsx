'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Swords } from 'lucide-react';

interface DebateFormProps {
    onSubmit: (data: { topic: string; choiceA: string; choiceB: string }) => void;
    isLoading: boolean;
}

export default function DebateForm({ onSubmit, isLoading }: DebateFormProps) {
    const [topic, setTopic] = useState('');
    const [choiceA, setChoiceA] = useState('');
    const [choiceB, setChoiceB] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (topic && choiceA && choiceB) {
            onSubmit({ topic, choiceA, choiceB });
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md mx-auto p-8 rounded-2xl glass-panel"
        >
            <div className="flex justify-center mb-6">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full neon-glow">
                    <Swords className="w-8 h-8 text-white" />
                </div>
            </div>

            <h2 className="text-2xl font-bold text-center mb-6 gradient-text">Start a Debate</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">The Dilemma (Topic)</label>
                    <input
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="e.g. Best Smartphone for Photography"
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-white placeholder-gray-600"
                        required
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Choice A</label>
                        <input
                            type="text"
                            value={choiceA}
                            onChange={(e) => setChoiceA(e.target.value)}
                            placeholder="e.g. iPhone 15"
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-white placeholder-gray-600"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Choice B</label>
                        <input
                            type="text"
                            value={choiceB}
                            onChange={(e) => setChoiceB(e.target.value)}
                            placeholder="e.g. Pixel 8"
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-white placeholder-gray-600"
                            required
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-3 rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                >
                    {isLoading ? 'Initializing Agents...' : 'Initiate Debate'}
                    {!isLoading && <ArrowRight className="w-4 h-4" />}
                </button>
            </form>
        </motion.div>
    );
}
