import { sendPromptToOpenAI } from "../../utils/openai.utils.js";
import { reRankSystemPrompt } from "../../utils/systemPromptForReRank.js";

export async function rerank(originalQuery, docs, topK = 5) {
    
    //paralle processing
    const scored = await Promise.all(
        docs.map(async (doc) => {
            const prompt = `
                Question:
                ${originalQuery}

                Passage:
                ${doc.pageContent}

                Rate how relevant this passage is for answering the question.

                Rules:
                - Return a number from 0 to 10.
                - 10 = perfectly answers.
                - 0 = completely irrelevant.

                Return ONLY the number.
                `;

            const response = await sendPromptToOpenAI(prompt, reRankSystemPrompt);

            return {
                ...doc,
                relevance: Number(response.trim()) || 0
            };
        })
    );
    scored.sort((a, b) => b.relevance - a.relevance);

    return scored.slice(0, topK);
}




//sequential processing(taking more time)
    // const scored = [];

    // for (const doc of docs) {

    // const prompt = `
    //         Question:
    //         ${originalQuery}

    //         Passage:
    //         ${doc.pageContent}

    //         Rate how relevant this passage is for answering the question.

    //         Rules:
    //         - Return a number from 0 to 10.
    //         - 10 = perfectly answers.
    //         - 0 = completely irrelevant.

    //         Return ONLY the number.
    //         `;

    //     const response = await sendPromptToOpenAI(prompt,reRankSystemPrompt);

    //     const relevance = Number(response.trim()) || 0;

    //     scored.push({
    //         ...doc,
    //         relevance
    //     });
    // }
