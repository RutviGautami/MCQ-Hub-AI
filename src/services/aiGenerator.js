/**
 * Dynamic AI MCQ Generator Engine for MCQ Hub AI.
 * Uses Few-Shot In-Context Learning for Cloud LLMs (Gemini, OpenAI, Pollinations)
 * and a Content-Driven Semantic Fact Extractor for offline/fallback generation.
 * Ensures options are always shuffled and evenly distributed across A, B, C, and D.
 */

/**
 * Universal MCQ Generator Entrypoint.
 */
export async function generateMCQs({ documentText, docTitle, settings, apiKey, openAiApiKey, aiProvider = 'gemini', deepModel = 'gemini-1.5-flash' }) {
  const { selectedTopics = [] } = settings;

  const extractedTopics = extractDynamicTopicsFromPpt(documentText, docTitle);
  const targetTopics = selectedTopics.length > 0 ? selectedTopics : extractedTopics;

  // 1. User provided OpenAI ChatGPT API Key
  if (aiProvider === 'openai' && openAiApiKey && openAiApiKey.trim().length > 10) {
    try {
      return await generateMcqsWithOpenAI(documentText, docTitle, targetTopics, settings, openAiApiKey.trim(), deepModel);
    } catch (err) {
      console.warn('OpenAI API call failed, using Free Public AI:', err);
      return await generateMcqsWithFreePublicAI(documentText, docTitle, targetTopics, settings, deepModel);
    }
  }

  // 2. User provided Google Gemini API Key
  if ((aiProvider === 'gemini' || apiKey) && apiKey && apiKey.trim().length > 10) {
    try {
      return await generateMcqsWithGemini(documentText, docTitle, targetTopics, settings, apiKey.trim(), deepModel);
    } catch (err) {
      console.warn('Gemini API call failed, using Free Public AI:', err);
      return await generateMcqsWithFreePublicAI(documentText, docTitle, targetTopics, settings, deepModel);
    }
  }

  // 3. Zero API Key provided: Use Free Public AI Endpoint / Content-Driven NLP Engine
  return await generateMcqsWithFreePublicAI(documentText, docTitle, targetTopics, settings, deepModel);
}

/**
 * System Prompt enforcing varied correctAnswer indices and real concept questions.
 */
function buildGoldStandardSystemPrompt(questionCount, targetTopics, difficulty, customPrompt) {
  const topicsStr = targetTopics.length > 0 ? targetTopics.join(', ') : 'All key concepts in presentation';

  return `You are a Senior University Exam Controller & Professor.
Analyze the uploaded study material and generate exactly ${questionCount} meaningful multiple choice questions (MCQs) for a university examination.

Target Topics: ${topicsStr}
Target Difficulty: ${difficulty}
${customPrompt ? `User Custom Instructions: ${customPrompt}` : ''}

CRITICAL RULES:
1. **Slide/Section Citation**: Set "slideRef" to the actual section or slide title (e.g. "Title: Client-Server Architecture"), NOT generic "Slide 1" or "Page 1".
2. **Meaningful & Grounded Questions**: Every question and every option MUST be directly grounded in the actual concepts, definitions, mechanisms, formulas, or examples in the uploaded text. Never invent unrelated generic facts.
3. **Scenario, Mechanism & Application Questions**: Test conceptual understanding, cause-and-effect, comparisons, edge cases, and output/trace interpretation rather than trivial word matching.
4. **Even Answer Distribution**: Distribute "correctAnswer" evenly across 0 (A), 1 (B), 2 (C), and 3 (D). Do NOT put the correct answer at index 0 repeatedly.
5. **Plausible Distractors**: All 4 options must be roughly similar in length, tone, and technical specificity so the correct answer is not obvious.

OPTION & EXPLANATION FORMATTING:
- Options A, B, C, D must be concise, sharp, mutually exclusive, and domain-accurate.
- NEVER include meta-phrases like "In the study material under unit 2..." or "According to slide 3..." inside the question text.
- Provide a clear explanation and distractor analysis keyed by "0", "1", "2", "3".

OUTPUT JSON FORMAT (JSON ARRAY ONLY):
[
  {
    "id": 1,
    "question": "Question text...",
    "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
    "correctAnswer": 2,
    "explanation": "Detailed step-by-step explanation...",
    "distractorAnalysis": { "0": "Why A is incorrect...", "1": "Why B is incorrect...", "3": "Why D is incorrect..." },
    "difficulty": "${difficulty}",
    "topic": "Topic Name",
    "slideRef": "Title: Section Title"
  }
]`;
}

/**
 * Robustly extracts a JSON array of questions from LLM text output.
 */
function extractJsonArray(rawText) {
  let cleaned = (rawText || '').trim();
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenced) cleaned = fenced[1].trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed.questions)) return parsed.questions;
  } catch {
    // Try extracting the outermost [...] array
    const start = cleaned.indexOf('[');
    const end = cleaned.lastIndexOf(']');
    if (start !== -1 && end > start) {
      const sliced = cleaned.slice(start, end + 1);
      const parsed = JSON.parse(sliced);
      if (Array.isArray(parsed)) return parsed;
    }
  }
  throw new Error('Could not parse JSON array from AI response.');
}

/**
 * Shuffles the 4 options of an MCQ and remaps correctAnswer and distractorAnalysis keys.
 * Guarantees balanced distribution across 0, 1, 2, 3 (never always Option A).
 */
