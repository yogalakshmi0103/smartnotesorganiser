const pool = require('../config/db');

// Helper to get GoogleGenerativeAI instance dynamically (ensures process.env is loaded)
const getAIModel = () => {
  if (process.env.GEMINI_API_KEY) {
    try {
      const { GoogleGenerativeAI } = require('@google/generative-ai');
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      return genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    } catch (e) {
      console.log('GoogleGenerativeAI SDK error:', e.message);
    }
  }
  return null;
};

// Clean JSON response from markdown backticks
const cleanJSON = (text) => {
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return JSON.parse(cleaned.trim());
};

const KNOWLEDGE_BASE = [
  {
    keywords: ['normalization', '1nf', '2nf', '3nf', 'bcnf', 'functional dependency'],
    title: 'Database Normalization',
    explanation: `Database Normalization is the systematic approach of decomposing tables to eliminate data redundancy and undesirable anomalies.`
  }
];

exports.generateSummary = async (req, res) => {
  try {
    const { title = 'Study Note', textContent = '' } = req.body;
    const cleanText = textContent.trim();
    const model = getAIModel();

    if (!cleanText || cleanText.length < 10) {
      return res.json({ title, coreConcept: `Please provide more text to summarize.`, bullets: [] });
    }

    if (model) {
      try {
        const prompt = `You are an expert AI summarizer. Summarize the following study note titled "${title}". 
        Return ONLY a raw JSON response (no markdown, no backticks) with exactly this format:
        {
          "title": "${title}",
          "coreConcept": "A 1-2 sentence core concept definition",
          "bullets": ["detailed bullet 1", "detailed bullet 2", "detailed bullet 3", "detailed bullet 4"]
        }
        Note Text:
        ${cleanText.substring(0, 10000)}
        `;
        const result = await model.generateContent(prompt);
        return res.json(cleanJSON(result.response.text()));
      } catch (err) {
        console.error('Gemini Summary failed:', err);
      }
    }

    return res.json({
      title,
      coreConcept: cleanText.slice(0, 150) + '...',
      bullets: [cleanText.slice(0, 100), 'Please add Gemini API Key for full AI summary.']
    });

  } catch (err) {
    res.status(500).json({ message: 'Failed to generate summary.', error: err.message });
  }
};

exports.generateQuiz = async (req, res) => {
  try {
    const { subjectContext = 'Engineering basics' } = req.body;
    const model = getAIModel();

    if (model) {
      try {
        // Fetch real notes for context
        const [notes] = await pool.query(
          `SELECT n.title, n.description FROM notes n JOIN subjects s ON n.subject_id = s.id WHERE s.subject_name = ? LIMIT 5`,
          [subjectContext]
        );
        let contextText = notes.length > 0 
          ? notes.map(n => n.title + ': ' + n.description).join('\n') 
          : 'General engineering topics.';

        const prompt = `Generate a 5-question multiple choice practice quiz based on the subject: "${subjectContext}".
        Use this context from the user's uploaded documents if applicable: 
        ${contextText}

        Return ONLY a raw JSON array (no markdown, no backticks) of objects with exactly this format:
        [
          {
            "id": "qz-1",
            "question": "Clear question text?",
            "opts": ["Option A", "Option B", "Option C", "Option D"],
            "correct": 0,
            "explanation": "Short explanation of the answer."
          }
        ]`;
        
        const result = await model.generateContent(prompt);
        return res.json(cleanJSON(result.response.text()));
      } catch (err) {
        console.error('Gemini Quiz failed:', err);
      }
    }

    res.json([
      { id: 1, question: `What is the core concept of ${subjectContext}?`, opts: ['A', 'B', 'C', 'D'], correct: 0, explanation: 'Basic fallback quiz question.' }
    ]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch quiz.' });
  }
};

exports.generateFlashcards = async (req, res) => {
  try {
    const { subjectContext = 'General Knowledge' } = req.body;
    const model = getAIModel();

    if (model) {
      try {
        const [notes] = await pool.query(
          `SELECT n.title, n.description FROM notes n JOIN subjects s ON n.subject_id = s.id WHERE s.subject_name = ? LIMIT 5`,
          [subjectContext]
        );
        let contextText = notes.length > 0 
          ? notes.map(n => n.title + ': ' + n.description).join('\n') 
          : 'General engineering topics.';

        const prompt = `Generate 5 study flashcards based on the subject: "${subjectContext}".
        Use this context from the user's uploaded documents if applicable: 
        ${contextText}

        Return ONLY a raw JSON array (no markdown, no backticks) of objects with exactly this format:
        [
          {
            "unit": "Topic Name",
            "q": "Question text?",
            "a": "Detailed Answer text."
          }
        ]`;
        
        const result = await model.generateContent(prompt);
        return res.json(cleanJSON(result.response.text()));
      } catch (err) {
        console.error('Gemini Flashcards failed:', err);
      }
    }

    res.json([
      { unit: subjectContext, q: 'What is this topic about?', a: `A fallback flashcard about ${subjectContext}. Add an API key for dynamic content.` }
    ]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate flashcards.' });
  }
};

exports.aiChatBot = async (req, res) => {
  try {
    const { query = '' } = req.body;
    const qLower = query.trim().toLowerCase();
    const model = getAIModel();

    if (!qLower) {
      return res.json({ reply: "👋 Hi! Please ask a question or enter a topic." });
    }

    if (model) {
      try {
        const [matchedNotes] = await pool.query(
          `SELECT n.title, n.description, s.subject_name 
           FROM notes n 
           LEFT JOIN subjects s ON n.subject_id = s.id 
           WHERE LOWER(n.title) LIKE ? OR LOWER(n.description) LIKE ? OR LOWER(s.subject_name) LIKE ?
           LIMIT 3`,
          [`%${qLower}%`, `%${qLower}%`, `%${qLower}%`]
        );

        let contextInfo = matchedNotes.length > 0 
          ? 'Related user notes:\n' + matchedNotes.map(n => `- ${n.title} (${n.subject_name}): ${n.description}`).join('\n')
          : 'No specific local notes found.';

        const prompt = `You are a Smart Notes AI Study Assistant helping an engineering student.
        User query: "${query}"
        
        ${contextInfo}
        
        Provide a very helpful, friendly, and structured response using markdown (bold, bullet points). 
        If you found related notes in the context, mention them specifically at the end of your response to help the student!`;

        const result = await model.generateContent(prompt);
        return res.json({ reply: result.response.text() });
      } catch (err) {
        console.error('Gemini Chat failed:', err);
      }
    }

    res.json({ reply: `I'm not sure about "${query}". Please add a Gemini API Key to enable ChatGPT-like capabilities!` });
  } catch (err) {
    console.error('ChatBot error:', err);
    res.status(500).json({ reply: "Technical issue in AI chat." });
  }
};
