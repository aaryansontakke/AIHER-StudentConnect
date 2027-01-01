import { useEffect, useState } from 'react';
import {
  Eye,
  FileUp,
  Save,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { LETTER_CATEGORIES, formatTodayISO } from '../data/mockData';
import { uploadPdfToCloudinary } from '../lib/cloudinary';
import type {
  ApplicationRecord,
  LetterCategoryId,
  PortalSettings,
  StudentProfile,
} from '../types';
import { DemoNotice, MonoTag, PageHeader } from '../components/ui';
import type { UpsertApplicationInput } from '../hooks/usePortalStore';

export function LettersCentrePage({
  profile,
  settings,
  initialCategory,
  editingDraft,
  onClearEditingDraft,
  onSaveOrSubmit,
}: {
  profile: StudentProfile;
  settings: PortalSettings;
  initialCategory: LetterCategoryId;
  editingDraft: ApplicationRecord | null;
  onClearEditingDraft: () => void;
  onSaveOrSubmit: (input: UpsertApplicationInput) => ApplicationRecord;
}) {
  const [categoryId, setCategoryId] = useState<LetterCategoryId>(
    editingDraft?.category ?? initialCategory
  );
  const category = LETTER_CATEGORIES.find((c) => c.id === categoryId) ?? LETTER_CATEGORIES[0];

  const [subType, setSubType] = useState(
    editingDraft?.subType ?? category.templates[0].title
  );
  const [recipient, setRecipient] = useState(
    editingDraft?.recipient ?? category.templates[0].defaultRecipient
  );
  const [subject, setSubject] = useState(
    editingDraft?.subject ?? category.templates[0].subject
  );
  const [reason, setReason] = useState(editingDraft?.reason ?? '');
  const [body, setBody] = useState(editingDraft?.body ?? category.templates[0].draftBody);
  const [attachmentName, setAttachmentName] = useState(editingDraft?.attachmentName ?? '');
  const [attachmentUrl, setAttachmentUrl] = useState(editingDraft?.attachmentUrl ?? '');
  const [uploadingFile, setUploadingFile] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (editingDraft) {
      setCategoryId(editingDraft.category);
      setSubType(editingDraft.subType);
      setRecipient(editingDraft.recipient);
      setSubject(editingDraft.subject);
      setReason(editingDraft.reason);
      setBody(editingDraft.body);
      setAttachmentName(editingDraft.attachmentName ?? '');
      setAttachmentUrl(editingDraft.attachmentUrl ?? '');
      setFormError('');
    }
  }, [editingDraft]);

  useEffect(() => {
    if (!editingDraft) {
      const cat = LETTER_CATEGORIES.find((c) => c.id === initialCategory) ?? LETTER_CATEGORIES[0];
      setCategoryId(cat.id);
      setSubType(cat.templates[0].title);
      setRecipient(cat.templates[0].defaultRecipient);
      setSubject(cat.templates[0].subject);
      setBody(cat.templates[0].draftBody);
      setReason('');
      setAttachmentName('');
      setAttachmentUrl('');
    }
  }, [initialCategory, editingDraft]);

  const handleSelectCategory = (id: LetterCategoryId) => {
    const nextCat = LETTER_CATEGORIES.find((c) => c.id === id) ?? LETTER_CATEGORIES[0];
    setCategoryId(nextCat.id);
    setSubType(nextCat.templates[0].title);
    setRecipient(nextCat.templates[0].defaultRecipient);
    setSubject(nextCat.templates[0].subject);
    setBody(nextCat.templates[0].draftBody);
    setFormError('');
    if (editingDraft) onClearEditingDraft();
  };

  const handleApplyTemplate = (templateId: string) => {
    const tpl = category.templates.find((t) => t.id === templateId);
    if (!tpl) return;
    setSubType(tpl.title);
    setRecipient(tpl.defaultRecipient);
    setSubject(tpl.subject);
    setBody(tpl.draftBody);
  };

  const handleGenerateAIDraft = () => {
    const toneLine =
      settings.defaultDraftTone === 'Concise'
        ? 'I kindly request your review and approval for the matter summarized below.'
        : settings.defaultDraftTone === 'Detailed'
        ? 'I am submitting this detailed formal request for your kind review. Below is the context and supporting reason to help clarify the matter.'
        : 'I respectfully submit this formal letter regarding the request mentioned below and seek your kind consideration.';

    const reasonLine = reason.trim()
      ? `Reason / Context: ${reason.trim()}`
      : 'Reason / Context: [Add your specific dates, course code, or purpose here before submitting.]';

    const generated = `Respected Sir/Madam,\n\n${toneLine}\n\n${reasonLine}\n\nStudent Details (Auto-filled from demo profile):\n• Name: ${profile.name}\n• Enrollment No.: ${profile.enrollmentNo}\n• Semester: ${profile.semester}\n• Department: ${profile.department}\n\n${
      attachmentName
        ? `I have attached "${attachmentName}" as supporting documentation.\n\n`
        : 'I can provide any supporting document required by the office.\n\n'
    }Note: This draft was generated locally as editable text. Please review every line before submitting.\n\nThank you for your time and consideration.`;

    setBody(generated);
  };

  const handleAction = (mode: 'draft' | 'submit') => {
    if (!subject.trim()) {
      setFormError('Please enter a subject before continuing.');
      return;
    }
    if (mode === 'submit' && !body.trim()) {
      setFormError('Please enter letter details before submitting.');
      return;
    }
    setFormError('');
    onSaveOrSubmit({
      existingId: editingDraft?.id,
      category: categoryId,
      subType,
      subject,
      reason,
      body,
      recipient,
      attachmentName: attachmentName || undefined,
      attachmentUrl: attachmentUrl || undefined,
      mode,
    });
    if (mode === 'submit') {
      onClearEditingDraft();
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        tag="MY LETTERS & APPLICATIONS"
        title="Letter & Application Centre"
        description="Choose a category, edit your formal letter (or draft text with the local AI helper), preview it with your prefilled demo profile, save as a draft, or submit to generate a tracking ID."
        actions={
          editingDraft && (
            <button
              type="button"
              onClick={onClearEditingDraft}
              className="btn-pill-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Exit Editing ({editingDraft.id})
            </button>
          )
        }
      />

      <DemoNotice message="Categories, example recipients, and workflow routing are configurable placeholders pending university confirmation. AI-assisted drafts never submit automatically — you always review and edit first." />

      {/* Category Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {LETTER_CATEGORIES.map((cat) => {
          const active = cat.id === categoryId;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectCategory(cat.id)}
              className={`rounded-2xl border p-3.5 text-left transition ${
                active
                  ? 'border-[1.5px] border-ink bg-brand-600 text-white shadow-[0_3px_0_#16141f]'
                  : 'border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50/50'
              }`}
            >
              <div className="font-mono-tag text-[10px] uppercase opacity-75">Category</div>
              <div className="mt-1 text-xs font-semibold leading-snug sm:text-[13px]">
                {cat.shortLabel}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Composer + Live Preview Split */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form Column */}
        <div className="surface-card space-y-5 p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">{category.label}</h2>
              <p className="text-xs text-ink-muted">{category.description}</p>
            </div>
            <MonoTag tone="grey">{editingDraft ? 'EDITING DRAFT' : 'NEW LETTER'}</MonoTag>
          </div>

          {/* Prefilled Student Banner */}
          <div className="grid grid-cols-1 gap-2 rounded-xl border border-line bg-paper p-3.5 text-xs sm:grid-cols-3">
            <div>
              <span className="font-mono-tag block text-[10px] uppercase text-ink-muted">
                Prefilled Student
              </span>
              <span className="font-semibold text-ink">{profile.name}</span>
            </div>
            <div>
              <span className="font-mono-tag block text-[10px] uppercase text-ink-muted">
                Enrollment (Demo)
              </span>
              <span className="font-semibold text-ink">{profile.enrollmentNo}</span>
            </div>
            <div>
              <span className="font-mono-tag block text-[10px] uppercase text-ink-muted">
                Semester
              </span>
              <span className="font-semibold text-ink">{profile.semester}</span>
            </div>
          </div>

          {/* Template & Recipient */}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-ink">Template / Request Type</span>
              <select
                value={
                  category.templates.find((t) => t.title === subType)?.id ??
                  category.templates[0].id
                }
                onChange={(e) => handleApplyTemplate(e.target.value)}
                className="w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm text-ink focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
              >
                {category.templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-ink">
                Recipient <span className="font-normal text-ink-muted">(example)</span>
              </span>
              <select
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm text-ink focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
              >
                {category.exampleRecipients.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-ink">Subject</span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter clear application subject"
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-ink">Short Reason / Context</span>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={category.templates[0].reasonHint}
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </label>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink">Letter Details (Editable)</span>
              <button
                type="button"
                onClick={handleGenerateAIDraft}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-300 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 transition hover:bg-brand-100"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Generate AI Draft Text
              </button>
            </div>
            <textarea
              rows={8}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your formal letter here or click Generate AI Draft Text to insert an editable starting point..."
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
            <p className="text-[11px] text-ink-muted">
              {category.pendingConfirmationNote}
            </p>
          </div>

          {/* File attachment */}
          <div className="rounded-xl border border-dashed border-line-strong bg-paper px-4 py-3">
            <label className="flex cursor-pointer flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <FileUp className="h-4 w-4 text-brand-600" />
                <div className="text-xs">
                  <div className="font-semibold text-ink">
                    {uploadingFile
                      ? 'Uploading to Cloudinary...'
                      : attachmentName
                      ? attachmentName
                      : 'Attach supporting file (optional)'}
                  </div>
                  <div className="text-ink-muted">
                    {import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
                      ? 'PDF, JPG, or PNG — uploaded securely to Cloudinary.'
                      : 'PDF, JPG, or PNG — demo stores filename only.'}
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center justify-center rounded-full border border-line-strong bg-white px-3 py-1 text-xs font-medium text-ink">
                {uploadingFile ? 'Uploading...' : 'Choose File'}
              </span>
              <input
                type="file"
                className="sr-only"
                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                disabled={uploadingFile}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setAttachmentName(file.name);
                  if (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME) {
                    setUploadingFile(true);
                    setFormError('');
                    try {
                      const uploaded = await uploadPdfToCloudinary(
                        file,
                        'aiher-studentconnect/attachments',
                        file.name
                      );
                      setAttachmentUrl(uploaded.secureUrl);
                    } catch {
                      setFormError(
                        'Could not upload file to Cloudinary. Check your preset/network or submit without cloud file.'
                      );
                    } finally {
                      setUploadingFile(false);
                    }
                  }
                }}
              />
            </label>
          </div>

          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
              {formError}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:text-brand-900 lg:hidden"
            >
              <Eye className="h-3.5 w-3.5" />
              {showPreview ? 'Hide Preview' : 'Show Preview'}
            </button>
            <div className="flex flex-wrap items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={() => handleAction('draft')}
                className="btn-pill-secondary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold sm:text-sm"
              >
                <Save className="h-4 w-4" />
                Save as Draft
              </button>
              <button
                type="button"
                onClick={() => handleAction('submit')}
                className="btn-pill-primary inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold sm:text-sm"
              >
                <Send className="h-4 w-4" />
                Review &amp; Submit
              </button>
            </div>
          </div>
        </div>

        {/* Live Formal Letter Preview */}
        <div className={`${showPreview ? 'block' : 'hidden'} lg:col-span-5 lg:block`}>
          <div className="sticky top-24">
            <div className="corner-frame">
              <div className="surface-card overflow-hidden">
                <div className="adani-spectrum-bar h-1.5 w-full" />
                <div className="flex items-center justify-between border-b border-line bg-paper px-5 py-3">
                  <span className="font-mono-tag text-[11px] font-medium uppercase text-brand-700">
                    Official Letterhead Preview
                  </span>
                  <span className="text-[11px] text-ink-muted">Date: {formatTodayISO()}</span>
                </div>
                <div className="relative space-y-4 overflow-hidden p-5 text-[13px] leading-relaxed text-ink">
                  <img
                    src="/aiher-logo.jpg"
                    alt=""
                    aria-hidden="true"
                    className="adani-logo-blend pointer-events-none absolute top-1/2 left-1/2 w-64 max-w-[78%] -translate-x-1/2 -translate-y-1/2 -rotate-12 opacity-[0.045] select-none"
                  />
                  <div className="relative z-10 flex items-center justify-between gap-3 border-b border-line pb-3.5">
                    <img
                      src="/aiher-logo.jpg"
                      alt="Adani Institute of Higher Education and Research"
                      className="adani-logo-blend h-12 w-auto object-contain"
                    />
                    <div className="text-right">
                      <div className="font-mono-tag text-[9px] font-medium uppercase text-brand-700">
                        StudentConnect
                      </div>
                      <div className="text-[10px] text-ink-muted">Draft Preview · Demo</div>
                    </div>
                  </div>

                  <div className="relative z-10 space-y-0.5 text-xs">
                    <div className="font-semibold text-ink">To,</div>
                    <div>{recipient}</div>
                    <div className="text-ink-muted">{profile.department}</div>
                  </div>

                  <div className="relative z-10 rounded-lg bg-brand-50/80 px-3 py-2 text-xs">
                    <span className="font-semibold text-brand-900">Subject: </span>
                    <span className="text-ink">{subject || '—'}</span>
                  </div>

                  {reason && (
                    <div className="relative z-10 text-xs text-ink-soft">
                      <span className="font-semibold text-ink">Context: </span>
                      {reason}
                    </div>
                  )}

                  <div className="relative z-10 whitespace-pre-wrap text-xs leading-relaxed text-ink-soft">
                    {body || 'Start typing or generate a draft to preview your formal letter.'}
                  </div>

                  {attachmentName && (
                    <div className="relative z-10 rounded-lg border border-line bg-paper px-3 py-1.5 text-[11px] text-ink-soft">
                      <span className="font-semibold text-ink">Attachment: </span>
                      {attachmentName}
                    </div>
                  )}

                  <div className="relative z-10 border-t border-line pt-3 text-xs">
                    <div className="text-ink-muted">Sincerely,</div>
                    <div className="mt-1 font-semibold text-ink">{profile.name}</div>
                    <div className="text-ink-muted">
                      {profile.enrollmentNo} · {profile.semester}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
