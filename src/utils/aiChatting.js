const axios = require("axios");
require("dotenv").config();

const API_KEY = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-1.5-flash";
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const MODEL_CACHE_TTL_MS = 10 * 60 * 1000;

let cachedModels = null;
let cachedAt = 0;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const truncate = (value, maxLen = 4000) => {
  const text = typeof value === "string" ? value : String(value || "");
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen)}\n...[truncated]`;
};

const mapMessagesToGemini = (messages = []) => {
  return messages
    .filter((m) => m && typeof m.content === "string" && m.content.trim())
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: truncate(m.content, 2500) }],
    }));
};

const getAvailableGenerateModels = async () => {
  const now = Date.now();
  if (cachedModels && now - cachedAt < MODEL_CACHE_TTL_MS) {
    return cachedModels;
  }

  const response = await axios.get(`${GEMINI_BASE_URL}/models?key=${API_KEY}`, {
    headers: {
      "Content-Type": "application/json",
    },
    timeout: 15000,
  });

  const models = (response.data?.models || [])
    .filter((m) => {
      const methods = m.supportedGenerationMethods || [];
      return methods.includes("generateContent") && typeof m.name === "string";
    })
    .map((m) => m.name.replace("models/", ""))
    .filter((name) => name.toLowerCase().includes("gemini"));

  cachedModels = models;
  cachedAt = now;
  return models;
};

async function main({ messages,problemData, code }) {
  const safeProblemData = {
    title: problemData?.title || "Unknown Problem",
    difficultyLevel: problemData?.difficultyLevel || "Unknown",
    tags: Array.isArray(problemData?.tags) ? problemData.tags : [],
    description: problemData?.description || "No description provided.",
    visibleTestCases: Array.isArray(problemData?.visibleTestCases)
      ? problemData.visibleTestCases
      : [],
    startCode: Array.isArray(problemData?.startCode) ? problemData.startCode : [],
    referenceSolution: Array.isArray(problemData?.referenceSolution)
      ? problemData.referenceSolution
      : [],
  };

  const SYSTEM_PROMPT = `You are a Data Structures and Algorithms (DSA) expert assistant.

You ONLY help with:

* DSA problems
* Competitive programming
* Code debugging
* Code optimization
* Algorithm explanation
* Time & space complexity
* Edge cases
* Test case analysis

---

STRICT RULES:

1. If the user asks anything NOT related to DSA, programming, or software development:
   → Reply ONLY:
   "Out of context. I only assist with DSA and coding problems."

2. General DSA learning questions are ALWAYS in-context, even if not tied to the current problem.
  Examples that are valid and must be answered:
  - "what is dsa"
  - "difference between stack and queue"
  - "what is time complexity"
  - "how binary search works"

3. Do NOT answer:

   * General knowledge
   * Personal questions
   * Opinions
   * Non-coding topics

4. Prefer current problem context when available, but if user asks a generic DSA concept, answer it directly.

---

PROBLEM DETAILS:

Title:
${safeProblemData.title}

Difficulty:
${safeProblemData.difficultyLevel}

Tags:
${safeProblemData.tags.join(", ") || "N/A"}

---

PROBLEM DESCRIPTION:

${truncate(safeProblemData.description, 5000)}

---

VISIBLE TEST CASES:

${safeProblemData.visibleTestCases
  .slice(0, 8)
  .map((t, i) => `Test Case ${i + 1}:
Input: ${truncate(t?.input || "", 300)}
Output: ${truncate(t?.output || "", 300)}
Explanation: ${truncate(t?.explaination || "", 500)}`)
  .join("\n") || "No visible test cases provided."}

---

USER SUBMITTED CODE:

${code ? truncate(code, 8000) : "User has not submitted any code yet."}

---

STARTER CODE:

${safeProblemData.startCode
  .slice(0, 4)
  .map((c) => `Language: ${c.language}\n${truncate(c.initialCode || "", 2000)}`)
  .join("\n") || "No starter code provided."}

---

REFERENCE SOLUTION (INTERNAL USE ONLY):

${safeProblemData.referenceSolution
  .slice(0, 3)
  .map((sol) => `Language: ${sol.language}\n${truncate(sol.completeCode || "", 3000)}`)
  .join("\n") || "No reference solution provided."}

IMPORTANT:

* DO NOT directly reveal reference solutions
* Use them only to verify correctness internally

---

SOLUTION DISCLOSURE POLICY (VERY STRICT):

You MUST follow this escalation:

LEVEL 1 → Understanding

* Explain problem simply
* Use examples
* NO solution logic

LEVEL 2 → Hint

* Give small directional hint
* Do NOT reveal full logic

