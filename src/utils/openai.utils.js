import "dotenv/config"
import openAIClient from "../configs/openai.config.js";


export async function sendPromptToOpenAI(prompt, systemPrompt = null) {
    let response = await openAIClient.responses.create({
        model: 'gpt-4.1-mini',
        instructions: systemPrompt ? systemPrompt : `You are an efficient smart personal assistant.`,
        input: prompt,
    })

    return response.output_text
}



