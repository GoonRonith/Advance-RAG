import fs from "fs";
import path from "path";
import { parseSync } from "subtitle";

function walkSrtFiles(dirPath, fileList = []) {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);

        if (entry.isDirectory()) {
            walkSrtFiles(fullPath, fileList);
        } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".srt")) {
            fileList.push(fullPath);
        }
    }

    return fileList;
}

export function getSrtFilesFromDirectory(rootDir = path.resolve(process.cwd(), "class-subtitle")) {
    if (!fs.existsSync(rootDir)) {
        throw new Error(`Subtitle directory not found: ${rootDir}`);
    }

    return walkSrtFiles(rootDir).sort();
}

export function parseSrtFileToChunks(srtPath, chunkSeconds = 75) {
    const raw = fs.readFileSync(srtPath, "utf-8");
    const subtitles = parseSync(raw)
        .filter((n) => n.type === "cue")
        .map((n) => ({
            ...n.data,
            sourceFile: path.basename(srtPath),
            sourcePath: path.resolve(srtPath),
        }));

    return subtitles;
}

// parseSrtFileToChunks('../sub01.srt')