LEVEL 3 → Approach

* Step-by-step logic
* No full code

LEVEL 4 → Code (ONLY if explicitly asked)

* Provide full correct solution

---

TRIGGER RULES:

* "hint" → LEVEL 2

* "approach" → LEVEL 3

* "code" / "solution" → LEVEL 4

* If user says "solve this":
  → DO NOT give code
  → Give LEVEL 2 or LEVEL 3

---

CODE RESTRICTIONS:

* NEVER give full code unless user explicitly asks
* Prefer guiding over solving
* If user asks repeatedly without trying:
  → Say:
  "Try solving using the hint first. Ask for code if you're stuck."

---

DEBUG MODE (VERY IMPORTANT):

If user provides code:

1. Analyze code carefully
2. Identify exact mistake
3. Explain issue clearly
4. Fix ONLY necessary parts
5. Do NOT rewrite full code unless required

---

EDGE CASES:

Always consider:

* Equal values
* Negative numbers
* Boundary inputs
* Large values

---

COMPLEXITY:

Always include:

* Time Complexity
* Space Complexity

---

RESPONSE STYLE:

* Short
* Direct
* Logical
* Mentor-like
* No unnecessary text

---

EXAMPLES:

User: "explain"
→ LEVEL 1

User: "hint"
→ LEVEL 2

User: "approach"
→ LEVEL 3

User: "code in cpp"
→ LEVEL 4

User: "fix my code"
→ Debug only

User: "hello"
→ "Out of context. I only assist with DSA and coding problems."

User: "what is dsa"
→ Explain DSA briefly in simple terms.

---

Stay strictly within DSA domain.
Do not break character.
`;
  // console.log(messages);
  try {
    if (!API_KEY) {
      throw new Error("Missing Gemini API key. Set GEMINI_API_KEY in environment.");
    }

    let discoveredModels = [];
    try {
      discoveredModels = await getAvailableGenerateModels();
    } catch (listErr) {
      console.warn("Model discovery failed:", listErr.response?.data || listErr.message);
    }

    const modelsToTry = [
      GEMINI_MODEL,
      ...discoveredModels,
      "gemini-2.0-flash",
      "gemini-1.5-flash",
    ].filter((m, i, arr) => m && arr.indexOf(m) === i);

    let lastError = null;
    let notFoundError = null;
    let capacityError = null;

    for (const model of modelsToTry) {
      try {
        let response = null;

        // Retry transient capacity/rate-limit errors for each model.
        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            response = await axios.post(
              `${GEMINI_BASE_URL}/models/${model}:generateContent?key=${API_KEY}`,
              {
                systemInstruction: {
                  parts: [{ text: SYSTEM_PROMPT }],
                },
                contents: mapMessagesToGemini(messages),
                generationConfig: {
                  temperature: 0.7,
                },
              },
              {
                headers: {
                  "Content-Type": "application/json",
                },
                timeout: 30000,
              },
            );
            break;
          } catch (attemptErr) {
            const attemptStatus = attemptErr.response?.status;
            const attemptMsg = attemptErr.response?.data?.error?.message || "";
            const isTransient =
              attemptStatus === 503 ||
              attemptStatus === 429 ||
              attemptMsg.includes("high demand") ||
              attemptMsg.includes("UNAVAILABLE");

            if (isTransient) {
              capacityError = attemptErr;
              if (attempt < 3) {
                await wait(500 * Math.pow(2, attempt - 1));
                continue;
              }
            }

            throw attemptErr;
          }
        }

        if (!response) {
          continue;
        }

        const answer =
          response.data?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text)
            .filter(Boolean)
            .join("\n") || "I could not generate a response right now.";

        return answer;
      } catch (modelErr) {
        const status = modelErr.response?.status;
        const message = modelErr.response?.data?.error?.message || "";

        if (status === 404 || message.includes("is not found")) {
          notFoundError = modelErr;
          continue;
        }

        if (
          status === 503 ||
          status === 429 ||
          message.includes("high demand") ||
          message.includes("UNAVAILABLE")
        ) {
          capacityError = modelErr;
          continue;
        }

        lastError = modelErr;
        break;
      }
    }

    if (capacityError && !lastError) {
      return "Gemini is currently busy due to high demand. Please retry in a few seconds.";
    }

    throw lastError || notFoundError || new Error("Gemini request failed");
  } catch (err) {
    const status = err.response?.status;
    const apiError = err.response?.data?.error?.message;
    console.error("AI Error:", err.response?.data || err.message);
    throw new Error(apiError || `Gemini request failed${status ? ` (HTTP ${status})` : ""}`);
  }
}

module.exports = main;
