import { DEFAULT_PORTAL_CONFIG } from '../../data/mockData';
import type { ProcessingFormTemplateConfig } from '../../types';

export type ApplicantCategory = 'UG' | 'PG' | 'Faculty' | 'PhD Scholar';

export interface ProcessingFeesFormData {
  nameOfApplicant: string;
  category: ApplicantCategory;
  employeeId: string;
  titleOfManuscript: string;
  manuscriptId: string;
  journalName: string;
  articleType: string;
  department: string;
  institute: string;
  mobileNo: string;
  emailId: string;
  processingFeeAmount: string;
  indexingScopus: string;
  checklist: {
    titlePage: boolean;
    acceptedManuscript: boolean;
    acceptanceLetterBank: boolean;
    publisherPan: boolean;
  };
}

const CATEGORIES: ApplicantCategory[] = ['UG', 'PG', 'Faculty', 'PhD Scholar'];

function CheckSquare({ checked }: { checked: boolean }) {
  return (
    <span className="inline-flex h-[12px] w-[12px] shrink-0 items-center justify-center border border-black text-[9.5px] font-bold leading-none">
      {checked ? '✓' : ''}
    </span>
  );
}

export function ProcessingFeesFormPreview({
  data,
  templateConfig = DEFAULT_PORTAL_CONFIG.processingForm,
}: {
  data: ProcessingFeesFormData;
  templateConfig?: ProcessingFormTemplateConfig;
}) {
  const rows: { label: string; value: string }[] = [
    { label: 'Title of Manuscript', value: data.titleOfManuscript },
    { label: 'Manuscript ID', value: data.manuscriptId },
    { label: 'Journal Name', value: data.journalName },
    { label: 'Article Type', value: data.articleType },
    { label: 'Department', value: data.department },
    { label: 'Institute\n(Constitute College Name)', value: data.institute },
    { label: 'Mobile No', value: data.mobileNo },
    { label: 'E-mail ID', value: data.emailId },
    { label: 'Processing Fee Amount', value: data.processingFeeAmount },
    { label: 'Indexing (Scopus)', value: data.indexingScopus },
  ];

  return (
    <div className="a4-sheet flex flex-col justify-between text-[13px] leading-[1.35] text-black">
      <div>
        {/* Centered Header */}
        <div className="text-center">
          <h1 className="text-[21px] font-bold tracking-tight text-black">
            {templateConfig.universityTitle}
          </h1>
          <div className="mt-0.5 text-[12px] text-black">(Deemed to be University)</div>
          <div className="mt-0.5 text-[13px] font-bold text-[#c62828]">
            {templateConfig.departmentSubtitle}
          </div>
        </div>

        {/* Bordered Title Box */}
        <div
          className="mx-auto mt-2.5 mb-5 max-w-[90%] border-[1.5px] border-black px-4 py-1.5 text-center text-[13px] font-bold uppercase tracking-wide text-black"
          style={{ fontFamily: '"Inter", Arial, sans-serif' }}
        >
          {templateConfig.formTitle}
        </div>

        {/* Main 13-Row Table */}
        <table className="w-full border-collapse border border-black text-[12.5px]">
          <tbody>
            <tr>
              <td className="w-[33%] border border-black px-2.5 py-2 font-bold align-middle">
                Name of Applicant
              </td>
              <td className="w-[67%] border border-black px-2.5 py-2 align-middle">
                {data.nameOfApplicant || '\u00A0'}
              </td>
            </tr>

            <tr>
              <td className="border border-black px-2.5 py-2 font-bold align-middle">
                Type of Category
              </td>
              <td className="border border-black px-2.5 py-2 align-middle">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]">
                  {CATEGORIES.map((cat, idx) => (
                    <span key={cat} className="inline-flex items-center gap-1">
                      <span>{cat}</span>
                      <CheckSquare checked={data.category === cat} />
                      {idx < CATEGORIES.length - 1 && <span className="ml-0.5">/</span>}
                    </span>
                  ))}
                </div>
              </td>
            </tr>

            <tr>
              <td className="border border-black px-2.5 py-2 font-bold align-middle">
                Employe ID
              </td>
              <td className="border border-black px-2.5 py-2 align-middle">
                {data.employeeId || '\u00A0'}
              </td>
            </tr>

            {rows.map((row) => (
              <tr key={row.label}>
                <td className="whitespace-pre-line border border-black px-2.5 py-2 font-bold align-middle leading-snug">
                  {row.label}
                </td>
                <td className="border border-black px-2.5 py-2 align-middle">
                  {row.value || '\u00A0'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Declaration */}
        <div className="mt-4">
          <div className="text-center text-[15px] font-bold uppercase tracking-wide">
            DECLARATION
          </div>
          <p className="mt-1.5 text-justify text-[12px] leading-[1.45]">
            {templateConfig.declarationText}
          </p>
        </div>

        {/* Name & Department Sign-off */}
        <div className="mt-6 space-y-1 text-[12.5px]">
          <div>
            Name of Applicant{data.nameOfApplicant ? `: ${data.nameOfApplicant}` : ''}
          </div>
          <div>Department{data.department ? `: ${data.department}` : ''}</div>
        </div>

        {/* Checklist */}
        <div className="mt-6">
          <div className="text-center">
            <div className="text-[13.5px] font-bold underline underline-offset-2">Checklist</div>
            <div className="mt-0.5 text-[11.5px] italic">
              [√ please select-Attached documents as per sequence]
            </div>
          </div>

          <ul className="mt-4 space-y-2 text-[12.5px]">
            <li className="flex items-center gap-2.5">
              <CheckSquare checked={data.checklist.titlePage} />
              <span>{templateConfig.checklistItems[0] ?? 'Manuscript Title Page'}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckSquare checked={data.checklist.acceptedManuscript} />
              <span>{templateConfig.checklistItems[1] ?? 'Accepted Manuscript'}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckSquare checked={data.checklist.acceptanceLetterBank} />
              <span>
                {templateConfig.checklistItems[2] ??
                  'Acceptance Letter with Bank details and Processing Fees to be paid'}
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckSquare checked={data.checklist.publisherPan} />
              <span>{templateConfig.checklistItems[3] ?? 'Journal / Publisher PAN Card'}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Official Use & Contact Box */}
      <div className="mt-6">
        <div className="text-center text-[12px] font-bold">For Official Use</div>
        <div className="mt-2 border-t-[2px] border-black pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-[12px] font-bold">
            <span>
              Amount Sanction:{' '}
              <span className="inline-block w-[135px] border-b border-black">&nbsp;</span>
            </span>
            <span>
              Signature of the Sanctioning Authority{' '}
              <span className="inline-block w-[140px] border-b border-black">&nbsp;</span>
            </span>
          </div>
        </div>

        <div
          className="mt-6 border-[1.5px] border-black px-4 py-2.5 text-center text-[12px] font-bold"
          style={{ fontFamily: '"Inter", Arial, sans-serif' }}
        >
          <div>Any query regarding publication processing Fees contacts on</div>
          <div className="mt-0.5">{templateConfig.contactEmail}</div>
        </div>
      </div>
    </div>
  );
}
