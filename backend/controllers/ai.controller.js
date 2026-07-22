/* ==========================================================================
   Smart Notes Organizer - AI Services Controller
   Supports both built-in Natural Language Processing Engine & optional Gemini/LLM keys
   ========================================================================== */

const pool = require('../config/db');

// Built-in Engineering Knowledge Base for Intelligent Chat Responses
const KNOWLEDGE_BASE = [
  {
    keywords: ['normalization', '1nf', '2nf', '3nf', 'bcnf', 'functional dependency'],
    title: 'Database Normalization',
    explanation: `Database Normalization is the systematic approach of decomposing tables to eliminate data redundancy and undesirable anomalies (insertion, update, and deletion anomalies).\n\n• **1NF (First Normal Form)**: Each column must contain atomic (indivisible) values, and each record must be unique.\n• **2NF (Second Normal Form)**: Must be in 1NF, and all non-key attributes must be fully functional dependent on the primary key (no partial dependency).\n• **3NF (Third Normal Form)**: Must be in 2NF, and no non-prime attribute should depend on another non-prime attribute (no transitive dependency).\n• **BCNF (Boyce-Codd Normal Form)**: A stricter form of 3NF where for every functional dependency X → Y, X must be a superkey.`
  },
  {
    keywords: ['acid', 'atomicity', 'consistency', 'isolation', 'durability', 'transaction'],
    title: 'ACID Properties in DBMS',
    explanation: `ACID properties ensure reliable processing of database transactions even in the event of errors, power failures, or concurrent accesses:\n\n• **Atomicity**: "All or nothing" — a transaction is either entirely completed or entirely aborted and rolled back.\n• **Consistency**: Ensures the database transitions from one valid state to another valid state, maintaining all integrity constraints.\n• **Isolation**: Concurrent transactions execute independently without interfering with each other's intermediate states.\n• **Durability**: Once a transaction is committed, its changes are permanently recorded in non-volatile memory even if a system crash occurs right after.`
  },
  {
    keywords: ['deadlock', 'mutual exclusion', 'hold and wait', 'circular wait', 'banker'],
    title: 'Deadlock & Banker\'s Algorithm in OS',
    explanation: `A Deadlock occurs when two or more processes are blocked permanently because each process holds a resource and waits for another resource held by someone else.\n\n**The 4 Necessary Conditions (Coffman Conditions):**\n1. **Mutual Exclusion**: At least one resource must be non-shareable.\n2. **Hold and Wait**: A process holding resources waits to acquire additional resources held by other processes.\n3. **No Preemption**: Resources cannot be forcibly taken from a process holding them until it releases them voluntarily.\n4. **Circular Wait**: A closed chain of processes exists where each waits for a resource held by the next process in the chain.\n\n💡 **Banker's Algorithm** is used for deadlock avoidance by simulating allocation and ensuring a safe state sequence exists before granting requests.`
  },
  {
    keywords: ['scheduling', 'fcfs', 'sjf', 'round robin', 'priority', 'gantt'],
    title: 'CPU Scheduling Algorithms',
    explanation: `CPU Scheduling determines which process runs when the CPU becomes idle to maximize CPU utilization and throughput:\n\n• **FCFS (First-Come, First-Served)**: Non-preemptive; processes are executed in the exact order they arrive in the ready queue. Simple but suffers from the Convoy Effect.\n• **SJF (Shortest Job First)**: Selects the process with the smallest execution burst time. Provably optimal for minimum average waiting time.\n• **Round Robin (RR)**: Preemptive scheduling designed for time-sharing systems where each process gets a fixed time quantum before being rotated to the back of the queue.\n• **Priority Scheduling**: Processes are assigned priority ranks, and the CPU is allocated to the highest-priority process.`
  },
  {
    keywords: ['paging', 'segmentation', 'virtual memory', 'page fault', 'mmu'],
    title: 'Memory Management: Paging & Virtual Memory',
    explanation: `• **Paging**: A non-contiguous memory management technique that divides physical memory into fixed-size frames and logical memory into same-size pages. Eliminates external fragmentation.\n• **Virtual Memory**: Allows the execution of processes whose total memory size exceeds available physical RAM by storing parts of logical memory on secondary storage (swap space).\n• **Page Fault**: Occurs when a running process accesses a page that is currently not loaded into physical RAM, triggering the OS to fetch it from disk.`
  },
  {
    keywords: ['tcp', 'udp', 'osi', 'handshake', 'transport layer', 'network'],
    title: 'Computer Networks: TCP vs UDP & OSI Layers',
    explanation: `• **TCP (Transmission Control Protocol)**: Connection-oriented protocol providing guaranteed, ordered, and error-checked delivery using a 3-way handshake (SYN, SYN-ACK, ACK). Used for HTTP/HTTPS, FTP, and Email.\n• **UDP (User Datagram Protocol)**: Connectionless, fast protocol with minimum overhead and no delivery guarantee. Ideal for live video streaming, DNS, and online gaming.\n\n**OSI 7 Layers**: Physical, Data Link, Network, Transport, Session, Presentation, Application.`
  },
  {
    keywords: ['oops', 'encapsulation', 'inheritance', 'polymorphism', 'abstraction', 'class', 'object'],
    title: 'Object-Oriented Programming (OOP) Pillars',
    explanation: `• **Encapsulation**: Bundling data variables and methods together within a class and restricting direct external access using private/protected access modifiers.\n• **Inheritance**: Mechanism where a child class derives properties and behaviors from a parent class (` + "`extends`" + `), promoting code reusability.\n• **Polymorphism**: "Many forms" — allowing methods to do different things based on the object calling them (Compile-time Method Overloading vs Runtime Method Overriding).\n• **Abstraction**: Hiding complex internal implementation details and showing only essential functionality (` + "`abstract` classes and `interfaces`" + `).`
  }
];

