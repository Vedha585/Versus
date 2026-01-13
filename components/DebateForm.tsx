'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Swords } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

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
        >
            <Card className="w-full max-w-md mx-auto glass-panel border-white/10 bg-black/20 text-foreground">
                <CardHeader className="space-y-4 text-center pb-2">
                    <div className="mx-auto p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full neon-glow w-fit">
                        <Swords className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold gradient-text">Start a Debate</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="topic" className="text-gray-400">The Dilemma (Topic)</Label>
                            <Input
                                id="topic"
                                type="text"
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                placeholder="e.g. Best Smartphone for Photography"
                                className="bg-white/5 border-white/10 focus-visible:ring-blue-500 text-white placeholder:text-gray-600 h-12"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="choiceA" className="text-gray-400">Choice A</Label>
                                <Input
                                    id="choiceA"
                                    type="text"
                                    value={choiceA}
                                    onChange={(e) => setChoiceA(e.target.value)}
                                    placeholder="e.g. iPhone 15"
                                    className="bg-white/5 border-white/10 focus-visible:ring-blue-500 text-white placeholder:text-gray-600 h-12"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="choiceB" className="text-gray-400">Choice B</Label>
                                <Input
                                    id="choiceB"
                                    type="text"
                                    value={choiceB}
                                    onChange={(e) => setChoiceB(e.target.value)}
                                    placeholder="e.g. Pixel 8"
                                    className="bg-white/5 border-white/10 focus-visible:ring-purple-500 text-white placeholder:text-gray-600 h-12"
                                    required
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 transition-all h-12 text-lg font-bold"
                        >
                            {isLoading ? 'Initializing Agents...' : 'Initiate Debate'}
                            {!isLoading && <ArrowRight className="w-5 h-5 ml-2" />}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </motion.div>
    );
}
