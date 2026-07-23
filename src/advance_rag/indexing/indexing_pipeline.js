import path from "path";
import { fileURLToPath } from "url";
import { vectorStoreConfig } from "./vectror_embedding/vectorEmbedding.js";
import { semanticChunker } from "./chunker/semanticChunker.js";
import { getSrtFilesFromDirectory, parseSrtFileToChunks } from "./loader/srtLoader.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "../../..");
const subtitleRoot = path.join(projectRoot, "class-subtitle");

export async function indexingPipeline(rootDir = subtitleRoot) {
    try {
        console.log("Indexing started ...")
        const srtFiles = getSrtFilesFromDirectory(rootDir);

        if (!srtFiles.length) {
            console.log(`No .srt files found in ${rootDir}`);
            return;
        }

        const documents = srtFiles.flatMap((filePath) => {
            const subtitles = parseSrtFileToChunks(filePath);
            return semanticChunker(subtitles);
        });

        const vectorStore = await vectorStoreConfig();
        const batchSize = 50;
        let indexedCount = 0;

        for (let i = 0; i < documents.length; i += batchSize) {
            const batch = documents.slice(i, i + batchSize);
            await vectorStore.addDocuments(batch);
            indexedCount += batch.length;
            console.log(`Indexed batch ${Math.floor(i / batchSize) + 1} (${batch.length} chunks)`);
        }

        console.log(
            `Indexed ${indexedCount} chunks from ${srtFiles.length} subtitle files into Qdrant successfully.`
        );
    } catch (error) {
        console.error(error);
    }
}

indexingPipeline();