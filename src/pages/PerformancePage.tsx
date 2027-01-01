import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  GraduationCap,
  LineChart,
  Plus,
  RotateCcw,
  Target,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { SEMESTER_PERFORMANCE } from '../data/mockData';
import { DemoNotice, MonoTag, PageHeader } from '../components/ui';

type PerfTab = 'overview' | 'sgpa' | 'cgpa' | 'attendance';

interface SubjectRow {
  id: string;
  name: string;
  credits: number;
  gradePoint: number;
}

interface SemesterRow {
  id: string;
  label: string;
  credits: number;
  sgpa: number;
}

const GRADE_SCALE = [
  { label: 'O (Outstanding)', grade: 'O', point: 10 },
  { label: 'A+ (Excellent)', grade: 'A+', point: 9 },
  { label: 'A (Very Good)', grade: 'A', point: 8 },
  { label: 'B+ (Good)', grade: 'B+', point: 7 },
  { label: 'B (Above Avg)', grade: 'B', point: 6 },
  { label: 'C (Average)', grade: 'C', point: 5 },
  { label: 'P (Pass)', grade: 'P', point: 4 },
  { label: 'F (Fail / KT)', grade: 'F', point: 0 },
];

const DEFAULT_SUBJECTS: SubjectRow[] = SEMESTER_PERFORMANCE[
  SEMESTER_PERFORMANCE.length - 1
].subjects.map((sub, idx) => ({
  id: `sub-${idx}`,
  name: sub.name,
  credits: idx === 0 ? 4 : 3,
  gradePoint: idx === 0 ? 9 : idx === 1 ? 8 : 9,
}));

const DEFAULT_SEMESTERS: SemesterRow[] = SEMESTER_PERFORMANCE.slice(0, 4).map((sem, idx) => ({
  id: `sem-${idx}`,
  label: sem.semester,
  credits: sem.credits,
  sgpa: sem.sgpa,
}));

const INPUT_CLASS =
  'w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100';

