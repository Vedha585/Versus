'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Gavel } from 'lucide-react';
import clsx from 'clsx';
import { Card, CardHeader } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

interface Message {
    speaker: string;
    content: string;
    round?: number;
    type?: 'agent' | 'judge';
}

interface DebateArenaProps {
    topic: string;
    choiceA: string;
    choiceB: string;
    messages: Message[];
    status: string;
    verdict: string | null;
}

export default function DebateArena({ topic, choiceA, choiceB, messages, status, verdict }: DebateArenaProps) {
    const scrollEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, status, verdict]);

    return (
        <Card className="w-full max-w-4xl mx-auto h-[80vh] flex flex-col glass-panel border-white/10 bg-black/20 overflow-hidden">
            {/* Header */}
            <CardHeader className="p-4 border-b border-white/10 bg-black/40 flex flex-row justify-between items-center space-y-0">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500 animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                    <span className="font-bold text-blue-400">{choiceA}</span>
                </div>
                <div className="text-center">
                    <h2 className="text-lg font-bold text-white/90 mb-1">{topic}</h2>
                    <Badge variant="secondary" className="bg-white/10 text-white/70 hover:bg-white/20 border-0">
                        {status ? (
                            <span className="animate-pulse">{status}</span>
                        ) : 'Debate in progress...'}
                    </Badge>
                </div>
                <div className="flex items-center gap-2">
                    <span className="font-bold text-purple-400">{choiceB}</span>
                    <div className="w-3 h-3 rounded-full bg-purple-500 animate-pulse shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
                </div>
            </CardHeader>

            {/* Chat Area */}
            <ScrollArea className="flex-1 p-6">
                <div className="space-y-6 min-h-full pb-4">
                    <AnimatePresence>
                        {messages.map((msg, idx) => {
                            const isAgentA = msg.speaker === choiceA;
                            return (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    className={clsx(
                                        "flex gap-4 max-w-[85%]",
                                        isAgentA ? "mr-auto" : "ml-auto flex-row-reverse"
                                    )}
                                >
                                    <Avatar className={clsx(
                                        "w-10 h-10 border border-white/10",
                                        isAgentA ? "bg-blue-600" : "bg-purple-600"
                                    )}>
                                        <AvatarFallback className="bg-transparent text-white">
                                            <Bot className="w-6 h-6" />
                                        </AvatarFallback>
                                    </Avatar>

                                    <div className={clsx(
                                        "p-4 rounded-2xl text-sm leading-relaxed shadow-lg backdrop-blur-sm",
                                        isAgentA
                                            ? "bg-blue-500/10 border border-blue-500/20 text-blue-100 rounded-tl-none"
                                            : "bg-purple-500/10 border border-purple-500/20 text-purple-100 rounded-tr-none"
                                    )}>
                                        <div className="font-bold mb-1 text-xs opacity-50 uppercase tracking-wider flex items-center gap-2">
                                            {msg.speaker}
                                        </div>
                                        {msg.content}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>

                    {verdict && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.5, type: 'spring' }}
                            className="mx-auto max-w-2xl bg-gradient-to-b from-yellow-500/20 to-yellow-600/10 border border-yellow-500/30 rounded-xl p-6 text-center shadow-2xl"
                        >
                            <div className="flex justify-center mb-4">
                                <div className="p-3 bg-yellow-500/20 rounded-full ring-1 ring-yellow-500/50">
                                    <Gavel className="w-8 h-8 text-yellow-400" />
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-yellow-400 mb-4">Final Verdict</h3>
                            <div className="text-yellow-100/90 leading-relaxed text-left whitespace-pre-wrap">
                                {verdict}
                            </div>
                        </motion.div>
                    )}
                    <div ref={scrollEndRef} />
                </div>
            </ScrollArea>
        </Card>
    );
}
