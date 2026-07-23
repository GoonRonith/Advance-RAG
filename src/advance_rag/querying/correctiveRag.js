import { cRAGSystemPrompt } from "../../utils/systemPromptForCRAG.js";
import { sendPromptToOpenAI } from "../../utils/openai.utils.js";

export async function getScoreBasedResponse(query, finalResponse) {

    // const prompt = `
    //         Question: ${query}\nAnswer: ${finalResponse}\n\n` +
    //     'Rate this answer 1-10 for accuracy and precision.\n\n' +
    //     'STRICT FAIL RULES (MUST SCORE BELOW 6):\n' +
    //     '1. If the question asks for maximum storage size and the answer claims it is 10MB/20MB instead of explicitly stating 2 KB (2048 bytes), SCORE MUST BE BELOW 6.\n' +
    //     '2. If the answer fails to mention that Expo Go does not support biometrics directly, SCORE MUST BE BELOW 6.\n\n' +
    //     'Respond strictly in this format:\n' +
    //     'SCORE: <number>\n' +
    //     'KEYWORDS: <comma separated keywords for missing facts>'`
    //         `
    const prompt = `
            Question:
            ${query}
            Answer:
            ${finalResponse}
            Rate this answer from 1 to 10 for accuracy and precision.
            Respond strictly in this format:
            SCORE: <number>
            KEYWORDS: <comma separated keywords for missing facts>
                `;
    const response = await sendPromptToOpenAI(prompt, cRAGSystemPrompt)

    // console.log("Score based response:", response);
    const text = response;
    const scoreLine = text.split('\n').find(l => l.toUpperCase().startsWith('SCORE')) || 'SCORE: 0';
    const kwLine = text.split('\n').find(l => l.toUpperCase().startsWith('KEYWORDS')) || 'KEYWORDS:';
    const score = parseInt(scoreLine.replace(/\D/g, ''), 10) || 0;
    const keywords = kwLine.includes(':') ? kwLine.split(':').slice(1).join(':').trim() : '';
    return { score, keywords };
}


// export async function correctiveRag(prompt) {

// }