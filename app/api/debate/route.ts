import { createOpenAI } from '@ai-sdk/openai';
import { generateText, tool } from 'ai';
import { searchTool } from '@/lib/tools';
import { DEBATER_SYSTEM_PROMPT, JUDGE_SYSTEM_PROMPT } from '@/lib/agents';

export const maxDuration = 60; // Allow longer timeout for debate

const openrouter = createOpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
});

export async function POST(req: Request) {
    const { topic, choiceA, choiceB, rounds = 2 } = await req.json();

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
        async start(controller) {
            const sendEvent = (type: string, data: any) => {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type, data })}\n\n`));
            };

            try {
                let conversationHistory: any[] = [];

                // Initial Judge Intro
                sendEvent('status', 'Judge is reviewing the topic...');

                // Loop for rounds
                for (let i = 1; i <= rounds; i++) {
                    // Agent A Turn
                    sendEvent('status', `${choiceA} is thinking...`);
                    const promptA = `Round ${i}: Present your argument for ${choiceA} against ${choiceB}. 
          Previous context: ${conversationHistory.map(m => `${m.role}: ${m.content}`).join('\n')}`;

                    const { text: textA } = await generateText({
                        model: openrouter('x-ai/grok-4.1-fast'),
                        system: DEBATER_SYSTEM_PROMPT.replace('{choice}', choiceA).replace('{opponent}', choiceB).replace('{topic}', topic),
                        prompt: promptA,
                        tools: { search: searchTool },
                        // @ts-ignore
                        maxSteps: 3, // Allow tool usage steps
                    });

                    console.log(`Round ${i} - ${choiceA} generated:`, textA);
                    conversationHistory.push({ role: choiceA, content: textA });
                    sendEvent('message', { speaker: choiceA, content: textA, round: i });

                    // Agent B Turn
                    sendEvent('status', `${choiceB} is thinking...`);
                    const promptB = `Round ${i}: Respond to ${choiceA} and argue for ${choiceB}.
          Previous context: ${conversationHistory.map(m => `${m.role}: ${m.content}`).join('\n')}`;

                    const { text: textB } = await generateText({
                        model: openrouter('x-ai/grok-4.1-fast'),
                        system: DEBATER_SYSTEM_PROMPT.replace('{choice}', choiceB).replace('{opponent}', choiceA).replace('{topic}', topic),
                        prompt: promptB,
                        tools: { search: searchTool },
                        // @ts-ignore
                        maxSteps: 3,
                    });
                    console.log(`Round ${i} - ${choiceB} generated:`, textB);
                    conversationHistory.push({ role: choiceB, content: textB });
                    sendEvent('message', { speaker: choiceB, content: textB, round: i });
                }

                // Judge Verdict
                sendEvent('status', 'Judge is deliberating...');
                const judgePrompt = `The debate has ended. Review the history and declare a winner.
        History: ${conversationHistory.map(m => `${m.role}: ${m.content}`).join('\n')}`;

                const { text: verdict } = await generateText({
                    model: openrouter('x-ai/grok-4.1-fast'),
                    system: JUDGE_SYSTEM_PROMPT.replace('{topic}', topic).replace('{choiceA}', choiceA).replace('{choiceB}', choiceB),
                    prompt: judgePrompt,
                });

                sendEvent('verdict', { content: verdict });
                controller.close();

            } catch (error) {
                console.error('Debate error:', error);
                sendEvent('error', 'An error occurred during the debate.');
                controller.close();
            }
        },
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        },
    });
}