function shuffleQuestionOptions(q, targetCorrectSlot = null) {
  const options = Array.isArray(q.options) && q.options.length === 4
    ? [...q.options]
    : ['Option A', 'Option B', 'Option C', 'Option D'];

  const origCorrect = typeof q.correctAnswer === 'number' && q.correctAnswer >= 0 && q.correctAnswer < 4
    ? q.correctAnswer
    : 0;
  const origDistractors = q.distractorAnalysis || {};

  // Build indexed items preserving each option's original distractor explanation
  const items = options.map((text, idx) => ({
    text,
    isCorrect: idx === origCorrect,
    whyWrong: origDistractors[String(idx)] || ''
  }));

  // Separate correct item and wrong items, shuffle wrong items, then place correct item
  const correctItem = items.find(i => i.isCorrect) || items[0];
  const wrongItems = items.filter(i => i !== correctItem);

  for (let i = wrongItems.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [wrongItems[i], wrongItems[j]] = [wrongItems[j], wrongItems[i]];
  }

  const slot = targetCorrectSlot !== null && targetCorrectSlot >= 0 && targetCorrectSlot < 4
    ? targetCorrectSlot
    : Math.floor(Math.random() * 4);

  const reordered = [];
  let wrongCursor = 0;
  for (let i = 0; i < 4; i++) {
    if (i === slot) {
      reordered.push(correctItem);
    } else {
      reordered.push(wrongItems[wrongCursor++]);
    }
  }

  const newDistractorAnalysis = {};
  reordered.forEach((item, newIdx) => {
    if (!item.isCorrect && item.whyWrong) {
      newDistractorAnalysis[String(newIdx)] = item.whyWrong;
    }
  });

  return {
    ...q,
    options: reordered.map(item => item.text),
    correctAnswer: slot,
    distractorAnalysis: newDistractorAnalysis
  };
}

/**
 * Generates a balanced shuffled sequence of target slots (0, 1, 2, 3) for N questions
 * so A, B, C, D appear roughly equally and never default to all A.
 */
function buildBalancedSlots(count) {
  const slots = [];
  while (slots.length < count) {
    const block = [0, 1, 2, 3];
    for (let i = block.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [block[i], block[j]] = [block[j], block[i]];
    }
    // Avoid same slot twice in a row across block boundaries
    if (slots.length > 0 && block[0] === slots[slots.length - 1]) {
      [block[0], block[1]] = [block[1], block[0]];
    }
    slots.push(...block);
  }
  return slots.slice(0, count);
}

/**
 * Generates dynamic MCQs via Google Gemini API.
 */
export async function generateMcqsWithGemini(documentText, docTitle, targetTopics, settings, apiKey, modelName = 'gemini-1.5-flash') {
  const { questionCount = 10, difficulty = 'Medium', customPrompt = '' } = settings;

  const systemPrompt = buildGoldStandardSystemPrompt(questionCount, targetTopics, difficulty, customPrompt);
  const userPrompt = `Presentation Title: ${docTitle}\n\nStudy Material Content:\n${documentText.slice(0, 18000)}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName || 'gemini-1.5-flash'}:generateContent?key=${apiKey}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: systemPrompt }, { text: userPrompt }] }],
      generationConfig: { temperature: 0.35, topP: 0.95, maxOutputTokens: 8192 }
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `HTTP ${response.status}: Gemini API request failed`);
  }

  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const questions = extractJsonArray(rawText);

  return {
    questions: formatQuestionsArray(questions, difficulty, targetTopics, docTitle, `Google Gemini (${modelName})`),
    engine: `Google Gemini (${modelName})`,
    generatedAt: new Date().toISOString()
  };
}

/**
 * Generates dynamic MCQs via OpenAI ChatGPT API.
 */
export async function generateMcqsWithOpenAI(documentText, docTitle, targetTopics, settings, openAiApiKey, modelName = 'gpt-4o-mini') {
  const { questionCount = 10, difficulty = 'Medium', customPrompt = '' } = settings;

  const systemPrompt = buildGoldStandardSystemPrompt(questionCount, targetTopics, difficulty, customPrompt);

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${openAiApiKey}`
    },
    body: JSON.stringify({
      model: modelName || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Presentation Title: ${docTitle}\n\nStudy Material Content:\n${documentText.slice(0, 16000)}` }
      ],
      temperature: 0.35
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `HTTP ${response.status}: OpenAI API request failed`);
  }

  const data = await response.json();
  const rawText = data.choices?.[0]?.message?.content || '';
  const questions = extractJsonArray(rawText);

  return {
    questions: formatQuestionsArray(questions, difficulty, targetTopics, docTitle, `OpenAI ChatGPT (${modelName})`),
    engine: `OpenAI ChatGPT (${modelName})`,
    generatedAt: new Date().toISOString()
  };
}

/**
 * Generates dynamic MCQs via Free Serverless AI Endpoint, with Content-Driven NLP fallback.
 */
export async function generateMcqsWithFreePublicAI(documentText, docTitle, targetTopics, settings) {
  const { questionCount = 10, difficulty = 'Medium', customPrompt = '' } = settings;

  const systemPrompt = buildGoldStandardSystemPrompt(questionCount, targetTopics, difficulty, customPrompt);
  const userPrompt = `Presentation Title: ${docTitle}\n\nStudy Material Content:\n${documentText.slice(0, 10000)}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 16000);

    const response = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        model: 'openai',
        jsonMode: true,
        seed: Math.floor(Math.random() * 100000)
      })
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const rawText = await response.text();
      const questions = extractJsonArray(rawText);
      if (Array.isArray(questions) && questions.length > 0) {
        return {
          questions: formatQuestionsArray(questions, difficulty, targetTopics, docTitle, 'Generative AI Model'),
          engine: 'Generative AI Model',
          generatedAt: new Date().toISOString()
        };
      }
    }
  } catch (err) {
    console.warn('Serverless AI call failed, using Content-Driven NLP Engine:', err);
  }

  const fallback = generateDynamicMcqsFromPptText(documentText, docTitle, targetTopics, settings);
  fallback.engineNotice = 'Generated from your document facts via Smart NLP Engine. (Add a Gemini or OpenAI API Key for Cloud LLM mode)';
  return fallback;
}

