
import { reRankSystemPrompt } from "../utils/systemPromptForReRank.js";
import { queryDecompose, queryRewriting, stepBackPrompting, HyDe } from "./querying/query_modification.js";
import { rerank } from "./querying/reRanking.js";
import { retrieve } from "./querying/similaritySearch.js";
import { sendPromptToOpenAI } from "../utils/openai.utils.js";
import { systemPrompt } from "../utils/systemPrompt.js";
import { getScoreBasedResponse } from "./querying/correctiveRag.js";

function msToTimestamp(ms) {
    return new Date(ms).toISOString().substr(11, 8); // HH:MM:SS
}

async function main(userQuery) {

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

    const docs = retrievalResults.flat();
    const uniqueDocs = Array.from(
        new Map(docs.map((doc) => [doc.id, doc])).values()
    );

    // console.log(uniqueDocs);

    const reRankResponse = await rerank(userQuery, uniqueDocs)
    // console.log(reRankResponse);


    const context = reRankResponse
        .filter((doc) => doc.relevance >= 6)
        .map(
            (doc, index) => `
            ========== Chunk ${index + 1} ==========
            Relevance: ${doc.relevance}/10
            Timestamp: ${msToTimestamp(doc.metadata.start)} - ${msToTimestamp(doc.metadata.end)}
            Transcript:
            ${doc.pageContent}`).join("\n");

    const finalResponse = await sendPromptToOpenAI(context,systemPrompt+`${context}`)
    console.log(finalResponse);
    

    const score = await getScoreBasedResponse(userQuery,finalResponse)
    console.log(score);
    
            



}

main('In the lecture when exactly the teacher was saying types of mobile apps and when discuss about the 3rd one?')