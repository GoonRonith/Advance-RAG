# Advance RAG Pipeline

## Overview

This repository contains an advanced Retrieval-Augmented Generation (RAG) pipeline for indexing subtitle files into a Qdrant vector database and then querying them with OpenAI-style embeddings and chat completion models.

The source code lives under `src/advance_rag`, and the default subtitle input folder is `class-subtitle` at the project root.

## Project Structure

- `docker-compose.yml` - starts the Qdrant vector database service
- `package.json` - contains project dependencies and start script
- `src/advance_rag/cli.js` - command-line interface to index data and ask questions
- `src/advance_rag/indexing/` - subtitle loading, chunking, embedding, and Qdrant indexing
- `src/advance_rag/querying/` - retrieval and query pipeline
- `src/configs/openai.config.js` - OpenAI client configuration
- `class-subtitle/` - default location for subtitle files to index

## Prerequisites

- Node.js 18+ installed
- Docker installed and running
- OpenAI API key
- Optional: Anthropic, Google GenAI, or other provider keys if you extend the code

## Setup

1. Clone or open the repository

```bash
cd "d:/CHAI_CODE_COURSE/GEN Ai/Assignments/Advance Rag Pipeline"
```

2. Install dependencies

```bash
npm install
```

3. Create a `.env` file in the project root

```bash
copy NUL .env
```

4. Add the required environment variable(s)

```env
OPENAI_API_KEY=your_openai_api_key_here
```

> The project uses `dotenv` and `dotenv/config` in several files, so `.env` must be present before running the app.

## Subtitle Data Folder

The app expects subtitle files in the `class-subtitle` folder at the project root.

Example:

```
Advance Rag Pipeline/
  class-subtitle/
    module 1/
      01_what-is-mobile-development_epm.srt
      02_react-native-vs-expo_epm.srt
    module 2/
      ...
```

The code recursively walks `class-subtitle` and loads all `.srt` files.

## Qdrant Setup with Docker Compose

The provided `docker-compose.yml` starts a Qdrant service on port `6333`.

1. Start Qdrant

```bash
docker compose up -d
```

2. Verify Qdrant is running

Open `http://localhost:6333` in your browser or run:

```bash
curl http://localhost:6333
```

The app connects to Qdrant at:

- URL: `http://localhost:6333`
- Collection name: `chaicode-expo-course`

## Running the App

1. Start the CLI

```bash
npm start
```

2. When prompted:
- Answer `no` to index data if this is the first run
- Answer `yes` to skip indexing if your data is already indexed

3. Enter questions or type `exit` to quit.

## How Indexing Works

- `src/advance_rag/indexing/indexing_pipeline.js` reads subtitle files from `class-subtitle`
- `src/advance_rag/indexing/loader/srtLoader.js` parses `.srt` cues
- `src/advance_rag/indexing/chunker/semanticChunker.js` creates text chunks
- `src/advance_rag/indexing/vectror_embedding/vectorEmbedding.js` writes chunks into Qdrant

If you need a different subtitle folder, update the `class-subtitle` path or call `indexingPipeline()` with a custom root directory in `src/advance_rag/cli.js`.

## How Querying Works

- `src/advance_rag/main.js` orchestrates retrieval and generation
- `src/advance_rag/querying/basic_query_pipeline.js` loads vectors from Qdrant
- The system uses OpenAI embeddings and a chat model to answer questions

## Troubleshooting

- `Error: Subtitle directory not found: ...` means `class-subtitle` is missing or misnamed
- `Qdrant connection failed` means Qdrant is not running or the service is unreachable
- `Missing required env var` means `.env` is not loaded or the API key is absent

## Notes

- The current code uses `http://localhost:6333` and collection `chaicode-expo-course` hard-coded in `src/advance_rag/indexing/vectror_embedding/vectorEmbedding.js` and `src/advance_rag/querying/basic_query_pipeline.js`
- If you want to use a different collection name, change both files consistently
- The repository is configured as an ES module (`type: module` in `package.json`)

## Useful Commands

```bash
npm install
npm start
docker compose up -d
```

That is the full local setup for this Advance RAG Pipeline project.