/**
 * Content-Driven Semantic NLP MCQ Generator.
 * Extracts real definitions, key terms, mechanisms, and factual statements directly
 * from the uploaded PDF/PPTX text and generates grounded questions with shuffled options.
 */
export function generateDynamicMcqsFromPptText(documentText, docTitle, targetTopics, settings = {}) {
  const { questionCount = 10, difficulty = 'Medium' } = settings;

  const facts = extractStructuredFacts(documentText, docTitle, targetTopics);
  const keyTermsPool = extractKeyTermsPool(facts, documentText);
  const balancedSlots = buildBalancedSlots(questionCount);

  const questions = [];
  const usedPrompts = new Set();

  // Helper to pick 3 distinct distractor strings that don't match the answer
  const pickDistractors = (correctText, pool, minLen = 3) => {
    const normCorrect = correctText.toLowerCase().trim();
    const candidates = pool.filter(p => {
      const n = p.toLowerCase().trim();
      return n.length >= minLen && n !== normCorrect && !normCorrect.includes(n) && !n.includes(normCorrect);
    });
    // Shuffle candidates
    const copy = [...candidates];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    const unique = [];
    const seen = new Set();
    for (const c of copy) {
      const key = c.toLowerCase().trim();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(c);
      }
      if (unique.length === 3) break;
    }
    return unique;
  };

  // Shuffle facts order slightly for variety across regenerations, while keeping coverage
  const orderedFacts = [...facts];
  for (let i = orderedFacts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [orderedFacts[i], orderedFacts[j]] = [orderedFacts[j], orderedFacts[i]];
  }

  for (let idx = 0; idx < orderedFacts.length && questions.length < questionCount; idx++) {
    const fact = orderedFacts[idx];
    const slot = balancedSlots[questions.length];
    const titleName = `Title: ${fact.topic}`;

    let qObj = null;

    // Strategy A: Definition / Relationship Question ("What accurately describes <subject>?")
    if (fact.type === 'definition' && fact.subject && fact.predicate) {
      const promptKey = `def:${fact.subject.toLowerCase()}`;
      if (!usedPrompts.has(promptKey)) {
        const otherPredicates = facts
          .filter(f => f !== fact && f.predicate && f.predicate.length > 15)
          .map(f => capitalizeFirst(f.predicate));
        const distractors = pickDistractors(fact.predicate, otherPredicates, 12);

        if (distractors.length === 3) {
          usedPrompts.add(promptKey);
          const correctOpt = capitalizeFirst(fact.predicate);
          qObj = {
            id: questions.length + 1,
            question: `Which of the following accurately describes ${fact.subject}?`,
            options: [correctOpt, ...distractors],
            correctAnswer: 0,
            explanation: `From ${fact.topic}: ${fact.raw}`,
            distractorAnalysis: {
              '1': `This describes a different concept in the material, not ${fact.subject}.`,
              '2': `This applies to another component rather than ${fact.subject}.`,
              '3': `This does not match the definition of ${fact.subject} in the material.`
            },
            difficulty,
            topic: fact.topic,
            slideRef: titleName,
            sourceType: 'Smart NLP Engine',
            sourceName: 'Document Fact Extractor'
          };
        }
      }
    }

    // Strategy B: Concept Identification ("Which term/concept corresponds to <predicate>?")
    if (!qObj && fact.type === 'definition' && fact.subject && fact.predicate && fact.subject.length <= 48) {
      const promptKey = `id:${fact.predicate.slice(0, 40).toLowerCase()}`;
      if (!usedPrompts.has(promptKey)) {
        const otherSubjects = [
          ...facts.filter(f => f !== fact && f.subject).map(f => f.subject),
          ...keyTermsPool
        ];
        const distractors = pickDistractors(fact.subject, otherSubjects, 2);

        if (distractors.length === 3) {
          usedPrompts.add(promptKey);
          qObj = {
            id: questions.length + 1,
            question: `Which concept or component is characterized by: "${fact.predicate}"?`,
            options: [fact.subject, ...distractors],
            correctAnswer: 0,
            explanation: `${fact.subject} fits this description: ${fact.raw}`,
            distractorAnalysis: {
              '1': `${distractors[0]} has a different role in the material.`,
              '2': `${distractors[1]} does not correspond to this description.`,
              '3': `${distractors[2]} refers to a separate concept.`
            },
            difficulty,
            topic: fact.topic,
            slideRef: titleName,
            sourceType: 'Smart NLP Engine',
            sourceName: 'Document Fact Extractor'
          };
        }
      }
    }

    // Strategy C: Key-Term Cloze (Mask a real technical term or numeric value in a sentence)
    if (!qObj && fact.clozeTerm && fact.clozeSentence) {
      const promptKey = `cloze:${fact.clozeSentence.slice(0, 45).toLowerCase()}`;
      if (!usedPrompts.has(promptKey)) {
        const distractors = pickDistractors(fact.clozeTerm, keyTermsPool, 2);
        if (distractors.length === 3) {
          usedPrompts.add(promptKey);
          qObj = {
            id: questions.length + 1,
            question: `Complete the following technical statement from ${fact.topic}:\n"${fact.clozeSentence}"`,
            options: [fact.clozeTerm, ...distractors],
            correctAnswer: 0,
            explanation: `The missing term is "${fact.clozeTerm}". Full statement: ${fact.raw}`,
            distractorAnalysis: {
              '1': `"${distractors[0]}" does not fit the technical context of this statement.`,
              '2': `"${distractors[1]}" refers to a different concept in the document.`,
              '3': `"${distractors[2]}" is incorrect for this specific mechanism.`
            },
            difficulty,
            topic: fact.topic,
            slideRef: titleName,
            sourceType: 'Smart NLP Engine',
            sourceName: 'Document Fact Extractor'
          };
        }
      }
    }

    // Strategy D: True Statement Verification (1 real statement vs 3 cross-swapped/mutated statements)
    if (!qObj && fact.raw.length >= 40 && fact.raw.length <= 210) {
      const promptKey = `true:${fact.raw.slice(0, 45).toLowerCase()}`;
      if (!usedPrompts.has(promptKey)) {
        const falseStatements = buildPlausibleFalseStatements(fact, orderedFacts);
        if (falseStatements.length === 3) {
          usedPrompts.add(promptKey);
          qObj = {
            id: questions.length + 1,
            question: `Which of the following statements about ${fact.topic} is TRUE?`,
            options: [fact.raw, ...falseStatements],
            correctAnswer: 0,
            explanation: `Verified directly from ${fact.topic}: ${fact.raw}`,
            distractorAnalysis: {
              '1': `This statement alters or mismatches the facts stated in the material.`,
              '2': `This reverses or contradicts the documented behavior.`,
              '3': `This swaps attributes from different concepts.`
            },
            difficulty,
            topic: fact.topic,
            slideRef: titleName,
            sourceType: 'Smart NLP Engine',
            sourceName: 'Document Fact Extractor'
          };
        }
      }
    }

    if (qObj) {
      questions.push(shuffleQuestionOptions(qObj, slot));
    }
  }

  // Fallback pass if document is very short: use remaining sentences with cloze/true-statement
  if (questions.length < questionCount) {
    const sentences = extractAllCleanSentences(documentText);
    for (let i = 0; i < sentences.length && questions.length < questionCount; i++) {
      const s = sentences[i];
      const promptKey = `true:${s.slice(0, 45).toLowerCase()}`;
      if (usedPrompts.has(promptKey) || s.length < 35) continue;

      const slot = balancedSlots[questions.length];
      const topic = targetTopics[questions.length % Math.max(1, targetTopics.length)] || docTitle || 'Core Concept';
      const falseStatements = buildPlausibleFalseStatements({ raw: s, topic, subject: '', predicate: '' }, orderedFacts);
      if (falseStatements.length === 3) {
        usedPrompts.add(promptKey);
        const qObj = {
          id: questions.length + 1,
          question: `Which statement accurately reflects ${topic}?`,
          options: [s, ...falseStatements],
          correctAnswer: 0,
          explanation: `From the study material (${topic}): ${s}`,
          distractorAnalysis: {
            '1': 'This alters key qualifiers from the source statement.',
            '2': 'This reverses the relationship described in the material.',
            '3': 'This combines mismatched concepts.'
          },
          difficulty,
          topic,
          slideRef: `Title: ${topic}`,
          sourceType: 'Smart NLP Engine',
          sourceName: 'Document Fact Extractor'
        };
        questions.push(shuffleQuestionOptions(qObj, slot));
      }
    }
  }

  return {
    questions: questions.slice(0, questionCount),
    engine: 'Smart NLP Engine',
    generatedAt: new Date().toISOString()
  };
}

