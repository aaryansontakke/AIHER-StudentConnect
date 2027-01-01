import { useState } from 'react';
import { ArrowRight, Bot, Send, User } from 'lucide-react';
import type { LetterCategoryId } from '../types';
import { DemoNotice, PageHeader } from '../components/ui';

interface ChatMessage {
  role: 'assistant' | 'user';
  text: string;
  suggestedCategory?: LetterCategoryId;
}

const PROMPTS = [
  'How do I request a Bonafide Certificate?',
  'Help me draft a medical leave letter.',
  'How do I track a submitted application?',
  'Can I apply for evening lab access?',
];

function buildMockReply(question: string): ChatMessage {
  const q = question.toLowerCase();
  if (q.includes('bonafide') || q.includes('document') || q.includes('lor')) {
    return {
      role: 'assistant',
      text: 'To request a Bonafide Certificate or other administrative document, open the Letter & Application Centre under "Administrative Documents". Your demo profile is prefilled, and you can edit the draft text before submitting. (Official timelines and fees are pending university confirmation.)',
      suggestedCategory: 'document',
    };
  }
  if (q.includes('leave') || q.includes('medical')) {
    return {
      role: 'assistant',
      text: 'You can start a Medical Leave or On-Duty Leave letter from the Letter & Application Centre. Remember to include exact dates and attach any supporting proof before you click Submit. Nothing is ever submitted automatically.',
      suggestedCategory: 'leave',
    };
  }
  if (q.includes('lab') || q.includes('permission') || q.includes('visit')) {
    return {
      role: 'assistant',
      text: 'For laboratory access or industrial visit requests, pick the "Permissions & Approvals" category. You can use the AI draft button to insert editable starting text, review every line, and submit manually.',
      suggestedCategory: 'permission',
    };
  }
  if (q.includes('track') || q.includes('status')) {
    return {
      role: 'assistant',
      text: 'Open "My Applications" in the sidebar to see every draft and submitted request with its generated tracking ID, status badge, history timeline, and remarks. You can also filter by category or status.',
    };
  }
  return {
    role: 'assistant',
    text: 'This first-draft AI Student Helpdesk answers locally using example guidance. Try asking about requesting a Bonafide Certificate, drafting a leave letter, lab permissions, or tracking your applications. Official university policies will be integrated later.',
    suggestedCategory: 'other',
  };
}

export function HelpdeskPage({
  onOpenLetterCategory,
}: {
  onOpenLetterCategory: (category: LetterCategoryId) => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Hello! I am the AIHER StudentConnect local demo assistant. Ask me how to draft letters, request documents, or track applications. I never submit anything automatically.',
    },
  ]);
  const [input, setInput] = useState('');

  const sendPrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }, buildMockReply(trimmed)]);
    setInput('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        tag="AI STUDENT HELPDESK (MOCK)"
        title="AI Student Helpdesk"
        description="Interactive demo assistant for student service guidance and quick handoffs into editable letter drafts."
      />
      <DemoNotice message="Responses are generated locally using demo rules — no external LLM or official university knowledge base is connected in this first draft." />

      <div className="flex flex-wrap gap-2">
        {PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => sendPrompt(p)}
            className="rounded-full border border-line-strong bg-white px-3.5 py-1.5 text-xs font-medium text-ink-soft transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-800"
          >
            {p}
          </button>
        ))}
      </div>

      <div className="surface-card flex min-h-[420px] flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-ink bg-brand-600 text-white">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-[82%] space-y-2 rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'border border-ink bg-ink text-white'
                    : 'border border-line bg-paper text-ink'
                }`}
              >
                <p>{msg.text}</p>
                {msg.suggestedCategory && (
                  <button
                    type="button"
                    onClick={() => onOpenLetterCategory(msg.suggestedCategory!)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-300 bg-white px-3 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                  >
                    Open editable draft in Letter Centre
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-ink">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="flex items-center gap-2.5 border-t border-line bg-white p-3.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about university services..."
            className="flex-1 rounded-full border border-line-strong bg-paper px-4 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-brand-600 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="btn-pill-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
          >
            <Send className="h-3.5 w-3.5" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
