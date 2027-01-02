import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Bot, Send, Sparkles, User, X } from 'lucide-react';
import type { LetterCategoryId } from '../types';

interface ChatMessage {
  role: 'assistant' | 'user';
  text: string;
  suggestedCategory?: LetterCategoryId;
}

const PROMPTS = [
  'Request a Bonafide Certificate?',
  'Draft a medical leave letter.',
  'How do I track an application?',
  'Evening lab access?',
];

function inferCategory(text: string): LetterCategoryId | undefined {
  const q = text.toLowerCase();
  if (q.includes('bonafide') || q.includes('document') || q.includes('lor') || q.includes('transcript')) {
    return 'document';
  }
  if (q.includes('leave') || q.includes('medical') || q.includes('on-duty')) {
    return 'leave';
  }
  if (q.includes('lab') || q.includes('permission') || q.includes('visit')) {
    return 'permission';
  }
  return undefined;
}

function buildFallbackReply(question: string, reason?: string): ChatMessage {
  const q = question.toLowerCase();
  if (q.includes('bonafide') || q.includes('document') || q.includes('lor') || q.includes('transcript')) {
    return {
      role: 'assistant',
      text: 'To request a Bonafide Certificate, LOR, or transcript, open Letter & Application Centre → Administrative Documents. Your profile is prefilled, and you can review & submit to get a tracking ID.',
      suggestedCategory: 'document',
    };
  }
  if (q.includes('leave') || q.includes('medical') || q.includes('absent')) {
    return {
      role: 'assistant',
      text: 'To apply for Medical or On-Duty Leave, open Letter & Application Centre → Leave Applications. Include your dates and attach any supporting proof before clicking Submit.',
      suggestedCategory: 'leave',
    };
  }
  if (q.includes('lab') || q.includes('permission') || q.includes('visit') || q.includes('event')) {
    return {
      role: 'assistant',
      text: 'For lab access, industrial visits, or event permissions, choose "Permissions & Approvals" in the Letter & Application Centre.',
      suggestedCategory: 'permission',
    };
  }
  if (q.includes('publication') || q.includes('r&d') || q.includes('scopus') || q.includes('fee') || q.includes('form')) {
    return {
      role: 'assistant',
      text: 'Open "Publication Management" in the sidebar to fill & print the official Registration Fee Approval Letter or the R&D Conference Proceedings Processing Fees Form as a 1-page A4 PDF. For fee queries, contact rd@aiher.edu.in.',
    };
  }
  if (q.includes('sgpa') || q.includes('cgpa') || q.includes('attendance') || q.includes('skip') || q.includes('grade')) {
    return {
      role: 'assistant',
      text: 'Open "Academic Performance" in the sidebar to use the credit-weighted SGPA Calculator, CGPA & Target Planner, and Attendance Safe-Skip Calculator (75% threshold).',
    };
  }
  if (q.includes('grievance') || q.includes('complaint') || q.includes('issue') || q.includes('query')) {
    return {
      role: 'assistant',
      text: 'You can raise academic, exam, or campus issues in "Grievance & Query Centre" from the sidebar and track official remarks there.',
    };
  }
  if (q.includes('track') || q.includes('status') || q.includes('application')) {
    return {
      role: 'assistant',
      text: 'Open "My Applications" in the sidebar to view every draft and submitted request with its tracking ID, status badge, timeline, and admin remarks.',
    };
  }
  return {
    role: 'assistant',
    text: reason
      ? `Live AI is not active yet (${reason}). Meanwhile, I can help with Bonafide/documents, leave letters, R&D publication forms, SGPA/CGPA/attendance calculators, grievances, and tracking applications.`
      : 'I can help you with Bonafide Certificates, leave letters, lab permissions, R&D publication A4 forms, SGPA/CGPA & attendance calculators, grievances, and tracking applications.',
    suggestedCategory: 'other',
  };
}