export function PerformancePage() {
  const [activeTab, setActiveTab] = useState<PerfTab>('overview');
  const [targetFinal, setTargetFinal] = useState(58);

  // SGPA Calculator State
  const [subjects, setSubjects] = useState<SubjectRow[]>(DEFAULT_SUBJECTS);

  // CGPA & Target Planner State
  const [semesters, setSemesters] = useState<SemesterRow[]>(DEFAULT_SEMESTERS);
  const [percentageMultiplier, setPercentageMultiplier] = useState(9.5);
  const [targetCgpa, setTargetCgpa] = useState(8.5);
  const [upcomingCredits, setUpcomingCredits] = useState(22);

  // Attendance Calculator State
  const [attendedClasses, setAttendedClasses] = useState(54);
  const [totalClasses, setTotalClasses] = useState(66);
  const [requiredPct, setRequiredPct] = useState(75);

  const current = SEMESTER_PERFORMANCE[SEMESTER_PERFORMANCE.length - 1];
  const demoCgpa = (
    SEMESTER_PERFORMANCE.slice(0, 4).reduce((sum, s) => sum + s.sgpa, 0) / 4
  ).toFixed(2);

  // SGPA live calculation
  const sgpaStats = useMemo(() => {
    const totalCredits = subjects.reduce((sum, s) => sum + (Number(s.credits) || 0), 0);
    const totalPoints = subjects.reduce(
      (sum, s) => sum + (Number(s.credits) || 0) * (Number(s.gradePoint) || 0),
      0
    );
    const sgpa = totalCredits > 0 ? totalPoints / totalCredits : 0;
    const percentage = Math.min(100, sgpa * percentageMultiplier);
    return { totalCredits, totalPoints, sgpa, percentage };
  }, [subjects, percentageMultiplier]);

  // CGPA live calculation
  const cgpaStats = useMemo(() => {
    const completedCredits = semesters.reduce((sum, s) => sum + (Number(s.credits) || 0), 0);
    const weightedPoints = semesters.reduce(
      (sum, s) => sum + (Number(s.credits) || 0) * (Number(s.sgpa) || 0),
      0
    );
    const currentCgpa = completedCredits > 0 ? weightedPoints / completedCredits : 0;
    const percentage = Math.min(100, currentCgpa * percentageMultiplier);

    const neededSgpa =
      upcomingCredits > 0
        ? (targetCgpa * (completedCredits + upcomingCredits) - weightedPoints) /
          upcomingCredits
        : 0;

    return { completedCredits, weightedPoints, currentCgpa, percentage, neededSgpa };
  }, [semesters, percentageMultiplier, targetCgpa, upcomingCredits]);

  // Attendance live calculation
  const attendanceStats = useMemo(() => {
    const attended = Math.max(0, Number(attendedClasses) || 0);
    const total = Math.max(attended, Number(totalClasses) || 0);
    const target = Math.min(99, Math.max(1, Number(requiredPct) || 75)) / 100;
    const currentPct = total > 0 ? (attended / total) * 100 : 0;

    if (total === 0) {
      return { currentPct: 0, status: 'empty' as const, count: 0 };
    }

    if (attended / total >= target) {
      const canSkip = Math.max(0, Math.floor(attended / target - total));
      return { currentPct, status: 'safe' as const, count: canSkip };
    } else {
      const mustAttend = Math.max(
        1,
        Math.ceil((target * total - attended) / (1 - target))
      );
      return { currentPct, status: 'short' as const, count: mustAttend };
    }
  }, [attendedClasses, totalClasses, requiredPct]);

  const addSubject = () => {
    setSubjects((prev) => [
      ...prev,
      {
        id: `sub-${Date.now()}`,
        name: `Subject ${prev.length + 1}`,
        credits: 3,
        gradePoint: 8,
      },
    ]);
  };

  const updateSubject = (id: string, patch: Partial<SubjectRow>) => {
    setSubjects((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const removeSubject = (id: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
  };

  const addSemester = () => {
    setSemesters((prev) => [
      ...prev,
      {
        id: `sem-${Date.now()}`,
        label: `Sem ${prev.length + 1}`,
        credits: 22,
        sgpa: 8.0,
      },
    ]);
  };

  const updateSemester = (id: string, patch: Partial<SemesterRow>) => {
    setSemesters((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const removeSemester = (id: string) => {
    setSemesters((prev) => prev.filter((s) => s.id !== id));
  };

  const tabs: { id: PerfTab; label: string; icon: typeof LineChart }[] = [
    { id: 'overview', label: 'Overview & Trend', icon: LineChart },
    { id: 'sgpa', label: 'SGPA Calculator', icon: Calculator },
    { id: 'cgpa', label: 'CGPA & Target Planner', icon: GraduationCap },
    { id: 'attendance', label: 'Attendance Safe-Skip', icon: UserCheck },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        tag="ACADEMIC ANALYTICS & TOOLS"
        title="Academic Performance"
        description="Track SGPA trends, calculate credit-weighted SGPA & CGPA, plan your target score for placements, and check how many classes you can safely skip or need to attend."
      />

      <DemoNotice message="Sample grades and attendance use fictional demo data. Calculators follow the standard 10-point Indian university credit-weighted formula (customizable percentage multiplier) — confirm exact conversion rules with AIHER exam cell." />

      {/* Tool Tabs */}
      <div className="flex flex-wrap gap-2.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition sm:text-[13px] ${
                active
                  ? 'border-[1.5px] border-ink bg-brand-600 text-white shadow-[0_3px_0_#16141f]'
                  : 'border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50/50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Overview & Trend */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <div className="surface-card p-5">
              <div className="font-mono-tag text-[10px] uppercase text-ink-muted">
                Demo CGPA (Sem 1–4)
              </div>
              <div className="font-display mt-2 text-3xl font-bold text-ink">{demoCgpa}</div>
              <div className="mt-1 text-[11px] text-ink-muted">
                ≈ {(Number(demoCgpa) * 9.5).toFixed(1)}% (×9.5)
              </div>
            </div>
            <div className="surface-card p-5">
              <div className="font-mono-tag text-[10px] uppercase text-ink-muted">
                Est. Sem 5 SGPA
              </div>
              <div className="font-display mt-2 text-3xl font-bold text-brand-600">
                {current.sgpa}
              </div>
              <div className="mt-1 text-[11px] text-ink-muted">Projected scale / 10</div>
            </div>
            <div className="surface-card p-5">
              <div className="font-mono-tag text-[10px] uppercase text-ink-muted">
                Sample Attendance
              </div>
              <div className="font-display mt-2 text-3xl font-bold text-ink">
                {current.attendance}%
              </div>
              <div className="mt-1 text-[11px] text-emerald-700">Above 75% threshold</div>
            </div>
            <div className="surface-card p-5">
              <div className="font-mono-tag text-[10px] uppercase text-ink-muted">
                Sample Credits
              </div>
              <div className="font-display mt-2 text-3xl font-bold text-ink">106</div>
              <div className="mt-1 text-[11px] text-ink-muted">Cumulative demo total</div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="surface-card p-5 sm:p-6 lg:col-span-7">
              <div className="flex items-center justify-between gap-2 pb-5">
                <div>
                  <h2 className="font-display text-base font-bold text-ink">
                    SGPA Trend (Example)
                  </h2>
                  <p className="text-xs text-ink-muted">Scale out of 10.0</p>
                </div>
                <MonoTag tone="grey">STATIC FAST CHART</MonoTag>
              </div>

              <div className="flex h-52 items-end justify-around gap-3 border-b border-line pb-2">
                {SEMESTER_PERFORMANCE.map((sem, idx) => {
                  const heightPct = Math.round((sem.sgpa / 10) * 100);
                  const isEst = idx === SEMESTER_PERFORMANCE.length - 1;
                  return (
                    <div key={sem.semester} className="flex flex-1 flex-col items-center gap-2">
                      <span className="font-mono-tag text-xs font-semibold text-ink">
                        {sem.sgpa}
                      </span>
                      <div className="flex h-36 w-full max-w-[54px] items-end rounded-t-xl bg-brand-50">
                        <div
                          style={{ height: `${heightPct}%` }}
                          className={`w-full rounded-t-xl border-[1.5px] border-ink transition-all ${
                            isEst ? 'bg-brand-600' : 'bg-brand-300'
                          }`}
                        />
                      </div>
                      <span className="text-center text-[11px] font-medium text-ink-soft">
                        {sem.semester}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="surface-card space-y-4 p-5 sm:p-6 lg:col-span-5">
              <div>
                <h2 className="font-display text-base font-bold text-ink">
                  Estimated Final Score Explorer
                </h2>
                <p className="text-xs text-ink-muted">
                  Illustrative calculation: Internal (30) + Expected External (70).
                </p>
              </div>

              <label className="block space-y-2 rounded-xl border border-line bg-paper p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-ink">
                  <span>Expected External Exam Score</span>
                  <span className="font-mono-tag text-brand-700">{targetFinal} / 70</span>
                </div>
                <input
                  type="range"
                  min={25}
                  max={70}
                  value={targetFinal}
                  onChange={(e) => setTargetFinal(Number(e.target.value))}
                  className="w-full accent-[#6633a8]"
                />
              </label>

              <div className="space-y-2.5">
                {current.subjects.map((sub) => {
                  const total = sub.internal + targetFinal;
                  return (
                    <div
                      key={sub.code}
                      className="flex items-center justify-between rounded-xl border border-line px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-ink">{sub.name}</div>
                        <div className="font-mono-tag text-[10px] text-ink-muted">
                          {sub.code} · Internal {sub.internal}/{sub.maxInternal}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="font-display text-sm font-bold text-brand-700">
                          {total}/100
                        </div>
                        <div className="text-[10px] text-ink-muted">Est.</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SGPA Calculator */}
      {activeTab === 'sgpa' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="surface-card space-y-4 p-5 sm:p-6 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  Semester SGPA Calculator
                </h2>
                <p className="text-xs text-ink-muted">
                  Credit-weighted formula: Σ(Credits × Grade Point) ÷ Total Credits
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSubjects(DEFAULT_SUBJECTS)}
                  className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink-soft hover:bg-paper"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={addSubject}
                  className="btn-pill-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Subject
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {subjects.map((sub, idx) => (
                <div
                  key={sub.id}
                  className="grid grid-cols-12 items-center gap-2 rounded-xl border border-line bg-paper/60 p-2.5 sm:gap-3"
                >
                  <div className="col-span-12 sm:col-span-5">
                    <label className="sr-only">Subject {idx + 1} name</label>
                    <input
                      type="text"
                      value={sub.name}
                      onChange={(e) => updateSubject(sub.id, { name: e.target.value })}
                      placeholder={`Subject ${idx + 1}`}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="col-span-5 sm:col-span-3">
                    <label className="font-mono-tag mb-0.5 block text-[9px] uppercase text-ink-muted sm:hidden">
                      Credits
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      step={0.5}
                      value={sub.credits}
                      onChange={(e) =>
                        updateSubject(sub.id, {
                          credits: Math.max(0, Number(e.target.value)),
                        })
                      }
                      aria-label="Credits"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="col-span-5 sm:col-span-3">
                    <label className="font-mono-tag mb-0.5 block text-[9px] uppercase text-ink-muted sm:hidden">
                      Grade
                    </label>
                    <select
                      value={sub.gradePoint}
                      onChange={(e) =>
                        updateSubject(sub.id, { gradePoint: Number(e.target.value) })
                      }
                      aria-label="Grade"
                      className={INPUT_CLASS}
                    >
                      {GRADE_SCALE.map((g) => (
                        <option key={g.grade} value={g.point}>
                          {g.grade} ({g.point})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2 flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => removeSubject(sub.id)}
                      disabled={subjects.length <= 1}
                      className="rounded-lg p-2 text-ink-muted hover:bg-rose-50 hover:text-rose-700 disabled:opacity-30"
                      aria-label="Remove subject"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-line bg-white p-3 text-[11px] text-ink-muted">
              <span className="font-semibold text-ink">10-Point Grade Scale: </span>
              {GRADE_SCALE.map((g) => `${g.grade}=${g.point}`).join(' · ')}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-4">
            <div className="corner-frame">
              <div className="surface-card overflow-hidden">
                <div className="adani-spectrum-bar h-1.5 w-full" />
                <div className="space-y-4 p-5 text-center">
                  <MonoTag>LIVE SGPA RESULT</MonoTag>
                  <div className="font-display text-5xl font-bold text-brand-700">
                    {sgpaStats.sgpa.toFixed(2)}
                  </div>
                  <div className="text-xs text-ink-muted">out of 10.00</div>

                  <dl className="grid grid-cols-2 gap-3 border-t border-line pt-4 text-xs">
                    <div className="rounded-xl bg-paper p-3">
                      <dt className="font-mono-tag text-[10px] uppercase text-ink-muted">
                        Total Credits
                      </dt>
                      <dd className="font-display mt-1 text-lg font-bold text-ink">
                        {sgpaStats.totalCredits}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-paper p-3">
                      <dt className="font-mono-tag text-[10px] uppercase text-ink-muted">
                        Grade Points
                      </dt>
                      <dd className="font-display mt-1 text-lg font-bold text-ink">
                        {sgpaStats.totalPoints}
                      </dd>
                    </div>
                  </dl>

                  <div className="rounded-xl border border-brand-200 bg-brand-50/70 px-3 py-2 text-xs text-brand-900">
                    Estimated %:{' '}
                    <span className="font-bold">{sgpaStats.percentage.toFixed(2)}%</span>{' '}
                    <span className="text-[11px] opacity-80">(×{percentageMultiplier})</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CGPA & Target Planner */}
      {activeTab === 'cgpa' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="surface-card space-y-4 p-5 sm:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  Cumulative CGPA Calculator
                </h2>
                <p className="text-xs text-ink-muted">
                  Enter each completed semester&rsquo;s credits and SGPA.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSemesters(DEFAULT_SEMESTERS)}
                  className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink-soft hover:bg-paper"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={addSemester}
                  className="btn-pill-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Sem
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {semesters.map((sem) => (
                <div
                  key={sem.id}
                  className="grid grid-cols-12 items-center gap-2 rounded-xl border border-line bg-paper/60 p-2.5 sm:gap-3"
                >
                  <div className="col-span-12 sm:col-span-4">
                    <input
                      type="text"
                      value={sem.label}
                      onChange={(e) => updateSemester(sem.id, { label: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="col-span-5 sm:col-span-3">
                    <input
                      type="number"
                      min={1}
                      max={40}
                      value={sem.credits}
                      onChange={(e) =>
                        updateSemester(sem.id, {
                          credits: Math.max(0, Number(e.target.value)),
                        })
                      }
                      aria-label="Semester credits"
                      placeholder="Credits"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="col-span-5 sm:col-span-4">
                    <input
                      type="number"
                      min={0}
                      max={10}
                      step={0.01}
                      value={sem.sgpa}
                      onChange={(e) =>
                        updateSemester(sem.id, {
                          sgpa: Math.min(10, Math.max(0, Number(e.target.value))),
                        })
                      }
                      aria-label="Semester SGPA"
                      placeholder="SGPA"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="col-span-2 flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => removeSemester(sem.id)}
                      disabled={semesters.length <= 1}
                      className="rounded-lg p-2 text-ink-muted hover:bg-rose-50 hover:text-rose-700 disabled:opacity-30"
                      aria-label="Remove semester"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <label className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-white p-3.5 text-xs">
              <span className="font-semibold text-ink">
                CGPA → Percentage Multiplier (commonly 9.5 or 10)
              </span>
              <input
                type="number"
                min={5}
                max={12}
                step={0.1}
                value={percentageMultiplier}
                onChange={(e) => setPercentageMultiplier(Number(e.target.value) || 9.5)}
                className="w-24 rounded-lg border border-line-strong px-2.5 py-1.5 text-right text-sm font-semibold text-ink"
              />
            </label>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="surface-card overflow-hidden">
              <div className="adani-spectrum-bar h-1.5 w-full" />
              <div className="space-y-3 p-5 text-center">
                <MonoTag>CURRENT CGPA</MonoTag>
                <div className="font-display text-5xl font-bold text-ink">
                  {cgpaStats.currentCgpa.toFixed(2)}
                </div>
                <div className="text-xs text-ink-soft">
                  ≈{' '}
                  <span className="font-bold text-brand-700">
                    {cgpaStats.percentage.toFixed(2)}%
                  </span>{' '}
                  across {cgpaStats.completedCredits} credits
                </div>
              </div>
            </div>

            {/* Target CGPA Planner */}
            <div className="surface-card space-y-4 p-5">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-brand-600" />
                <h3 className="font-display text-base font-bold text-ink">
                  Target CGPA Planner
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-xs font-semibold text-ink">Target CGPA</span>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    step={0.05}
                    value={targetCgpa}
                    onChange={(e) => setTargetCgpa(Number(e.target.value))}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-semibold text-ink">Upcoming Credits</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={upcomingCredits}
                    onChange={(e) => setUpcomingCredits(Math.max(1, Number(e.target.value)))}
                    className={INPUT_CLASS}
                  />
                </label>
              </div>

              {cgpaStats.neededSgpa <= 10 && cgpaStats.neededSgpa >= 0 ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <div className="font-bold">
                      You need {cgpaStats.neededSgpa.toFixed(2)} SGPA next
                    </div>
                    <p className="mt-0.5 opacity-90">
                      Achievable! Score an average of {cgpaStats.neededSgpa.toFixed(2)} over your
                      next {upcomingCredits} credits to hit {targetCgpa.toFixed(2)} CGPA.
                    </p>
                  </div>
                </div>
              ) : cgpaStats.neededSgpa > 10 ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div>
                    <div className="font-bold">
                      Needs {cgpaStats.neededSgpa.toFixed(2)} SGPA (above 10.0)
                    </div>
                    <p className="mt-0.5 opacity-90">
                      Not reachable in {upcomingCredits} credits alone. Try planning across more
                      remaining semesters or lowering the target slightly.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-3.5 text-xs text-brand-900">
                  You&rsquo;ve already surpassed your target CGPA!
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Attendance Safe-Skip / Recovery Calculator */}
      {activeTab === 'attendance' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="surface-card space-y-5 p-5 sm:p-6 lg:col-span-6">
            <div className="border-b border-line pb-3">
              <h2 className="font-display text-lg font-bold text-ink">
                Attendance Safe-Skip Calculator
              </h2>
              <p className="text-xs text-ink-muted">
                Instantly see how many classes you can skip—or must attend consecutively—to stay
                above your minimum attendance requirement.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5">
                <span className="text-xs font-semibold text-ink">Classes Attended</span>
                <input
                  type="number"
                  min={0}
                  value={attendedClasses}
                  onChange={(e) => setAttendedClasses(Math.max(0, Number(e.target.value)))}
                  className={INPUT_CLASS}
                />
              </label>
              <label className="space-y-1.5">
                <span className="text-xs font-semibold text-ink">Total Classes Held</span>
                <input
                  type="number"
                  min={0}
                  value={totalClasses}
                  onChange={(e) => setTotalClasses(Math.max(0, Number(e.target.value)))}
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            <label className="block space-y-2 rounded-xl border border-line bg-paper p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-ink">
                <span>Required Minimum Attendance</span>
                <span className="font-mono-tag text-brand-700">{requiredPct}%</span>
              </div>
              <input
                type="range"
                min={60}
                max={95}
                value={requiredPct}
                onChange={(e) => setRequiredPct(Number(e.target.value))}
                className="w-full accent-[#6633a8]"
              />
              <div className="flex justify-between text-[10px] text-ink-muted">
                <span>60%</span>
                <span>75% (Standard)</span>
                <span>85%</span>
                <span>95%</span>
              </div>
            </label>
          </div>

          <div className="lg:col-span-6">
            <div className="corner-frame">
              <div className="surface-card overflow-hidden">
                <div className="adani-spectrum-bar h-1.5 w-full" />
                <div className="space-y-5 p-6 text-center">
                  <MonoTag
                    tone={
                      attendanceStats.status === 'safe'
                        ? 'purple'
                        : attendanceStats.status === 'short'
                        ? 'dark'
                        : 'grey'
                    }
                  >
                    CURRENT ATTENDANCE
                  </MonoTag>

                  <div
                    className={`font-display text-5xl font-bold ${
                      attendanceStats.status === 'short' ? 'text-rose-600' : 'text-emerald-700'
                    }`}
                  >
                    {attendanceStats.currentPct.toFixed(1)}%
                  </div>

                  {/* Visual progress bar */}
                  <div className="relative h-3 w-full overflow-hidden rounded-full bg-zinc-200">
                    <div
                      style={{ width: `${Math.min(100, attendanceStats.currentPct)}%` }}
                      className={`h-full rounded-full transition-all ${
                        attendanceStats.status === 'short' ? 'bg-rose-500' : 'bg-emerald-600'
                      }`}
                    />
                    <div
                      style={{ left: `${requiredPct}%` }}
                      className="absolute top-0 h-full w-0.5 bg-ink"
                      title={`Target: ${requiredPct}%`}
                    />
                  </div>

                  {attendanceStats.status === 'safe' ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
                      <div className="font-bold">
                        Safe zone! You can skip up to{' '}
                        <span className="font-display text-lg">{attendanceStats.count}</span>{' '}
                        more {attendanceStats.count === 1 ? 'class' : 'classes'}.
                      </div>
                      <p className="mt-1 text-xs opacity-90">
                        Missing {attendanceStats.count} classes still keeps you at or above{' '}
                        {requiredPct}%.
                      </p>
                    </div>
                  ) : attendanceStats.status === 'short' ? (
                    <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-sm text-rose-900">
                      <div className="font-bold">
                        Attend the next{' '}
                        <span className="font-display text-lg">{attendanceStats.count}</span>{' '}
                        {attendanceStats.count === 1 ? 'class' : 'classes'} in a row
                      </div>
                      <p className="mt-1 text-xs opacity-90">
                        No skips until then to recover back to {requiredPct}% attendance.
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-line bg-paper p-4 text-xs text-ink-muted">
                      Enter your attended and total classes held to calculate.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