/**
 * Extracts structured facts (definitions, relationships, cloze candidates) from PDF/PPTX text.
 */
function extractStructuredFacts(documentText, docTitle, targetTopics) {
  const chunks = parsePptSlideChunks(documentText, docTitle);
  const facts = [];

  chunks.forEach((chunk, chunkIdx) => {
    const topic = cleanTopicName(chunk.topicName, targetTopics[chunkIdx % Math.max(1, targetTopics.length)] || docTitle);
    const sentences = splitIntoSentences(chunk.text);

    sentences.forEach(raw => {
      if (raw.length < 28 || raw.length > 230) return;
      if (/^(page|slide)\s*\d+$/i.test(raw)) return;

      // 1. Colon definition: "Term: Explanation..."
      const colonMatch = raw.match(/^([A-Za-z0-9\s\-/()]{3,45}):\s+(.{15,190})$/);
      if (colonMatch) {
        facts.push({
          type: 'definition',
          topic,
          subject: colonMatch[1].trim(),
          predicate: colonMatch[2].trim().replace(/\.$/, ''),
          raw,
          ...buildClozeCandidate(raw)
        });
        return;
      }

      // 2. Copula / verb definition: "<Subject> is/are/refers to/uses/provides/enables <Predicate>"
      const verbMatch = raw.match(/^([A-Z][A-Za-z0-9\s\-/()]{2,42}?)\s+(is|are|refers to|means|stands for|uses|provides|enables|ensures|prevents|requires|consists of|stores|handles)\s+(.{15,170})$/);
      if (verbMatch) {
        const subject = verbMatch[1].trim();
        const verb = verbMatch[2].trim();
        const rest = verbMatch[3].trim().replace(/\.$/, '');
        if (!/^(it|this|that|they|these|those|there|here|which)$/i.test(subject)) {
          facts.push({
            type: 'definition',
            topic,
            subject,
            predicate: `${verb} ${rest}`,
            raw,
            ...buildClozeCandidate(raw)
          });
          return;
        }
      }

      // 3. General factual sentence with cloze potential
      facts.push({
        type: 'fact',
        topic,
        subject: '',
        predicate: '',
        raw,
        ...buildClozeCandidate(raw)
      });
    });
  });

  return facts;
}

