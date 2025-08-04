// Use the global fetch (Node 18+)

const MODEL_NAME = 'llama3';
function getBaseUrl() {
  return process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
}

// robust helpers
function stripCodeFences(s) {
  let t = s.trim();
  // remove ```json ... ``` or ``` ... ```
  t = t.replace(/^```(?:json)?\s*/i, '');
  t = t.replace(/```$/i, '');
  return t.trim();
}
function sliceToArray(s) {
  const start = s.indexOf('[');
  const end = s.lastIndexOf(']');
  if (start !== -1 && end !== -1 && end > start) return s.slice(start, end + 1);
  return s; // fallthrough; let JSON.parse throw and we handle the error
}

export async function generateQuestions(subjectName, count = 5) {
  // TIP: if you're on CPU, consider 3 instead of 5 to keep latency reasonable
  const n = Math.max(1, Math.min(5, count));

  const system =
`You are a strict JSON generator. Output ONLY a JSON array of ${n} objects.
Each object MUST have exactly these fields:
- "question": string
- "options": array of exactly 4 strings
- "correctAnswer": string and MUST be one of "options"
No markdown, no prose, no extra fields, no trailing commas.`;

  const user =
`Subject: ${subjectName}
Return a pure JSON array. Example of one element (do NOT include comments):
[{"question":"...","options":["A","B","C","D"],"correctAnswer":"A"}]
Now return ${n} such objects in ONE array. Keep the text concise.`;

  // Long timeout controller (120s)
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120000);

  try {
    const response = await fetch(`${getBaseUrl()}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user }
        ],
        stream: false,
        format: 'json',
        // Keep model hot, reduce verbosity & upper bound output size
        keep_alive: '5m',
        options: {
          temperature: 0.2,
          top_p: 0.9,
          num_predict: 700  // enough for 5 concise MCQs; lower if still slow
        }
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Failed to generate questions: ${response.status} ${await response.text()}`);
    }

    const data = await response.json();
    let text = String(data?.message?.content ?? data?.response ?? '').trim();

    // Normalize common issues
    text = stripCodeFences(text);
    text = sliceToArray(text);

    let arr = JSON.parse(text);

    // Sometimes a model returns a stringified object as an element; fix it
    arr = arr.map((el) => {
      if (typeof el === 'string' && el.trim().startsWith('{') && el.trim().endsWith('}')) {
        try { return JSON.parse(el); } catch { /* keep as-is */ }
      }
      return el;
    });

    // Validate schema
    arr.forEach((q, i) => {
      if (typeof q?.question !== 'string') throw new Error(`Q${i} missing question string`);
      if (!Array.isArray(q?.options) || q.options.length !== 4 || q.options.some(o => typeof o !== 'string')) {
        throw new Error(`Q${i} options must be an array of 4 strings`);
      }
      if (typeof q?.correctAnswer !== 'string' || !q.options.includes(q.correctAnswer)) {
        throw new Error(`Q${i} correctAnswer must be one of options`);
      }
    });

    return arr;
  } catch (err) {
    // Fallback: try /api/generate once with a compact prompt
    const fallbackPrompt =
`Return ONLY JSON. Array of ${n} items. Each item: {"question":string,"options":[4 strings],"correctAnswer":string from options}.
Subject: ${subjectName}. No prose.`;

    const res2 = await fetch(`${getBaseUrl()}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL_NAME,
        prompt: fallbackPrompt,
        stream: false,
        format: 'json',
        keep_alive: '5m',
        options: { temperature: 0.2, num_predict: 700 }
      })
    });

    if (!res2.ok) throw new Error(`Fallback failed: ${res2.status} ${await res2.text()}`);

    const d2 = await res2.json();
    let t2 = String(d2?.response ?? '').trim();
    t2 = stripCodeFences(t2);
    t2 = sliceToArray(t2);

    let arr2 = JSON.parse(t2);
    arr2 = arr2.map((el) => {
      if (typeof el === 'string' && el.trim().startsWith('{') && el.trim().endsWith('}')) {
        try { return JSON.parse(el); } catch {}
      }
      return el;
    });

    arr2.forEach((q, i) => {
      if (typeof q?.question !== 'string') throw new Error(`Q${i} missing question string`);
      if (!Array.isArray(q?.options) || q.options.length !== 4) throw new Error(`Q${i} options must be array of 4`);
      if (typeof q?.correctAnswer !== 'string' || !q.options.includes(q.correctAnswer)) {
        throw new Error(`Q${i} correctAnswer must be in options`);
      }
    });

    return arr2;
  } finally {
    clearTimeout(timer);
  }
}

export async function evaluateAnswer({ question, correctAnswer, userAnswer }) {
  const prompt = `You are an exam grader.
Question: ${question}
Correct answer: ${correctAnswer}
User answer: ${userAnswer}
Assign a score 1-5 (5 if exact match, 1 if wrong). Respond with only the integer.`;

  const response = await fetch(`${getBaseUrl()}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL_NAME, prompt, stream: false })
  });

  if (!response.ok) throw new Error(`Failed to evaluate answer: ${response.status} ${await response.text()}`);

  const data = await response.json();
  const m = String(data.response ?? '').trim().match(/\d+/);
  const score = m ? Math.max(1, Math.min(5, parseInt(m[0], 10))) : 1;
  return score;
}
