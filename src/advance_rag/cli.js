import readline from "readline";
import { indexingPipeline } from "./indexing/indexing_pipeline.js";
import { main as answerQuestion } from "./main.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer.trim()));
  });
}

async function runCli() {
  console.log("\n=== Advance RAG CLI ===\n");

  const indexedAnswer = await ask(
    "Have documents already been indexed? (yes/no): "
  );

  if (indexedAnswer.toLowerCase() === "no") {
    console.log(
      "\nPlease ensure your documents are present in the required folder structure.\n"
    );
    console.log("Starting indexing now...\n");
    await indexingPipeline();
    console.log("\nIndexing complete. Proceeding to question-answer mode.\n");
  } else {
    console.log("\nSkipping indexing and starting question-answer mode.\n");
  }

  function startSpinner(message) {
    const spinnerChars = ["|", "/", "-", "\\"];
    let index = 0;
    process.stdout.write(message);

    return setInterval(() => {
      process.stdout.write(`\r${message} ${spinnerChars[index++]}`);
      if (index === spinnerChars.length) index = 0;
    }, 120);
  }

  function stopSpinner(spinner) {
    clearInterval(spinner);
    process.stdout.write("\r");
  }

  while (true) {
    const userQuery = await ask("Enter your question (or type 'exit' to quit): ");

    if (!userQuery || userQuery.toLowerCase() === "exit") {
      break;
    }

    const spinner = startSpinner("Thinking...");
    await answerQuestion(userQuery);
    stopSpinner(spinner);
    console.log("\n---\n");
  }

  console.log("Goodbye!");
  rl.close();
}

runCli().catch((error) => {
  console.error(error);
  rl.close();
});