/**
 * Picks a meaningful technical term, acronym, or number inside a sentence to blank out.
 */
function buildClozeCandidate(sentence) {
  // Prefer acronyms (TCP, HTTP, SQL, ACID), capitalized technical terms, or numbers with units
  const candidates = [];
  const words = sentence.split(/\s+/);
  if (words.length < 7) {
    return { clozeTerm: null, clozeSentence: null };
  }
  const stopWords = new Set(['The', 'This', 'That', 'These', 'Those', 'When', 'Where', 'Which', 'While', 'With', 'From', 'Into', 'Each', 'Such', 'Most', 'Some', 'Many', 'All', 'Both', 'Only']);

  words.forEach((w, idx) => {
    const clean = w.replace(/^[^A-Za-z0-9%]+|[^A-Za-z0-9%]+$/g, '');
    if (clean.length < 2 || clean.length > 26) return;
    if (idx === 0 && stopWords.has(clean)) return;

    const isAcronym = /^[A-Z]{2,8}s?$/.test(clean);
    const isNumberUnit = /^\d+(?:\.\d+)?[%a-zA-Z]*$/.test(clean);
    const isProperTech = idx > 0 && /^[A-Z][a-zA-Z0-9-]{3,}$/.test(clean) && !stopWords.has(clean);

    if (isAcronym || isNumberUnit || isProperTech) {
      candidates.push({ term: clean, idx, score: isAcronym ? 3 : isProperTech ? 2 : 1 });
    }
  });

  if (candidates.length === 0) {
    return { clozeTerm: null, clozeSentence: null };
  }

  candidates.sort((a, b) => b.score - a.score);
  const chosen = candidates[0];
  const maskedWords = [...words];
  maskedWords[chosen.idx] = maskedWords[chosen.idx].replace(chosen.term, '______');

  return {
    clozeTerm: chosen.term,
    clozeSentence: maskedWords.join(' ')
  };
}

/**
 * Collects unique technical terms and concepts from the document for use as distractors.
 */
function extractKeyTermsPool(facts, documentText) {
  const terms = new Set();
  const cleanDoc = documentText
    .split('\n')
    .map(l => l.trim())
    .filter(l => l && !isAcademicMetadataNoise(l))
    .join('\n');
  const sanitized = sanitizeStudyText(cleanDoc);

  facts.forEach(f => {
    if (f.subject && f.subject.length >= 2 && f.subject.length <= 40 && !/\n/.test(f.subject)) terms.add(f.subject);
    if (f.clozeTerm && !/\n/.test(f.clozeTerm)) terms.add(f.clozeTerm);
  });

  const acronymMatches = sanitized.match(/\b[A-Z]{2,8}\b/g) || [];
  acronymMatches.forEach(a => {
    if (!['PDF', 'PPT', 'PPTX', 'PAGE', 'SLIDE', 'TITLE', 'CSE', 'PROF'].includes(a)) {
      terms.add(a);
    }
  });

  const capPhraseMatches = sanitized.match(/\b[A-Z][a-z]+(?: [A-Z][a-z]+){0,2}\b/g) || [];
  capPhraseMatches.slice(0, 60).forEach(p => {
    if (p.length >= 4 && p.length <= 36 && !/\n/.test(p) && !isAcademicMetadataNoise(p) && !/^(Page|Slide|Title|Unit|Chapter|Section)\b/i.test(p)) {
      terms.add(p);
    }
  });

  return Array.from(terms);
}

/**
 * Generates 3 plausible false statements from a real fact by swapping subjects or flipping qualifiers.
 */