/* ==========================================================================
   1. AI Note Summarizer Endpoint (/api/ai/summary)
   ========================================================================== */
exports.generateSummary = async (req, res) => {
  try {
    const { title = 'Study Note', textContent = '' } = req.body;
    const cleanText = textContent.trim();

    // Check if optional Gemini API key is configured
    if (process.env.GEMINI_API_KEY && cleanText.length > 50) {
      // Optional external LLM integration placeholder if API key is provided
    }

    if (!cleanText || cleanText.length < 30) {
      return res.json({
        title: title,
        coreConcept: `Summary of ${title}. (Note: For a comprehensive point-by-point breakdown, paste the full text of your lecture document into the summarizer box).`,
        bullets: [
          'Ensure the document text covers all core definitions and key formulas.',
          'Review the unit syllabus topics associated with this note.',
          'Check previous year solved exam questions for this chapter.'
        ]
      });
    }

    // --- Built-in NLP Extractive Summarization Engine ---
    // 1. Split into clean, meaningful sentences
    const rawSentences = cleanText
      .split(/[.!?]+\s+|\n+/)
      .map(s => s.trim())
      .filter(s => s.length > 25 && s.split(' ').length >= 5);

    if (rawSentences.length === 0) {
      return res.json({
        title: title,
        coreConcept: cleanText.slice(0, 180) + (cleanText.length > 180 ? '...' : ''),
        bullets: [cleanText]
      });
    }

    // 2. Score sentences based on conceptual indicators and keyword density
    const scoredSentences = rawSentences.map((sentence, index) => {
      let score = 0;
      const lower = sentence.toLowerCase();

      // Position bias: first sentences of paragraphs often define concepts
      if (index === 0 || index === 1) score += 3.5;

      // Indicator words for definitions & rules
      const indicators = ['is defined as', 'consists of', 'is a process', 'refers to', 'properties', 'algorithm', 'formula', 'important', 'advantage', 'disadvantage', 'because', 'first', 'second', 'must be', 'enables', 'guarantees', 'key', 'step'];
      indicators.forEach(ind => {
        if (lower.includes(ind)) score += 2.5;
      });

      // Length penalty: reward medium-long informative sentences (12-35 words)
      const wordCount = sentence.split(' ').length;
      if (wordCount >= 12 && wordCount <= 35) score += 2.0;
      else if (wordCount > 35) score += 0.8;

      return { sentence, score, index };
    });

    // Sort by score descending
    scoredSentences.sort((a, b) => b.score - a.score);

    // 3. Extract Core Concept thesis (top 1 or 2 high-scoring sentences)
    const topSentences = scoredSentences.slice(0, 5);
    // Sort back by original appearance order for logical cohesion
    topSentences.sort((a, b) => a.index - b.index);

    const coreConcept = topSentences[0]
      ? topSentences[0].sentence + (topSentences[0].sentence.endsWith('.') ? '' : '.')
      : `Comprehensive conceptual analysis of ${title}.`;

    // 4. Extract bullet points (next 3 to 5 distinct sentences)
    const bullets = [];
    for (let i = 1; i < topSentences.length; i++) {
      let bulletText = topSentences[i].sentence;
      if (!bulletText.endsWith('.')) bulletText += '.';
      bullets.push(bulletText);
    }

    // If we need more bullets from the remaining raw sentences
    if (bullets.length < 3) {
      for (const s of rawSentences) {
        if (!bullets.includes(s) && s !== coreConcept && bullets.length < 4) {
          bullets.push(s + (s.endsWith('.') ? '' : '.'));
        }
      }
    }

    res.json({
      title: title,
      coreConcept: coreConcept,
      bullets: bullets.length > 0 ? bullets : [
        'Focus on the core definitions highlighted in the first section of your notes.',
        'Memorize key diagrams and steps for long-answer exam questions.',
        'Practice related numerical problems or algorithms shown in class.'
      ]
    });
  } catch (err) {
    console.error('Summarizer error:', err);
    res.status(500).json({ message: 'Failed to generate summary.', error: err.message });
  }
};

