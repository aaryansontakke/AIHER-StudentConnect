import { useState } from 'react';
import {
  BookOpen,
  ClipboardList,
  FileSpreadsheet,
  FileText,
  Plus,
  Printer,
  RotateCcw,
} from 'lucide-react';
import type { PortalDynamicConfig, PublicationItem, StudentProfile } from '../types';
import { formatTodayISO } from '../data/mockData';
import { DemoNotice, MonoTag, PageHeader, StatusBadge } from '../components/ui';
import {
  RegistrationFeeLetterPreview,
  type IndexingOption,
  type RegistrationFeeLetterData,
} from '../components/publicationForms/RegistrationFeeLetterPreview';
import {
  ProcessingFeesFormPreview,
  type ApplicantCategory,
  type ProcessingFeesFormData,
} from '../components/publicationForms/ProcessingFeesFormPreview';
import { ScaledA4Frame } from '../components/publicationForms/ScaledA4Frame';

type PubTab = 'log' | 'approval-letter' | 'processing-form';

const INDEXING_OPTIONS: IndexingOption[] = [
  'Scopus',
  'SCI',
  'Web of Science',
  'PUBMED',
  'Others',
];

const APPLICANT_CATEGORIES: ApplicantCategory[] = ['UG', 'PG', 'Faculty', 'PhD Scholar'];

function makeDefaultLetter(profile: StudentProfile): RegistrationFeeLetterData {
  return {
    date: formatTodayISO(),
    studentName: profile.name,
    enrollmentNo: profile.enrollmentNo,
    department: profile.department,
    researchSupervisor: profile.mentor,
    manuscriptTitle: '',
    journalOrConferenceName: '',
    organizerOrPublisher: '',
    indexing: ['Scopus'],
    paperId: '',
    conferenceDate: '',
    venueAndMode: '',
    registrationFee: '',
    supervisorSignatureName: profile.mentor,
  };
}

function makeDefaultProcessingForm(profile: StudentProfile): ProcessingFeesFormData {
  return {
    nameOfApplicant: profile.name,
    category: 'UG',
    employeeId: profile.enrollmentNo,
    titleOfManuscript: '',
    manuscriptId: '',
    journalName: '',
    articleType: 'Conference Proceedings',
    department: profile.department,
    institute: 'Faculty of Engineering and Technology, AIHER',
    mobileNo: profile.phone,
    emailId: profile.email,
    processingFeeAmount: '',
    indexingScopus: 'Yes (Scopus)',
    checklist: {
      titlePage: true,
      acceptedManuscript: true,
      acceptanceLetterBank: false,
      publisherPan: false,
    },
  };
}

const INPUT_CLASS =
  'w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100';

