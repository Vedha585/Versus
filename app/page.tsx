'use client';

import { useState } from 'react';
import DebateForm from '@/components/DebateForm';
import DebateArena from '@/components/DebateArena';

export default function Home() {
  const [isDebating, setIsDebating] = useState(false);
  const [topic, setTopic] = useState('');
  const [choiceA, setChoiceA] = useState('');
  const [choiceB, setChoiceB] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [status, setStatus] = useState('');
  const [verdict, setVerdict] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const startDebate = async (data: { topic: string; choiceA: string; choiceB: string }) => {
    setTopic(data.topic);
    setChoiceA(data.choiceA);
    setChoiceB(data.choiceB);
    setIsDebating(true);
    setIsLoading(true);
    setMessages([]);
    setVerdict(null);

    try {
      const response = await fetch('/api/debate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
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
                setMessages(prev => [...prev, event.data]);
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
      setStatus('Failed to connect to debate server.');
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900 via-[#0a0a0a] to-black p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 text-center pt-8">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-4">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500">
              VERSUS
            </span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto">
            AI Agents battle it out to help you decide.
          </p>
        </header>

        {!isDebating ? (
          <DebateForm onSubmit={startDebate} isLoading={isLoading} />
        ) : (
          <DebateArena
            topic={topic}
            choiceA={choiceA}
            choiceB={choiceB}
            messages={messages}
            status={status}
            verdict={verdict}
          />
        )}
      </div>
    </main>
  );
}
