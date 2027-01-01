import { DEFAULT_PORTAL_CONFIG } from '../../data/mockData';
import type { RegistrationLetterTemplateConfig } from '../../types';

export type IndexingOption = 'Scopus' | 'SCI' | 'Web of Science' | 'PUBMED' | 'Others';

export interface RegistrationFeeLetterData {
  date: string;
  studentName: string;
  enrollmentNo: string;
  department: string;
  researchSupervisor: string;
  manuscriptTitle: string;
  journalOrConferenceName: string;
  organizerOrPublisher: string;
  indexing: IndexingOption[];
  paperId: string;
  conferenceDate: string;
  venueAndMode: string;
  registrationFee: string;
  supervisorSignatureName: string;
}

const INDEXING_LIST: IndexingOption[] = [
  'Scopus',
  'SCI',
  'Web of Science',
  'PUBMED',
  'Others',
];

function DashedValue({
  value,
  minWidth = '150px',
}: {
  value: string;
  minWidth?: string;
}) {
  return (
    <span
      className="inline-block border-b border-dashed border-black px-1 font-normal leading-tight text-black"
      style={{ minWidth }}
    >
      {value.trim() ? value : '\u00A0'}
    </span>
  );
}

export function RegistrationFeeLetterPreview({
  data,
  templateConfig = DEFAULT_PORTAL_CONFIG.registrationLetter,
}: {
  data: RegistrationFeeLetterData;
  templateConfig?: RegistrationLetterTemplateConfig;
}) {
  return (
    <div className="a4-sheet flex flex-col justify-between text-[13px] leading-[1.45] text-black">
      <div>
        {/* Top Letterhead Header */}
        <div className="flex items-center justify-between gap-6 pb-4">
          <img
            src="/aiher-logo.jpg"
            alt="Adani Institute of Higher Education and Research"
            className="adani-logo-blend h-[74px] w-auto object-contain"
          />
          <div
            className="max-w-[230px] pr-2 text-left uppercase tracking-tight text-black"
            style={{ fontFamily: '"Inter", Arial, sans-serif' }}
          >
            <div className="text-[14px] font-bold leading-snug">
              {templateConfig.facultyTitle}
            </div>
            <div className="mt-0.5 text-[10.5px] font-semibold tracking-wide text-neutral-800">
              {templateConfig.facultySubtitle}
            </div>
          </div>
        </div>

        {/* Date */}
        <div className="mt-3 mb-4 pr-8 text-right text-[13px] font-bold">
          Date:{' '}
          <span className="inline-block min-w-[110px] border-b border-dashed border-black px-1 text-left font-normal">
            {data.date || '\u00A0'}
          </span>
        </div>

        {/* Recipient */}
        <div className="mb-4 whitespace-pre-line text-[13px] leading-[1.35]">
          {templateConfig.recipientLines}
        </div>

        {/* Subject */}
        <div className="my-4 text-center text-[13px] font-bold">
          {templateConfig.subjectLine}
        </div>

        {/* Salutation & Opening */}
        <div className="mb-3">Respected Sir/Madam,</div>
        <p className="mb-4 text-justify leading-[1.4]">
          I respectfully request your approval to proceed with the payment of the registration fee
          for my research paper accepted for presentation/publication as mentioned below:
        </p>

        {/* Student Details Block */}
        <div className="mb-4 space-y-1 text-[12.5px] leading-[1.45]">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <div className="min-w-[260px] flex-1">
              <strong className="font-bold">Student Name:</strong>{' '}
              <DashedValue value={data.studentName} minWidth="165px" />
            </div>
            <div className="shrink-0">
              <strong className="font-bold">Enrolment No.:</strong>{' '}
              <span className="font-bold">[</span>
              <DashedValue value={data.enrollmentNo} minWidth="155px" />
              <span className="font-bold">]</span>
            </div>
          </div>

          <div>
            <strong className="font-bold">Department:</strong>{' '}
            <DashedValue value={data.department} minWidth="240px" />
          </div>

          <div>
            <strong className="font-bold">Research Supervisor:</strong>{' '}
            <DashedValue value={data.researchSupervisor} minWidth="210px" />
          </div>

          <div className="pt-0.5">
            <strong className="font-bold">Title of Manuscript:</strong>{' '}
            <span>&ldquo;</span>
            <span className="inline box-decoration-clone border-b border-dashed border-black px-0.5 font-normal">
              {data.manuscriptTitle.trim()
                ? data.manuscriptTitle
                : '\u00A0'.repeat(78)}
            </span>
            <span>&rdquo;</span>
          </div>
        </div>

        {/* Journal / Conference Details */}
        <div className="mb-4">
          <div className="mb-1.5 text-[13px] font-bold">Journal/Conference Details:</div>
          <ul className="ml-6 list-disc space-y-1.5 text-[12.5px] leading-[1.4]">
            <li>
              <strong className="font-bold">Name of Journal/Conference:</strong>{' '}
              <DashedValue value={data.journalOrConferenceName} minWidth="320px" />
            </li>
            <li>
              <strong className="font-bold">Organizer/Publisher:</strong>{' '}
              <DashedValue value={data.organizerOrPublisher} minWidth="360px" />
            </li>
            <li className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <strong className="font-bold">Indexing:</strong>
              {INDEXING_LIST.map((opt) => {
                const checked = data.indexing.includes(opt);
                return (
                  <span key={opt} className="inline-flex items-center gap-1">
                    <span className="inline-flex h-[13px] w-[13px] items-center justify-center border border-black text-[10px] font-bold leading-none">
                      {checked ? '✓' : ''}
                    </span>
                    <span>
                      {opt}
                      {opt !== 'Others' ? ';' : ''}
                    </span>
                  </span>
                );
              })}
            </li>
            <li>
              <strong className="font-bold">Paper ID/Manuscript ID:</strong>{' '}
              <DashedValue value={data.paperId} minWidth="345px" />
            </li>
            <li>
              <strong className="font-bold">Date of Conference/Publication:</strong>{' '}
              <DashedValue value={data.conferenceDate} minWidth="305px" />
            </li>
            <li>
              <strong className="font-bold">Venue and mode of presentation:</strong>{' '}
              <DashedValue value={data.venueAndMode} minWidth="300px" />
            </li>
            <li>
              <strong className="font-bold">Registration Fee:</strong>{' '}
              <DashedValue value={data.registrationFee} minWidth="380px" />
            </li>
          </ul>
        </div>

        {/* Closing Request */}
        <p className="mb-4 text-justify text-[12.5px] leading-[1.4]">
          The above-mentioned paper has been accepted for presentation/publication, and payment of
          the registration fee is required to complete the registration process. Therefore, I
          kindly request your approval and recommendation to proceed with the registration fee
          payment.
        </p>

        {/* Supervisor's Recommendation */}
        <div className="mb-4 text-[12.5px] leading-[1.4]">
          <div className="font-bold">Supervisor&rsquo;s Recommendation</div>
          <p className="mt-0.5 text-justify">
            I have reviewed the above details and recommend approval to proceed with payment of the
            registration fee for the accepted paper.
          </p>
          <div className="mt-4">
            <strong className="font-bold">Supervisor Name and Signature with Date:</strong>{' '}
            <DashedValue value={data.supervisorSignatureName} minWidth="270px" />
          </div>
          <div className="mt-2">Thank you for your kind consideration.</div>
        </div>
      </div>

      {/* Bottom Signatures & Attachment Checklist */}
      <div className="mt-4 grid grid-cols-12 items-start gap-4 pt-2 text-[12.5px]">
        <div className="col-span-6 space-y-5">
          <div>Yours faithfully,</div>
          <div className="pt-4">
            <div className="font-bold">[Student Name and Signature]</div>
            {data.studentName.trim() && (
              <div className="mt-0.5 text-[11.5px] text-neutral-700">{data.studentName}</div>
            )}
          </div>
          <div className="pt-2">
            <div className="font-bold">Approval Authority</div>
            <div>Approved / Not Approved</div>
          </div>
        </div>

        <div className="col-span-6 pl-2 text-[10.5px] leading-[1.45] text-neutral-900">
          <ol className="space-y-0.5">
            {templateConfig.checklistLines.map((line, idx) => (
              <li key={idx}>{line}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
