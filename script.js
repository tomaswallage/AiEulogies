function train(tokens, n = 3) {
  const model = new Map();

  for (let i = 0; i <= tokens.length - n; i++) {
    const context = tokens.slice(i, i + n - 1).join("\u0000");
    const nextWord = tokens[i + n - 1];

    if (!model.has(context)) {
      model.set(context, new Map());
    }

    const counts = model.get(context);
    counts.set(nextWord, (counts.get(nextWord) || 0) + 1);
  }

  return model;
}

let lastGeneratedContext = null;
const intro =
  "This page generates a Eulogy, It is not known who it is for. It is written by an 'n-gram model' that predicts next word based off the previous words and it is trained on a small training set of eulogies. It is non-sensical and cold, monotone and soul-less but hints of warmth emerge which are the remenants of the eulogies it is trained on. Click on the page to learn more about the project.";
const firstWord = "firstly,";
const secondWord = "on";

function randomChoice(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function weightedChoice(counts) {
  const words = [...counts.keys()];
  const weights = [...counts.values()];
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let randomWeight = Math.random() * total;

  for (let i = 0; i < words.length; i++) {
    randomWeight -= weights[i];
    if (randomWeight < 0) {
      return words[i];
    }
  }

  return words[words.length - 1];
}

function generate(model, context = [], length = 350) {
  if (lastGeneratedContext !== null) {
    context = lastGeneratedContext;
  }

  context = context.slice();

  if (model.size === 0 || length <= 0) {
    return "";
  }

  let contextKey = context.join("\u0000");
  if (!model.has(contextKey)) {
    contextKey = randomChoice([...model.keys()]);
    context = contextKey.split("\u0000");
  }

  let window = context;
  const out = [];

  for (let i = 0; i < length; i++) {
    const windowKey = window.join("\u0000");
    let counts = model.get(windowKey);

    if (!counts) {
      break;
    }

    const word = weightedChoice(counts);
    out.push(word);

    window = [...window, word].slice(-context.length);
  }

  if (out.length > 0) {
    lastGeneratedContext = out.slice(-context.length);
  } else {
    lastGeneratedContext = context;
  }

  return out.join(" ");
}

let stopGeneration = false;
const wordDelay = 250;

async function main() {
  const response = await fetch("corpus.txt");
  if (!response.ok) {
    throw new Error(`Failed to load corpus.txt: ${response.status}`);
  }

  const tokens = (await response.text()).toLowerCase().split(/\s+/);
  const model = train(tokens, 3);

  const textDiv = document.querySelector(".text");
  textDiv.textContent = firstWord + " " + secondWord + " ";

  const eulogy = generate(model, [firstWord, secondWord]).split(/\s+/);
  for (const word of eulogy) {
    await new Promise((resolve) => setTimeout(resolve, wordDelay));

    while (stopGeneration) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    textDiv.textContent += word + " ";
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", main);
} else {
  main();
}

function mouseIsPressed(event) {
  if (!event.target.closest(".click")) {
    stopGeneration = !stopGeneration;
    return;
  } else {
    document.querySelectorAll(".info").forEach((element) => {
      const isVisible = element.classList.toggle("display");
      element.style.display = isVisible ? "block" : "none";
    });
  }
}

document.addEventListener("click", mouseIsPressed);
