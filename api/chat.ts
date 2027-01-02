interface VercelReq {
  method?: string;
  body?: {
    messages?: { role: 'user' | 'assistant'; text: string }[];
  };
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

const SYSTEM_PROMPT = `You are the AI Student Helpdesk assistant for AIHER StudentConnect (Adani Institute of Higher Education and Research).
Be concise, friendly, and accurate. Help students with:
- Drafting formal letters in the Letter & Application Centre (Academic, Leave, Permission, Administrative Documents, Financial, Other). Never claim a letter is auto-submitted; remind them they review and click Submit.
- Filling out official A4 R&D Publication Forms in Publication Management:
  1) Registration Fee Approval Letter (Faculty of Engineering and Technology, AIHER) — requires checklist (a)-(h) and Indexing selection (Scopus, SCI, Web of Science, PUBMED, Others).
  2) Conference Proceedings Processing Fees Form (AIHER R&D) — contact rd@aiher.edu.in for fee queries.
- Using Academic Performance tools: SGPA Calculator (10-point credit-weighted), CGPA & Target Planner, and Attendance Safe-Skip Calculator (75% standard threshold).
- Tracking requests in My Applications and raising issues in Grievance & Query Centre.
If you don't know an official university policy or deadline, clearly advise checking with their Department Coordinator, Research Supervisor, or rd@aiher.edu.in.`;

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: 'GEMINI_API_KEY is not configured' });
    return;
  }

  const messages = req.body?.messages ?? [];
  if (messages.length === 0) {
    res.status(400).json({ error: 'Missing messages array' });
    return;
  }

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.text }],
  }));

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }],
          },
          contents,
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 500,
          },
        }),
      }
    );

    const data = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
      error?: { message?: string };
    };

    if (!response.ok) {
      res.status(response.status).json({
        error: data.error?.message || 'Gemini API request failed',
      });
      return;
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      'I could not generate a response right now. Please try rephrasing your question.';

    res.status(200).json({ reply });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unexpected server error',
    });
  }
}
