import { vectorStoreConfig } from "../indexing/vectror_embedding/vectorEmbedding.js";

export async function retrieve(query) {
    const vectorStore = await vectorStoreConfig()
    const vectorRetriver = vectorStore.asRetriever({ k: 5 });
    const results = await vectorRetriver.invoke(query);
    // console.log(results);
    return results
}