export function PublicationsPage({
  profile,
  publications,
  portalConfig,
  onAddPublication,
}: {
  profile: StudentProfile;
  publications: PublicationItem[];
  portalConfig: PortalDynamicConfig;
  onAddPublication: (pub: Omit<PublicationItem, 'id' | 'submittedDate'>) => PublicationItem;
}) {
  const [activeTab, setActiveTab] = useState<PubTab>('approval-letter');

  // Publication log state
  const [title, setTitle] = useState('');
  const [venue, setVenue] = useState('');
  const [type, setType] = useState<PublicationItem['type']>('Conference Paper');
  const [authors, setAuthors] = useState(profile.name);
  const [doiOrRef, setDoiOrRef] = useState('');

  // Official Form 1 state
  const [letterData, setLetterData] = useState<RegistrationFeeLetterData>(() =>
    makeDefaultLetter(profile)
  );

  // Official Form 2 state
  const [processingData, setProcessingData] = useState<ProcessingFeesFormData>(() =>
    makeDefaultProcessingForm(profile)
  );

  const handleSubmitLog = (mode: 'Draft' | 'Submitted') => {
    if (!title.trim()) return;
    onAddPublication({
      title: title.trim(),
      venue: venue.trim() || 'Target Venue (Example)',
      type,
      authors: authors.trim() || profile.name,
      doiOrRef: doiOrRef.trim() || 'Pending Reference',
      status: mode,
    });
    setTitle('');
    setVenue('');
    setDoiOrRef('');
  };

  const toggleIndexing = (option: IndexingOption) => {
    setLetterData((prev) => ({
      ...prev,
      indexing: prev.indexing.includes(option)
        ? prev.indexing.filter((o) => o !== option)
        : [...prev.indexing, option],
    }));
  };

  const applyPubToLetter = (pubId: string) => {
    const pub = publications.find((p) => p.id === pubId);
    if (!pub) return;
    setLetterData((prev) => ({
      ...prev,
      manuscriptTitle: pub.title,
      journalOrConferenceName: pub.venue,
      paperId: pub.doiOrRef !== 'Pending Reference' ? pub.doiOrRef : prev.paperId,
    }));
  };

  const applyPubToProcessing = (pubId: string) => {
    const pub = publications.find((p) => p.id === pubId);
    if (!pub) return;
    setProcessingData((prev) => ({
      ...prev,
      titleOfManuscript: pub.title,
      journalName: pub.venue,
      articleType: pub.type,
      manuscriptId: pub.doiOrRef !== 'Pending Reference' ? pub.doiOrRef : prev.manuscriptId,
    }));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        tag="RESEARCH & PUBLICATIONS"
        title="Publication Management"
        description="Fill official AIHER publication forms with live A4 preview ready to print or save as PDF, and keep track of your research manuscripts."
        actions={
          activeTab !== 'log' && (
            <button
              type="button"
              onClick={handlePrint}
              className="btn-pill-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold sm:text-sm"
            >
              <Printer className="h-4 w-4" />
              Print / Save as PDF
            </button>
          )
        }
      />

      <DemoNotice message="Both forms mirror your college's official A4 formats and prefill details from your profile. Printing outputs a clean single-page A4 sheet without the portal UI." />

      {/* Tab Switcher */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab('approval-letter')}
          className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition sm:text-[13px] ${
            activeTab === 'approval-letter'
              ? 'border-[1.5px] border-ink bg-brand-600 text-white shadow-[0_3px_0_#16141f]'
              : 'border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50/50'
          }`}
        >
          <FileText className="h-4 w-4" />
          Registration Fee Approval Letter
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('processing-form')}
          className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition sm:text-[13px] ${
            activeTab === 'processing-form'
              ? 'border-[1.5px] border-ink bg-brand-600 text-white shadow-[0_3px_0_#16141f]'
              : 'border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50/50'
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" />
          Processing Fees Form (R&amp;D)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('log')}
          className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition sm:text-[13px] ${
            activeTab === 'log'
              ? 'border-[1.5px] border-ink bg-brand-600 text-white shadow-[0_3px_0_#16141f]'
              : 'border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50/50'
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          Publication Log ({publications.length})
        </button>
      </div>

      {/* TAB 1: Registration Fee Approval Letter */}
      {activeTab === 'approval-letter' && (
        <div className="grid gap-6 xl:grid-cols-12">
          {/* Form Inputs */}
          <div className="surface-card min-w-0 space-y-4 p-4 sm:p-5 xl:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="font-display text-base font-bold text-ink">
                  Fill Approval Letter
                </h2>
                <p className="text-xs text-ink-muted">
                  Updates the A4 preview live as you type.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLetterData(makeDefaultLetter(profile))}
                className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-ink-soft hover:bg-paper hover:text-ink"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            {publications.length > 0 && (
              <label className="block space-y-1">
                <span className="font-mono-tag text-[10px] font-medium uppercase text-brand-700">
                  Quick Fill from Publication Log
                </span>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) applyPubToLetter(e.target.value);
                  }}
                  className={INPUT_CLASS}
                >
                  <option value="">Choose an existing entry...</option>
                  {publications.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} — {p.title.slice(0, 48)}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink">Date</span>
                <input
                  type="text"
                  value={letterData.date}
                  onChange={(e) => setLetterData({ ...letterData, date: e.target.value })}
                  placeholder="DD/MM/YYYY"
                  className={INPUT_CLASS}
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink">Enrolment No.</span>
                <input
                  type="text"
                  value={letterData.enrollmentNo}
                  onChange={(e) =>
                    setLetterData({ ...letterData, enrollmentNo: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink">Student Name</span>
                <input
                  type="text"
                  value={letterData.studentName}
                  onChange={(e) =>
                    setLetterData({ ...letterData, studentName: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink">Department</span>
                <input
                  type="text"
                  value={letterData.department}
                  onChange={(e) =>
                    setLetterData({ ...letterData, department: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-ink">Research Supervisor</span>
              <input
                type="text"
                value={letterData.researchSupervisor}
                onChange={(e) =>
                  setLetterData({
                    ...letterData,
                    researchSupervisor: e.target.value,
                    supervisorSignatureName: e.target.value,
                  })
                }
                placeholder="Dr. Supervisor Name"
                className={INPUT_CLASS}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-ink">Title of Manuscript</span>
              <textarea
                rows={2}
                value={letterData.manuscriptTitle}
                onChange={(e) =>
                  setLetterData({ ...letterData, manuscriptTitle: e.target.value })
                }
                placeholder="Enter full accepted paper title"
                className={INPUT_CLASS}
              />
            </label>

            <div className="border-t border-line pt-3">
              <div className="font-mono-tag mb-2.5 text-[10px] font-medium uppercase text-ink-muted">
                Journal / Conference Details
              </div>

              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-ink">
                    Name of Journal / Conference
                  </span>
                  <input
                    type="text"
                    value={letterData.journalOrConferenceName}
                    onChange={(e) =>
                      setLetterData({ ...letterData, journalOrConferenceName: e.target.value })
                    }
                    placeholder="e.g. IEEE International Conference on..."
                    className={INPUT_CLASS}
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-ink">Organizer / Publisher</span>
                  <input
                    type="text"
                    value={letterData.organizerOrPublisher}
                    onChange={(e) =>
                      setLetterData({ ...letterData, organizerOrPublisher: e.target.value })
                    }
                    placeholder="e.g. IEEE / Springer / Elsevier"
                    className={INPUT_CLASS}
                  />
                </label>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-ink">Indexing</span>
                  <div className="flex flex-wrap gap-2">
                    {INDEXING_OPTIONS.map((opt) => {
                      const active = letterData.indexing.includes(opt);
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => toggleIndexing(opt)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                            active
                              ? 'border-brand-600 bg-brand-600 text-white'
                              : 'border-line-strong bg-white text-ink-soft hover:border-brand-300'
                          }`}
                        >
                          {active ? '✓ ' : ''}
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Paper / Manuscript ID</span>
                    <input
                      type="text"
                      value={letterData.paperId}
                      onChange={(e) => setLetterData({ ...letterData, paperId: e.target.value })}
                      placeholder="e.g. MS-2026-412"
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">
                      Date of Conference / Publication
                    </span>
                    <input
                      type="text"
                      value={letterData.conferenceDate}
                      onChange={(e) =>
                        setLetterData({ ...letterData, conferenceDate: e.target.value })
                      }
                      placeholder="e.g. 14–16 Nov 2026"
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">
                      Venue &amp; Mode of Presentation
                    </span>
                    <input
                      type="text"
                      value={letterData.venueAndMode}
                      onChange={(e) =>
                        setLetterData({ ...letterData, venueAndMode: e.target.value })
                      }
                      placeholder="e.g. Hybrid / Online"
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Registration Fee</span>
                    <input
                      type="text"
                      value={letterData.registrationFee}
                      onChange={(e) =>
                        setLetterData({ ...letterData, registrationFee: e.target.value })
                      }
                      placeholder="e.g. ₹ 8,500"
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-ink">
                    Supervisor Name &amp; Date (Recommendation Line)
                  </span>
                  <input
                    type="text"
                    value={letterData.supervisorSignatureName}
                    onChange={(e) =>
                      setLetterData({ ...letterData, supervisorSignatureName: e.target.value })
                    }
                    placeholder="Leave blank if signing by hand"
                    className={INPUT_CLASS}
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end border-t border-line pt-3">
              <button
                type="button"
                onClick={handlePrint}
                className="btn-pill-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold"
              >
                <Printer className="h-4 w-4" />
                Print / Save A4 PDF
              </button>
            </div>
          </div>

          {/* Live A4 Preview */}
          <div className="min-w-0 space-y-3 xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <MonoTag tone="grey">LIVE A4 PREVIEW · 210 × 297 MM</MonoTag>
              <span className="text-xs text-ink-muted">Auto-scaled to fit screen</span>
            </div>
            <div className="rounded-2xl border border-line bg-zinc-200/70 p-2 sm:p-4">
              <ScaledA4Frame>
                <RegistrationFeeLetterPreview
                  data={letterData}
                  templateConfig={portalConfig.registrationLetter}
                />
              </ScaledA4Frame>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Conference Proceedings Processing Fees Form */}
      {activeTab === 'processing-form' && (
        <div className="grid gap-6 xl:grid-cols-12">
          {/* Form Inputs */}
          <div className="surface-card min-w-0 space-y-4 p-4 sm:p-5 xl:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="font-display text-base font-bold text-ink">
                  Fill Processing Fees Form
                </h2>
                <p className="text-xs text-ink-muted">
                  Exact AIHER R&amp;D table layout with live preview.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProcessingData(makeDefaultProcessingForm(profile))}
                className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-ink-soft hover:bg-paper hover:text-ink"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            {publications.length > 0 && (
              <label className="block space-y-1">
                <span className="font-mono-tag text-[10px] font-medium uppercase text-brand-700">
                  Quick Fill from Publication Log
                </span>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) applyPubToProcessing(e.target.value);
                  }}
                  className={INPUT_CLASS}
                >
                  <option value="">Choose an existing entry...</option>
                  {publications.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} — {p.title.slice(0, 48)}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink">Name of Applicant</span>
                <input
                  type="text"
                  value={processingData.nameOfApplicant}
                  onChange={(e) =>
                    setProcessingData({ ...processingData, nameOfApplicant: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink">Employe ID / Enrolment</span>
                <input
                  type="text"
                  value={processingData.employeeId}
                  onChange={(e) =>
                    setProcessingData({ ...processingData, employeeId: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-ink">Type of Category</span>
              <div className="flex flex-wrap gap-2">
                {APPLICANT_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setProcessingData({ ...processingData, category: cat })}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      processingData.category === cat
                        ? 'border-brand-600 bg-brand-600 text-white'
                        : 'border-line-strong bg-white text-ink-soft hover:border-brand-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-ink">Title of Manuscript</span>
              <textarea
                rows={2}
                value={processingData.titleOfManuscript}
                onChange={(e) =>
                  setProcessingData({ ...processingData, titleOfManuscript: e.target.value })
                }
                placeholder="Enter full manuscript title"
                className={INPUT_CLASS}
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink">Manuscript ID</span>
                <input
                  type="text"
                  value={processingData.manuscriptId}
                  onChange={(e) =>
                    setProcessingData({ ...processingData, manuscriptId: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink">Article Type</span>
                <input
                  type="text"
                  value={processingData.articleType}
                  onChange={(e) =>
                    setProcessingData({ ...processingData, articleType: e.target.value })
                  }
                  placeholder="Conference Proceedings"
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-ink">Journal Name</span>
              <input
                type="text"
                value={processingData.journalName}
                onChange={(e) =>
                  setProcessingData({ ...processingData, journalName: e.target.value })
                }
                className={INPUT_CLASS}
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink">Department</span>
                <input
                  type="text"
                  value={processingData.department}
                  onChange={(e) =>
                    setProcessingData({ ...processingData, department: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink">
                  Institute (Constitute College)
                </span>
                <input
                  type="text"
                  value={processingData.institute}
                  onChange={(e) =>
                    setProcessingData({ ...processingData, institute: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink">Mobile No</span>
                <input
                  type="text"
                  value={processingData.mobileNo}
                  onChange={(e) =>
                    setProcessingData({ ...processingData, mobileNo: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink">E-mail ID</span>
                <input
                  type="email"
                  value={processingData.emailId}
                  onChange={(e) =>
                    setProcessingData({ ...processingData, emailId: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink">Processing Fee Amount</span>
                <input
                  type="text"
                  value={processingData.processingFeeAmount}
                  onChange={(e) =>
                    setProcessingData({
                      ...processingData,
                      processingFeeAmount: e.target.value,
                    })
                  }
                  placeholder="e.g. ₹ 12,000"
                  className={INPUT_CLASS}
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink">Indexing (Scopus)</span>
                <input
                  type="text"
                  value={processingData.indexingScopus}
                  onChange={(e) =>
                    setProcessingData({ ...processingData, indexingScopus: e.target.value })
                  }
                  placeholder="Yes / No / Under Review"
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            <div className="space-y-2 border-t border-line pt-3">
              <span className="font-mono-tag block text-[10px] font-medium uppercase text-ink-muted">
                Checklist (Attached documents as per sequence)
              </span>
              {(
                [
                  ['titlePage', 'Manuscript Title Page'],
                  ['acceptedManuscript', 'Accepted Manuscript'],
                  [
                    'acceptanceLetterBank',
                    'Acceptance Letter with Bank details and Processing Fees',
                  ],
                  ['publisherPan', 'Journal / Publisher PAN Card'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-2.5 text-xs text-ink-soft"
                >
                  <input
                    type="checkbox"
                    checked={processingData.checklist[key]}
                    onChange={(e) =>
                      setProcessingData({
                        ...processingData,
                        checklist: {
                          ...processingData.checklist,
                          [key]: e.target.checked,
                        },
                      })
                    }
                    className="h-4 w-4 rounded border-line-strong text-brand-600 focus:ring-brand-500"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <div className="flex justify-end border-t border-line pt-3">
              <button
                type="button"
                onClick={handlePrint}
                className="btn-pill-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold"
              >
                <Printer className="h-4 w-4" />
                Print / Save A4 PDF
              </button>
            </div>
          </div>

          {/* Live A4 Preview */}
          <div className="min-w-0 space-y-3 xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <MonoTag tone="grey">LIVE A4 PREVIEW · 210 × 297 MM</MonoTag>
              <span className="text-xs text-ink-muted">Auto-scaled to fit screen</span>
            </div>
            <div className="rounded-2xl border border-line bg-zinc-200/70 p-2 sm:p-4">
              <ScaledA4Frame>
                <ProcessingFeesFormPreview
                  data={processingData}
                  templateConfig={portalConfig.processingForm}
                />
              </ScaledA4Frame>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Existing Publication Log */}
      {activeTab === 'log' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="surface-card space-y-4 p-5 sm:p-6 lg:col-span-5">
            <div className="flex items-center gap-2 border-b border-line pb-3">
              <Plus className="h-4 w-4 text-brand-600" />
              <h2 className="font-display text-base font-bold text-ink">
                Log Publication Entry
              </h2>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-ink">Paper / Work Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Efficient Scheduling for..."
                className={INPUT_CLASS}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-ink">Publication Type</span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as PublicationItem['type'])}
                className={INPUT_CLASS}
              >
                <option>Conference Paper</option>
                <option>Journal Paper</option>
                <option>Book Chapter</option>
                <option>Patent / IP</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-ink">Journal / Conference Venue</span>
              <input
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Target venue name"
                className={INPUT_CLASS}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-ink">Authors</span>
              <input
                type="text"
                value={authors}
                onChange={(e) => setAuthors(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-ink">DOI / Reference (Optional)</span>
              <input
                type="text"
                value={doiOrRef}
                onChange={(e) => setDoiOrRef(e.target.value)}
                placeholder="Pending / sample reference"
                className={INPUT_CLASS}
              />
            </label>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleSubmitLog('Draft')}
                className="btn-pill-secondary px-4 py-2 text-xs font-semibold"
              >
                Save Draft
              </button>
              <button
                type="button"
                onClick={() => handleSubmitLog('Submitted')}
                className="btn-pill-primary px-4 py-2 text-xs font-semibold"
              >
                Submit Entry
              </button>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {publications.map((pub) => (
              <article key={pub.id} className="surface-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tag text-[11px] font-medium text-brand-700">
                      {pub.id}
                    </span>
                    <span className="rounded bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-800">
                      {pub.type}
                    </span>
                  </div>
                  <StatusBadge status={pub.status} />
                </div>
                <h3 className="font-display mt-2 flex items-start gap-2 text-base font-bold text-ink">
                  <BookOpen className="mt-1 h-4 w-4 shrink-0 text-brand-600" />
                  <span>{pub.title}</span>
                </h3>
                <p className="mt-1.5 text-xs text-ink-soft">
                  <span className="font-semibold text-ink">Venue:</span> {pub.venue}
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    <span>Authors: {pub.authors}</span>
                    <span>Submitted: {pub.submittedDate}</span>
                    <span>Ref: {pub.doiOrRef}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        applyPubToLetter(pub.id);
                        setActiveTab('approval-letter');
                      }}
                      className="font-semibold text-brand-700 hover:underline"
                    >
                      Use in Letter →
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        applyPubToProcessing(pub.id);
                        setActiveTab('processing-form');
                      }}
                      className="font-semibold text-brand-700 hover:underline"
                    >
                      Use in R&amp;D Form →
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