function buildPlausibleFalseStatements(fact, allFacts) {
  const falses = [];
  const raw = fact.raw;

  // 1. Cross-swap subject + predicate with another fact if available
  const otherDefs = allFacts.filter(f => f !== fact && f.subject && f.predicate && f.subject !== fact.subject);
  if (fact.subject && fact.predicate && otherDefs.length > 0) {
    for (let i = 0; i < Math.min(2, otherDefs.length); i++) {
      falses.push(`${fact.subject} ${otherDefs[i].predicate}.`);
    }
  }

  // 2. Negate / invert a key verb or qualifier in the sentence
  const inversions = [
    [/\bincreases\b/i, 'decreases'],
    [/\bdecreases\b/i, 'increases'],
    [/\brequires\b/i, 'eliminates the need for'],
    [/\ballows\b/i, 'prevents'],
    [/\bprevents\b/i, 'forces'],
    [/\bensures\b/i, 'bypasses'],
    [/\breliable\b/i, 'unreliable'],
    [/\bsynchronous\b/i, 'asynchronous'],
    [/\basynchronous\b/i, 'synchronous'],
    [/\bstateless\b/i, 'stateful'],
    [/\bstateful\b/i, 'stateless'],
    [/\bimplicit\b/i, 'explicit'],
    [/\bexplicit\b/i, 'implicit'],
    [/\bsingle\b/i, 'multiple'],
    [/\bmultiple\b/i, 'single'],
    [/\bbefore\b/i, 'after'],
    [/\bafter\b/i, 'before'],
    [/\bcommit\b/i, 'rollback'],
    [/\brollback\b/i, 'commit'],
    [/\bstatic\b/i, 'dynamic'],
    [/\bdynamic\b/i, 'static'],
    [/\blocal\b/i, 'global'],
    [/\bglobal\b/i, 'local'],
    [/\bclient\b/i, 'kernel'],
    [/\bprimary\b/i, 'deprecated'],
    [/\bis\b/, 'is never'],
    [/\bare\b/, 'are never'],
    [/\bcan\b/, 'cannot']
  ];

  for (const [regex, replacement] of inversions) {
    if (falses.length >= 3) break;
    if (regex.test(raw)) {
      const mutated = raw.replace(regex, replacement);
      if (mutated !== raw && !falses.includes(mutated)) {
        falses.push(mutated);
      }
    }
  }

  // 3. Cross-swap with remaining facts if still < 3
  for (let i = 0; i < otherDefs.length && falses.length < 3; i++) {
    const candidate = `${otherDefs[i].subject} ${fact.predicate || 'is completely unrelated to ' + fact.topic}.`;
    if (!falses.includes(candidate)) {
      falses.push(candidate);
    }
  }

  return falses.slice(0, 3);
}

function isAcademicMetadataNoise(str) {
  if (!str) return true;
  if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(str)) return true;
  if (/\+?\d{2}[\s-]?\d{4,5}[\s-]?\d{4,5}/.test(str)) return true;
  if (/#?\b\d{4}[A-Z]{2,4}\d{2,4}\b/.test(str)) return true;
  if (/\b(Prof\.|Asst\.?\s*Prof\.|Dr\.|Department of|Engineering Department|CSE Department|Darshan University|Prepared by|Presented by|Thank You)\b/i.test(str)) return true;
  if (/^(Unit|Chapter|Module|Lecture|Part)\s*[-–:]?\s*\d+\b/i.test(str) && str.split(/\s+/).length <= 10 && !str.includes(':')) return true;
  return false;
}

