
import { queryDecompose, queryRewriting, stepBackPrompting, HyDe } from "./querying/query_modification.js";
import { rerank } from "./querying/reRanking.js";
import { retrieve } from "./querying/similaritySearch.js";
import { sendPromptToOpenAI } from "../utils/openai.utils.js";
import { systemPrompt } from "../utils/systemPrompt.js";
import { getScoreBasedResponse } from "./querying/correctiveRag.js";

function msToTimestamp(ms) {
    return new Date(ms).toISOString().substr(11, 8); // HH:MM:SS
}

function mergeUniqueDocs(existingDocs, newDocs) {
    return Array.from(
        new Map([
            ...existingDocs,
            ...newDocs
        ].map((doc) => [doc.id, doc])).values()
    );
}

async function gatherInitialDocs(userQuery) {
    const [
        rewrittenQuery,
        stepBackQuery,
        hydeDocument,
        decomposedQueries
    ] = await Promise.all([
        queryRewriting(userQuery),
        stepBackPrompting(userQuery),
        HyDe(userQuery),
        queryDecompose(userQuery)
    ]);

    const decomposedSearches = Array.isArray(decomposedQueries)
        ? decomposedQueries.map((query) => retrieve(query))
        : [];

    const searches = [
        retrieve(userQuery),
        retrieve(rewrittenQuery),
        retrieve(stepBackQuery),
        retrieve(hydeDocument),
        ...decomposedSearches
    ];

    const retrievalResults = await Promise.all(searches);
    return retrievalResults.flat();
}

async function generateAnswer(userQuery, docs) {
    const uniqueDocs = Array.from(
        new Map(docs.map((doc) => [doc.id, doc])).values()
    );

    const reRankResponse = await rerank(userQuery, uniqueDocs);

    const context = reRankResponse
        .filter((doc) => doc.relevance >= 6)
        .map(
            (doc, index) => `
            ========== Chunk ${index + 1} ==========\n            Relevance: ${doc.relevance}/10\n            Timestamp: ${msToTimestamp(doc.metadata.start)} - ${msToTimestamp(doc.metadata.end)}\n            Transcript:\n            ${doc.pageContent}`)
        .join("\n");

    return await sendPromptToOpenAI(context, `${systemPrompt}${context}`);
}

export async function main(userQuery) {
    let docs = await gatherInitialDocs(userQuery);
    let attempts = 0;
    let response;
    let evaluation = { score: 0, keywords: "" };

    while (attempts < 2) {
        response = await generateAnswer(userQuery, docs);
        evaluation = await getScoreBasedResponse(userQuery, response);

        if (evaluation.score >= 8) {
            break;
        }

        if (evaluation.keywords) {
            const extraDocs = await retrieve(evaluation.keywords);
            docs = mergeUniqueDocs(docs, extraDocs);
        }

        attempts++;
    }

    console.log("Final response:\n", response);
    return response;
}
