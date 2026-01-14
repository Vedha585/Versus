'use client';

import { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, User, StopCircle } from 'lucide-react';
import clsx from 'clsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

interface Message {
    speaker: string;
    content: string;
    round?: number;
    type?: 'agent' | 'judge';
}

export default function DebateInterface() {
    const [isDebating, setIsDebating] = useState(false);
    const [topic, setTopic] = useState('');
    const [choiceA, setChoiceA] = useState('');
    const [choiceB, setChoiceB] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [status, setStatus] = useState('');
    const [verdict, setVerdict] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const scrollEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll effect
    useEffect(() => {
        scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, status, verdict]);

    const startDebate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!topic || !choiceA || !choiceB) return;

        setIsDebating(true);
        setIsLoading(true);
        setMessages([]);
        setVerdict(null);

        try {
            const response = await fetch('/api/debate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic, choiceA, choiceB }),
            });

            if (!response.ok) throw new Error('Failed to start debate');
            if (!response.body) throw new Error('No response body');

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            setIsLoading(false);

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split('\n\n');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const event = JSON.parse(line.slice(6));
                            if (event.type === 'status') {
                                setStatus(event.data);
                            } else if (event.type === 'message') {
                                setMessages((prev) => [...prev, event.data]);
                            } else if (event.type === 'verdict') {
                                setVerdict(event.data.content);
                                setStatus('Debate Concluded');
                            } else if (event.type === 'error') {
                                setStatus('Error: ' + event.data);
                            }
                        } catch (e) {
                            console.error('Error parsing event:', e);
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Debate error:', error);
            setStatus('Failed to connect.');
            setIsLoading(false);
        }
    };

    if (!isDebating) {
        return (
            <div className="flex flex-col items-center justify-center h-full p-6 text-center space-y-8 animate-fade-in">
                <div className="space-y-4 max-w-2xl">
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                        What shall we debate today?
                    </h1>
                    <p className="text-lg text-muted-foreground">
                        Enter a topic and two contenders. AI agents will battle it out for you.
                    </p>
                </div>

                <form onSubmit={startDebate} className="w-full max-w-md space-y-4">
                    <div className="relative">
                        <Input
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="Topic (e.g., Best Programming Language)"
                            className="h-14 px-6 rounded-full text-lg shadow-sm border-2 focus-visible:ring-primary/20 transition-all"
                            autoFocus
                        />
                    </div>

                    <div className="flex gap-2">
                        <Input
                            value={choiceA}
                            onChange={(e) => setChoiceA(e.target.value)}
                            placeholder="Contender A"
                            className="h-12 rounded-xl"
                        />
                        <span className="flex items-center text-muted-foreground font-serif italic">vs</span>
                        <Input
                            value={choiceB}
                            onChange={(e) => setChoiceB(e.target.value)}
                            placeholder="Contender B"
                            className="h-12 rounded-xl"
                        />
                    </div>

                    <Button
                        size="lg"
                        type="submit"
                        disabled={!topic || !choiceA || !choiceB}
                        className="w-full h-12 rounded-xl text-md font-semibold mt-4 transition-all hover:scale-105 active:scale-95"
                    >
                        Start Debate <Sparkles className="w-4 h-4 ml-2" />
                    </Button>
                </form>
            </div>
        );
    }

    // Active Debate View
    return (
        <div className="flex flex-col h-full max-w-5xl mx-auto border-x bg-background/50 animate-slide-up">

            {/* Header */}
            <header className="flex items-center justify-between p-4 border-b bg-background/80 backdrop-blur sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <div className="flex flex-col">
                        <h2 className="font-semibold text-lg leading-none">{topic}</h2>
                        <span className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            {status && <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />}
                            {status || 'Debate initialized'}
                        </span>
                    </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => window.location.reload()}>
                    New Debate
                </Button>
            </header>

            {/* Main Chat Area */}
            <ScrollArea className="flex-1 p-6">
                <div className="space-y-8 max-w-3xl mx-auto pb-10">
                    {/* Intro / Metadata */}
                    <div className="flex justify-center gap-8 py-8 opacity-50">
                        <div className="text-center">
                            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2 text-primary font-bold text-xl">
                                A
                            </div>
                            <div className="font-medium text-sm">{choiceA}</div>
                        </div>
                        <div className="text-center self-center font-serif italic text-muted-foreground">
                            versus
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2 text-primary font-bold text-xl">
                                B
                            </div>
                            <div className="font-medium text-sm">{choiceB}</div>
                        </div>
                    </div>

                    {messages.map((msg, idx) => {
                        const isAgentA = msg.speaker === choiceA;
                        return (
                            <div key={idx} className={clsx("flex gap-4 animate-slide-up", isAgentA ? "flex-row" : "flex-row-reverse")}>
                                <Avatar className="w-8 h-8 mt-1 border">
                                    <AvatarFallback className={clsx("text-xs font-bold", isAgentA ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-100" : "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-100")}>
                                        {isAgentA ? 'A' : 'B'}
                                    </AvatarFallback>
                                </Avatar>
                                <div className={clsx(
                                    "rounded-2xl px-5 py-3 max-w-[80%] text-sm leading-relaxed",
                                    isAgentA ? "bg-muted rounded-tl-none" : "bg-primary text-primary-foreground rounded-tr-none"
                                )}>
                                    <p className="font-bold text-[10px] opacity-70 mb-1 uppercase tracking-wider">{msg.speaker}</p>
                                    <div className="whitespace-pre-wrap">{msg.content}</div>
                                </div>
                            </div>
                        );
                    })}

                    {/* Loading Indicator */}
                    {(isLoading || (isDebating && !verdict)) && (
                        <div className="flex justify-center py-4">
                            <span className="animate-pulse text-muted-foreground text-sm flex items-center gap-2">
                                <Bot className="w-4 h-4" /> AI is thinking...
                            </span>
                        </div>
                    )}

                    {/* Verdict Card */}
                    {verdict && (
                        <div className="pt-8 animate-zoom-in">
                            <Card className="bg-gradient-to-br from-yellow-50/50 to-orange-50/50 dark:from-yellow-900/10 dark:to-orange-900/10 border-yellow-200 dark:border-yellow-900">
                                <CardContent className="pt-6">
                                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-yellow-600 dark:text-yellow-500">
                                        <span>⚖️</span> Final Verdict
                                    </h3>
                                    <div className="text-base leading-relaxed whitespace-pre-wrap font-medium">
                                        {verdict}
                                    </div>
                                </CardContent>
                            </Card>

                            <div className="text-center mt-12 mb-8">
                                <p className="text-muted-foreground mb-4">Debate concluded.</p>
                                <Button onClick={() => window.location.reload()} variant="outline">Start New Debate</Button>
                            </div>
                        </div>
                    )}
                    <div ref={scrollEndRef} className="h-4" />
                </div>
            </ScrollArea>
        </div>
    );
}