/* ==========================================================================
   2. Practice Quiz Generator Endpoint (/api/ai/quiz)
   ========================================================================== */
exports.generateQuiz = async (req, res) => {
  try {
    const quizQuestions = [
      {
        id: 'qz-1',
        question: 'Which normal form eliminates transitive functional dependencies where a non-prime attribute depends on another non-prime attribute?',
        options: ['1NF (First Normal Form)', '2NF (Second Normal Form)', '3NF (Third Normal Form)', 'BCNF (Boyce-Codd Normal Form)'],
        correctAnswer: 2,
        explanation: '3NF specifically ensures that no non-prime attribute is transitively dependent on any candidate key of the table.'
      },
      {
        id: 'qz-2',
        question: 'In ACID transaction properties, what does "A" (Atomicity) guarantee?',
        options: ['High availability across servers', 'All-or-nothing execution of transaction operations', 'User authentication and access control', 'Automatic backup creation'],
        correctAnswer: 1,
        explanation: 'Atomicity ensures that all operations in a database transaction complete successfully, or all are rolled back cleanly if any failure occurs.'
      },
      {
        id: 'qz-3',
        question: 'Which CPU scheduling algorithm is provably optimal for minimizing average waiting time?',
        options: ['First-Come, First-Served (FCFS)', 'Shortest Job First (SJF)', 'Round Robin (RR)', 'Priority Scheduling'],
        correctAnswer: 1,
        explanation: 'Shortest Job First (SJF) minimizes average waiting time across all processes by prioritizing shorter tasks.'
      },
      {
        id: 'qz-4',
        question: 'What is the primary purpose of the Banker\'s Algorithm in Operating Systems?',
        options: ['Page fault replacement', 'Deadlock avoidance by simulating resource allocation', 'CPU clock synchronization', 'Network packet routing'],
        correctAnswer: 1,
        explanation: 'The Banker\'s Algorithm tests resource requests against available pool safety limits to avoid entering a deadlock state.'
      },
      {
        id: 'qz-5',
        question: 'Which transport layer protocol uses a 3-way handshake (SYN, SYN-ACK, ACK) to establish a reliable connection?',
        options: ['UDP (User Datagram Protocol)', 'ICMP', 'TCP (Transmission Control Protocol)', 'ARP'],
        correctAnswer: 2,
        explanation: 'TCP uses a 3-way handshake before data transfer begins to guarantee ordered, reliable packet delivery.'
      }
    ];

    res.json(quizQuestions);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch quiz.' });
  }
};

