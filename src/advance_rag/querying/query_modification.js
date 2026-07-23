import { stepBackSystemPrompt } from "../../utils/systemPromptForStepBackPrompting.js"
import { queryRewritingSystemPrompt } from "../../utils/systemPromptForQueryRewriting.js";
import { queryDecomposeSystemPrompt } from "../../utils/systemPromptForQueryDecompose.js";
import { hyDeSystemPrompt } from "../../utils/systemPromptForHyDe.js";
import { sendPromptToOpenAI } from "../../utils/openai.utils.js"

export async function stepBackPrompting(prompt) {
    const stepBackPromptResponse = await sendPromptToOpenAI(prompt, stepBackSystemPrompt)
    // console.log(stepBackPromptResponse);

    return stepBackPromptResponse
}


export async function queryRewriting(prompt) {
    const queryRewritingResponse = await sendPromptToOpenAI(prompt, queryRewritingSystemPrompt)
    // console.log(queryRewritingResponse);

    return queryRewritingResponse
}

function normalizeQueryArray(response) {
    if (Array.isArray(response)) {
        return response.filter((item) => typeof item === 'string' && item.trim());
    }

    if (typeof response !== 'string') {
        return [];
    }

    const trimmedResponse = response.trim();
    if (!trimmedResponse) {
        return [];
    }

    try {
        const parsedResponse = JSON.parse(trimmedResponse);
        if (Array.isArray(parsedResponse)) {
            return parsedResponse.filter((item) => typeof item === 'string' && item.trim());
        }
    } catch (error) {
        // Ignore JSON parsing errors and fall back to a single-item array.
    }

    const fencedMatch = trimmedResponse.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (fencedMatch) {
        try {
            const parsedFence = JSON.parse(fencedMatch[1]);
            if (Array.isArray(parsedFence)) {
                return parsedFence.filter((item) => typeof item === 'string' && item.trim());
            }
        } catch (error) {
            // Ignore JSON parsing errors and fall back to a single-item array.
        }
    }

    return [trimmedResponse];
}

export async function queryDecompose(prompt) {
    const queryDecomposeResponse = await sendPromptToOpenAI(prompt, queryDecomposeSystemPrompt)
    // console.log(queryDecomposeResponse);

    return normalizeQueryArray(queryDecomposeResponse)
}

export async function HyDe(prompt) {
    const hyDeResponse = await sendPromptToOpenAI(prompt, hyDeSystemPrompt)
    // console.log(hyDeResponse);

    return hyDeResponse
}