export function HelpdeskWidget({
  open,
  onToggle,
  onClose,
  onOpenLetterCategory,
}: {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  onOpenLetterCategory: (category: LetterCategoryId) => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Hi! I’m the AIHER StudentConnect AI assistant. Ask me anything about letters, R&D publication forms, SGPA/CGPA, or campus requests.',
    },
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [rendered, setRendered] = useState(open);
  const [showCallout, setShowCallout] = useState(true);
  const widgetRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setRendered(true);
      setShowCallout(false);
      return;
    }
    const timer = window.setTimeout(() => setRendered(false), 190);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, thinking, open]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (widgetRef.current && target && !widgetRef.current.contains(target)) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;

    const nextHistory: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setThinking(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      if (!res.ok) {
        let errReason = `HTTP ${res.status}`;
        try {
          const errJson = (await res.json()) as { error?: string };
          if (errJson.error) errReason = errJson.error;
        } catch {
          // ignore non-json
        }
        setMessages((prev) => [...prev, buildFallbackReply(trimmed, errReason)]);
        return;
      }

      const data = (await res.json()) as { reply?: string };
      if (data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: data.reply!,
            suggestedCategory: inferCategory(trimmed),
          },
        ]);
      } else {
        setMessages((prev) => [...prev, buildFallbackReply(trimmed)]);
      }
    } catch {
      setMessages((prev) => [...prev, buildFallbackReply(trimmed)]);
    } finally {
      setThinking(false);
    }
  };

  return (
    <div ref={widgetRef} className="print:hidden">
      {/* Floating Popup Chat Window */}
      {rendered && (
        <div
          className={`fixed right-4 bottom-20 z-50 flex h-[500px] max-h-[72vh] w-[370px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border-[1.5px] border-ink bg-white shadow-[0_12px_36px_-10px_rgba(22,20,31,0.35),0_4px_0_#16141f] sm:right-5 sm:bottom-22 ${
            open ? 'helpdesk-window-open' : 'helpdesk-window-close'
          }`}
          role="dialog"
          aria-label="AI Student Helpdesk"
        >
          <div className="adani-spectrum-bar h-1 w-full shrink-0" />

          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-line bg-paper px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-ink bg-brand-600 text-white shadow-[0_2px_0_#16141f]">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <div className="font-display text-sm font-bold leading-tight text-ink">
                  AI Student Helpdesk
                </div>
                <div className="font-mono-tag text-[9px] uppercase text-ink-muted">
                  Powered by Gemini
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-brand-50 hover:text-ink"
              aria-label="Close AI Student Helpdesk"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-white p-3.5">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-ink bg-brand-600 text-white">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] space-y-2 rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'border border-ink bg-ink text-white'
                      : 'border border-line bg-paper text-ink'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  {msg.suggestedCategory && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenLetterCategory(msg.suggestedCategory!);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-brand-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-50"
                    >
                      Open in Letter Centre
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
                {msg.role === 'user' && (
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-ink">
                    <User className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>
            ))}
            {thinking && (
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-ink bg-brand-600 text-white">
                  <Bot className="h-3.5 w-3.5 animate-pulse" />
                </div>
                <span className="rounded-2xl border border-line bg-paper px-3 py-2">
                  Thinking...
                </span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-line bg-paper/70 px-3 py-2">
            {PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => void sendPrompt(p)}
                className="shrink-0 rounded-full border border-line-strong bg-white px-2.5 py-1 text-[10.5px] font-medium text-ink-soft hover:border-brand-400 hover:bg-brand-50 hover:text-brand-800"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendPrompt(input);
            }}
            className="flex items-center gap-2 border-t border-line bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything..."
              className="flex-1 rounded-full border border-line-strong bg-paper px-3.5 py-1.5 text-xs text-ink placeholder:text-ink-muted focus:border-brand-600 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={thinking}
              className="btn-pill-primary inline-flex h-8 w-8 shrink-0 items-center justify-center disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Attention-grabbing callout bubble beside the floating icon */}
      {!open && showCallout && (
        <div className="helpdesk-callout-bubble fixed right-4 bottom-20 z-50 flex items-center gap-2 rounded-2xl border-[1.5px] border-ink bg-white px-3.5 py-2 text-xs font-semibold text-ink shadow-[0_3px_0_#16141f] sm:right-5 sm:bottom-[76px]">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-brand-600" />
          <button
            type="button"
            onClick={onToggle}
            className="text-left hover:text-brand-700"
          >
            Have a query? <span className="text-brand-600">Ask me!</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCallout(false)}
            className="ml-0.5 rounded-full p-0.5 text-ink-muted hover:bg-brand-50 hover:text-ink"
            aria-label="Dismiss helpdesk tip"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={onToggle}
        className={`btn-pill-primary fixed right-4 bottom-4 z-50 flex items-center justify-center gap-2 sm:right-5 sm:bottom-5 ${
          open
            ? 'h-13 w-13'
            : 'helpdesk-fab-attention h-13 px-4 pr-5 text-xs font-semibold sm:text-[13px]'
        }`}
        aria-label={open ? 'Close AI Student Helpdesk' : 'Open AI Student Helpdesk'}
        title="AI Student Helpdesk"
      >
        <span
          className={`inline-flex transition-transform duration-200 ${
            open ? 'rotate-90 scale-95' : 'rotate-0 scale-100'
          }`}
        >
          {open ? <X className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
        </span>
        {!open && <span className="whitespace-nowrap">Ask AI</span>}
        {!open && (
          <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
          </span>
        )}
      </button>
    </div>
  );
}