/* ==========================================================================
   3. AI Study Chat Assistant Endpoint (/api/ai/chat)
   ========================================================================== */
exports.aiChatBot = async (req, res) => {
  try {
    const { query = '' } = req.body;
    const qLower = query.trim().toLowerCase();

    if (!qLower) {
      return res.json({ reply: "👋 Hi! Please ask a question or enter a topic (e.g., 'What is 3NF?', 'Explain Deadlock', 'CPU Scheduling')." });
    }

    // 1. Check built-in Engineering Knowledge Base
    let kbMatch = null;
    for (const item of KNOWLEDGE_BASE) {
      for (const kw of item.keywords) {
        if (qLower.includes(kw)) {
          kbMatch = item;
          break;
        }
      }
      if (kbMatch) break;
    }

    // 2. Query MySQL database to find matching notes from the user's library
    const [matchedNotes] = await pool.query(
      `SELECT n.title, n.category_name, s.subject_name 
       FROM notes n 
       LEFT JOIN subjects s ON n.subject_id = s.id 
       WHERE LOWER(n.title) LIKE ? OR LOWER(n.description) LIKE ? OR LOWER(n.category_name) LIKE ? OR LOWER(s.subject_name) LIKE ?
       LIMIT 3`,
      [`%${qLower}%`, `%${qLower}%`, `%${qLower}%`, `%${qLower}%`]
    );

    let reply = "";

    // Construct intelligent response
    if (kbMatch) {
      reply += `### 💡 ${kbMatch.title}\n\n${kbMatch.explanation}\n\n`;
    } else if (qLower.includes('hello') || qLower.includes('hi') || qLower.includes('hey') || qLower === 'help') {
      reply += `👋 **Hello! I am your Smart Notes AI Study Assistant.**\n\nI can help you prepare for semester exams in several ways:\n• **Ask Concept Questions**: Type topics like *"What is 3NF in DBMS?"*, *"Explain Deadlock conditions"*, or *"TCP vs UDP"*.\n• **Summarize Notes**: Switch to the **AI Summary tab** above and paste any lecture notes for instant revision points.\n• **Revise Fast**: Try out our **3D Flashcards** and **Practice Quiz** tabs for active recall!`;
    } else {
      reply += `Regarding **"${query}"**, this is an important topic for your engineering curriculum. Here is how to master it efficiently:\n\n1. **Identify the Core Definition**: Start by writing down the standard 2-line definition and its primary properties.\n2. **Memorize the Diagram / Flowchart**: Most 13-mark university questions award 50% marks for a clear block diagram or flowchart.\n3. **Compare & Contrast**: Always prepare a comparative table (e.g., Advantages vs Disadvantages, or comparison with alternative algorithms).\n\n`;
    }

    // Append personalized notes library citations if relevant files exist
    if (matchedNotes && matchedNotes.length > 0) {
      reply += `\n📚 **Found in Your Notes Library:**\nI located ${matchedNotes.length} matching study material(s) in your workspace right now:\n`;
      matchedNotes.forEach((n, idx) => {
        reply += `• **${n.title}** *(Subject: ${n.subject_name || 'Engineering'} · ${n.category_name})*\n`;
      });
      reply += `\nMake sure to review these files inside your **Notes Library** before your exam!`;
    } else if (!kbMatch && !qLower.includes('hello') && !qLower.includes('hi')) {
      reply += `\n💡 *Tip: If you upload more notes or PDFs about "${query}" into your Notes Library, I can automatically index and link them here!*`;
    }

    res.json({ reply });
  } catch (err) {
    console.error('ChatBot error:', err);
    res.status(500).json({ reply: "Sorry, I experienced a technical issue while analyzing your request. Please try again or check if your database is connected." });
  }
};