function sanitizeStudyText(text) {
  return (text || '')
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, ' ')
    .replace(/\+\d{1,3}\s*[-–]?\s*\d{4,5}\s*[-–]?\s*\d{4,5}/g, ' ')
    .replace(/#?\b\d{4}[A-Z]{2,4}\d{2,4}\b/g, ' ')
    .replace(/\b(?:Prof\.|Asst\.?\s*Prof\.|Dr\.)\s+[A-Z][a-zA-Z.\s]{2,40}/g, ' ')
    .replace(/\([^)]*Department[^)]*\)/gi, ' ')
    .replace(/\b(?:Computer Engineering Department|CSE Department|IT Department|Darshan University)\b/gi, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function splitIntoSentences(text) {
  return sanitizeStudyText(text)
    .replace(/([•●▪◦‣]|\s-\s)/g, '. ')
    .split(/(?<=[.!?])\s+|\n+/)
    .map(s => s.replace(/^[\s•●▪◦‣\-*]+/, '').trim())
    .filter(s => s.length > 25 && !isAcademicMetadataNoise(s));
}

function extractAllCleanSentences(text) {
  return splitIntoSentences(text).filter(s => s.length >= 35 && s.length <= 220);
}

function cleanTopicName(rawTopic, fallback) {
  const cleaned = (rawTopic || '')
    .replace(/^(Slide|Page)\s*\d+:?\s*/i, '')
    .replace(/^unit\s*\d+(\(\d+\))?:?\s*/i, '')
    .trim();
  return cleaned.length > 2 ? cleaned : (fallback || 'Core Concept');
}

function capitalizeFirst(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function parsePptSlideChunks(documentText, docTitle) {
  const lines = documentText
    .split('\n')
    .map(l => l.trim())
    .filter(l => l && !isAcademicMetadataNoise(l));
  const chunks = [];
  let currentSlideRef = docTitle || 'Overview';
  let currentTopicName = docTitle || 'Core Concept';
  let needsSlideTitle = false;
  let currentLines = [];

  for (const line of lines) {
    if (line.startsWith('[') && line.endsWith(']')) {
      if (currentLines.length > 0) {
        chunks.push({ slideRef: currentSlideRef, topicName: currentTopicName, text: currentLines.join('\n'), lines: [...currentLines] });
        currentLines = [];
      }
      const rawHeading = line.replace(/^\[|\]$/g, '').trim();
      const cleanedHeading = rawHeading.replace(/^(Slide|Page)\s*\d+:?\s*/i, '').trim();
      currentSlideRef = cleanedHeading || rawHeading;
      if (cleanedHeading) {
        currentTopicName = cleanedHeading;
        needsSlideTitle = false;
      } else {
        currentTopicName = docTitle || 'Core Concept';
        needsSlideTitle = true;
      }
    } else if (needsSlideTitle && line.length >= 4 && line.length <= 60 && !/[.?!]$/.test(line)) {
      currentTopicName = line.replace(/^#+\s*|:$/g, '').trim();
      needsSlideTitle = false;
      currentLines.push(line);
    } else if (line.endsWith(':') || line.startsWith('#')) {
      const heading = line.replace(/^#+\s*|:$/g, '').trim();
      if (heading.length > 3 && heading.length < 55) currentTopicName = heading;
      currentLines.push(line);
    } else {
      needsSlideTitle = false;
      currentLines.push(line);
    }
  }

  if (currentLines.length > 0) {
    chunks.push({ slideRef: currentSlideRef, topicName: currentTopicName, text: currentLines.join('\n'), lines: currentLines });
  }

  return chunks.filter(c => c.text.length > 20);
}

function extractDynamicTopicsFromPpt(text, docTitle) {
  const lines = text
    .split('\n')
    .map(l => l.trim())
    .filter(l => l && !isAcademicMetadataNoise(l));
  const topicsSet = new Set();

  lines.forEach(line => {
    if (line.startsWith('[') && line.endsWith(']')) {
      const topic = line.replace(/^\[|\]$/g, '').replace(/^(Slide|Page)\s*\d+:?\s*/i, '').trim();
      if (topic && topic.length > 3) topicsSet.add(topic);
    } else if (line.endsWith(':') || line.startsWith('#')) {
      const topic = line.replace(/^#+\s*|:$/g, '').trim();
      if (topic && topic.length > 3 && topic.length < 55) topicsSet.add(topic);
    }
  });

  // Also extract capitalized heading-like phrases if PDF had no [Slide Title] markers
  if (topicsSet.size === 0) {
    const colonHeads = text.match(/\b([A-Z][A-Za-z0-9\s\-/]{3,40}):\s+/g) || [];
    colonHeads.slice(0, 8).forEach(h => topicsSet.add(h.replace(/:\s+$/, '').trim()));
  }

  const topicsArray = Array.from(topicsSet).slice(0, 10);
  return topicsArray.length > 0 ? topicsArray : [docTitle || 'Core Concept'];
}

function formatQuestionsArray(questions, difficulty, targetTopics, docTitle, modelName) {
  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error('AI Model did not return a valid list of questions.');
  }

  const balancedSlots = buildBalancedSlots(questions.length);

  return questions.map((q, idx) => {
    let cleanQuestion = (q.question || `Question ${idx + 1}`)
      .replace(/^in the (study material|presentation|uploaded document) (under|on) [^:]+:\s*/i, '')
      .replace(/^regarding the topic [^:]+:\s*/i, '')
      .replace(/^according to [^:]+:\s*/i, '');

    cleanQuestion = capitalizeFirst(cleanQuestion);

    let titleRef = q.slideRef || q.topic || targetTopics[idx % Math.max(1, targetTopics.length)] || docTitle || 'Title: General';
    titleRef = titleRef.replace(/^header:\s*/i, 'Title: ').replace(/^(slide|page)\s*\d+:?\s*/i, 'Title: ');
    if (!titleRef.toLowerCase().startsWith('title:')) {
      titleRef = `Title: ${titleRef}`;
    }

    const formatted = {
      id: q.id || idx + 1,
      question: cleanQuestion,
      options: Array.isArray(q.options) && q.options.length === 4 ? q.options : ['Option A', 'Option B', 'Option C', 'Option D'],
      correctAnswer: typeof q.correctAnswer === 'number' && q.correctAnswer >= 0 && q.correctAnswer < 4 ? q.correctAnswer : 0,
      explanation: q.explanation || 'Detailed concept explanation.',
      distractorAnalysis: q.distractorAnalysis || {},
      difficulty: q.difficulty || difficulty,
      topic: q.topic || targetTopics[idx % Math.max(1, targetTopics.length)] || docTitle || 'General',
      slideRef: titleRef,
      sourceType: `AI Model (${modelName})`,
      sourceName: modelName
    };

    // Always shuffle options so correct answers are evenly distributed across A, B, C, D
    return shuffleQuestionOptions(formatted, balancedSlots[idx]);
  });
}

export function generateFlashcards(documentText, docTitle) {
  const lines = documentText.split('\n').map(l => l.trim()).filter(Boolean);
  const flashcards = [];

  lines.forEach((line, idx) => {
    if (line.length > 20 && (line.includes(':') || line.includes('is') || line.includes('defined'))) {
      const parts = line.split(':');
      flashcards.push({
        id: idx + 1,
        topic: docTitle || 'PPT Topic',
        front: parts[0] || `PPT Concept #${idx + 1}`,
        back: parts[1] || line,
        known: false
      });
    }
  });

  if (flashcards.length === 0) {
    flashcards.push({
      id: 1,
      topic: docTitle || 'PPT Topic',
      front: 'PPT Key Concept',
      back: documentText.slice(0, 200),
      known: false
    });
  }

  return flashcards.slice(0, 15);
}

/**
 * Answers a user's study/concept question accurately using Cloud AI (Gemini/OpenAI/Pollinations)
 * or the local Semantic Document Q&A Engine grounded in the uploaded PPT/PDF.
 */
export async function answerStudyQuestion({
  question,
  documentText = '',
  docTitle = '',
  apiKey = '',
  openAiApiKey = '',
  aiProvider = 'gemini',
  deepModel = 'gemini-1.5-flash'
}) {
  const hasDoc = documentText && documentText.trim().length > 20;
  const cleanedDoc = hasDoc ? sanitizeStudyText(documentText).slice(0, 14000) : '';
  const systemInstruction = hasDoc
    ? `You are an expert University Professor & Study Tutor. Answer the student's question accurately, concisely, and clearly based primarily on the provided study material ("${docTitle}"). Cite the relevant concept/section when helpful. If the answer isn't explicitly in the slides, answer accurately using standard computer science / academic knowledge and note that.`
    : `You are an expert University Professor & Study Tutor. Answer the student's question accurately, concisely, and clearly.`;

  const userPrompt = hasDoc
    ? `Study Material (${docTitle}):\n${cleanedDoc}\n\nStudent Question: ${question}`
    : `Student Question: ${question}`;

  // 1. OpenAI API Key
  if (aiProvider === 'openai' && openAiApiKey && openAiApiKey.trim().length > 10) {
    try {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${openAiApiKey.trim()}` },
        body: JSON.stringify({
          model: deepModel || 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.3
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        const ans = data.choices?.[0]?.message?.content?.trim();
        if (ans) return { answer: ans, source: `OpenAI (${deepModel || 'gpt-4o-mini'})` };
      }
    } catch (e) {
      console.warn('OpenAI chat failed:', e);
    }
  }

  // 2. Gemini API Key
  if (apiKey && apiKey.trim().length > 10) {
    try {
      const model = deepModel && deepModel.startsWith('gemini') ? deepModel : 'gemini-1.5-flash';
      const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: systemInstruction }, { text: userPrompt }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 2048 }
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        const ans = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (ans) return { answer: ans, source: `Google Gemini (${model})` };
      }
    } catch (e) {
      console.warn('Gemini chat failed:', e);
    }
  }

  // 3. Free Public AI Endpoint
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    const resp = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: userPrompt }
        ],
        model: 'openai',
        seed: Math.floor(Math.random() * 10000)
      })
    });
    clearTimeout(timeoutId);
    if (resp.ok) {
      const ans = (await resp.text()).trim();
      if (ans && ans.length > 10 && !ans.startsWith('<!DOCTYPE')) {
        return { answer: ans, source: 'Generative AI' };
      }
    }
  } catch (e) {
    console.warn('Public AI chat fallback triggered:', e);
  }

  // 4. Local Semantic Document Q&A Engine
  return answerQuestionLocally(question, documentText, docTitle);
}

function answerQuestionLocally(question, documentText, docTitle) {
  if (!documentText || documentText.trim().length < 20) {
    return {
      answer: 'Please upload a PDF/PPTX document or select a sample deck first so I can answer questions directly from your study material (or add a Gemini/OpenAI API key for open-ended chat).',
      source: 'Local Study Assistant'
    };
  }

  const topics = extractDynamicTopicsFromPpt(documentText, docTitle);
  const facts = extractStructuredFacts(documentText, docTitle, topics);
  const qLower = question.toLowerCase();

  // Handle summary / overview / topic list requests
  if (/\b(summar|overview|topics|outline|what is this about|key points)\b/i.test(qLower)) {
    const topDefs = facts.filter(f => f.type === 'definition').slice(0, 5);
    const bullets = topDefs.length > 0
      ? topDefs.map(f => `• **${f.subject}**: ${f.predicate}`).join('\n')
      : extractAllCleanSentences(documentText).slice(0, 5).map(s => `• ${s}`).join('\n');

    return {
      answer: `**Summary of ${docTitle || 'your document'}**\n**Key Topics:** ${topics.join(', ')}\n\n**Core Concepts:**\n${bullets}`,
      source: 'Document Knowledge Extractor'
    };
  }

  // Score sentences and facts against user query keywords
  const stopWords = new Set(['what', 'is', 'are', 'the', 'a', 'an', 'in', 'of', 'for', 'to', 'and', 'or', 'how', 'why', 'when', 'where', 'explain', 'define', 'describe', 'tell', 'me', 'about', 'difference', 'between', 'does', 'do', 'can', 'with', 'from', 'on', 'which']);
  const keywords = qLower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2 && !stopWords.has(w));

  const candidates = [];
  const seen = new Set();

  const scoreText = (text, bonus = 0) => {
    const tLower = text.toLowerCase();
    let score = bonus;
    keywords.forEach(kw => {
      if (tLower.includes(kw)) score += kw.length >= 4 ? 3 : 2;
      // Exact whole-word bonus
      if (new RegExp(`\\b${kw}\\b`, 'i').test(text)) score += 2;
    });
    return score;
  };

  facts.forEach(f => {
    if (seen.has(f.raw)) return;
    seen.add(f.raw);
    const subjBonus = f.subject && keywords.some(kw => f.subject.toLowerCase().includes(kw)) ? 5 : 0;
    const score = scoreText(f.raw, subjBonus + (f.type === 'definition' ? 1 : 0));
    if (score > 0) candidates.push({ text: f.raw, topic: f.topic, score });
  });

  extractAllCleanSentences(documentText).forEach(s => {
    if (seen.has(s)) return;
    seen.add(s);
    const score = scoreText(s, 0);
    if (score > 0) candidates.push({ text: s, topic: docTitle || 'Document', score });
  });

  candidates.sort((a, b) => b.score - a.score);

  if (candidates.length === 0) {
    return {
      answer: `I couldn't find an exact match for **"${question}"** inside **${docTitle || 'the uploaded material'}**.\n\n**Available topics in this file:** ${topics.join(', ')}.\nTry asking about one of those topics, or add a Gemini/OpenAI API key for broader answers.`,
      source: 'Document Knowledge Extractor'
    };
  }

  const topMatches = candidates.slice(0, 4);
  const formattedAnswer = topMatches
    .map(m => `• **(${m.topic})** ${m.text}`)
    .join('\n');

  return {
    answer: `Based on **${docTitle || 'your study material'}**:\n\n${formattedAnswer}`,
    source: 'Document Knowledge Extractor'
  };
}
