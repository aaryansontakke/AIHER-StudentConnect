import { useState } from 'react';
import { MessageSquareWarning, Send } from 'lucide-react';
import type { GrievanceItem } from '../types';
import { DemoNotice, PageHeader, StatusBadge } from '../components/ui';

export function GrievancesPage({
  grievances,
  onAddGrievance,
}: {
  grievances: GrievanceItem[];
  onAddGrievance: (
    g: Omit<GrievanceItem, 'id' | 'submittedDate' | 'status' | 'lastRemark'>
  ) => GrievanceItem;
}) {
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState<GrievanceItem['category']>('Academic');
  const [summary, setSummary] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !summary.trim()) return;
    onAddGrievance({
      topic: topic.trim(),
      category,
      summary: summary.trim(),
    });
    setTopic('');
    setSummary('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        tag="GRIEVANCE & QUERY CENTRE"
        title="Grievance & Query Centre"
        description="Raise academic, examination, or campus facility queries in a structured, trackable first-draft form."
      />
      <DemoNotice message="Escalation matrices and redressal committees are placeholder examples pending official university confirmation." />

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="surface-card space-y-4 p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <MessageSquareWarning className="h-4 w-4 text-brand-600" />
            <h2 className="font-display text-base font-bold text-ink">Submit a Query / Grievance</h2>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-ink">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as GrievanceItem['category'])}
              className="w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            >
              <option>Academic</option>
              <option>Examination</option>
              <option>Facilities</option>
              <option>Hostel / Campus</option>
              <option>Other</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-ink">Topic</span>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Short summary of the issue"
              className="w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
              required
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-ink">Details</span>
            <textarea
              rows={5}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Describe the context, location, or course reference..."
              className="w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
              required
            />
          </label>

          <button
            type="submit"
            className="btn-pill-primary inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold sm:text-sm"
          >
            <Send className="h-4 w-4" />
            Log Demo Query
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {grievances.map((item) => (
            <article key={item.id} className="surface-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono-tag text-[11px] font-medium text-brand-700">
                    {item.id}
                  </span>
                  <span className="rounded bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-ink-soft">
                    {item.category}
                  </span>
                </div>
                <StatusBadge status={item.status} />
              </div>
              <h3 className="font-display mt-2 text-base font-bold text-ink">{item.topic}</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">{item.summary}</p>
              <div className="mt-3 rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink-soft">
                <span className="font-semibold text-ink">Latest Remark: </span>
                {item.lastRemark}
              </div>
              <div className="font-mono-tag mt-2 text-[10px] text-ink-muted">
                Submitted: {item.submittedDate}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
