import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Calculator,
  Terminal,
  HelpCircle,
  Clock,
  Map,
  Sparkles,
  CheckCircle2,
  XCircle,
  RotateCw,
  Play,
} from 'lucide-react';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface MathStep {
  stepNumber: number;
  title: string;
  expression: string;
  reasoning: string;
}

interface RoadmapWeek {
  week: number;
  theme: string;
  hoursPerDay: string;
  milestones: string[];
  projectTask: string;
}

export const LearningTutorTab: React.FC<{
  referenceNotes?: string;
  onMilestoneToggle?: (completedCount: number) => void;
}> = ({ referenceNotes = '', onMilestoneToggle }) => {
  const [subMode, setSubMode] = useState<'tutor' | 'math' | 'lesson' | 'quiz' | 'roadmap'>('tutor');
  const [loading, setLoading] = useState(false);

  // 1. AI Personal Tutor State
  const [tutorSubject, setTutorSubject] = useState('Machine Learning & Neural Networks');
  const [tutorLevel, setTutorLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [tutorQuestion, setTutorQuestion] = useState('Why does Layer Normalization stabilize Transformer training compared to Batch Normalization?');
  const [tutorResult, setTutorResult] = useState<{
    explanation: string;
    analogy: string;
    keyConcepts: string[];
    practiceQuestion: string;
    hint: string;
  }>({
    explanation: 'Layer Normalization normalizes across all features for each individual sample independently, so statistics stay consistent regardless of batch size or sequence length.',
    analogy: 'Think of grading every student against their own full exam profile rather than comparing across whoever happens to be in the room that hour.',
    keyConcepts: ['Per-token statistics', 'Batch-size independence', 'Gradient stability'],
    practiceQuestion: 'What happens if a batch size of 1 is used with standard Batch Normalization?',
    hint: 'Consider what the variance across a single sample equals.',
  });

  // 2. Mathematical Problem Solver State
  const [mathInput, setMathInput] = useState('Find the derivative of f(x) = x^3 * ln(x) and evaluate f\'(e)');
  const [mathResult, setMathResult] = useState<{
    problemType: string;
    steps: MathStep[];
    finalAnswer: string;
    verification: string;
  }>({
    problemType: 'Differential Calculus (Product Rule)',
    steps: [
      { stepNumber: 1, title: 'Apply Product Rule', expression: "f'(x) = d/dx[x^3] * ln(x) + x^3 * d/dx[ln(x)]", reasoning: 'Differentiate each factor in u*v.' },
      { stepNumber: 2, title: 'Simplify Derivatives', expression: "f'(x) = 3x^2 * ln(x) + x^3 * (1/x) = x^2 * (3ln(x) + 1)", reasoning: 'Cancel one power of x and factor out x^2.' },
      { stepNumber: 3, title: 'Evaluate at x = e', expression: "f'(e) = e^2 * (3*ln(e) + 1) = e^2 * (3*1 + 1) = 4e^2", reasoning: 'Since ln(e) = 1.' },
    ],
    finalAnswer: "f'(x) = x^2(3ln(x) + 1), and f'(e) = 4e^2",
    verification: 'Numerical slope check around x = 2.718 confirms ~29.556 = 4 * e^2.',
  });

  // 3. Interactive Coding Lesson State
  const [lessonLang, setLessonLang] = useState('JavaScript');
  const [lessonTopic, setLessonTopic] = useState('Closures and Memoization');
  const [lessonData, setLessonData] = useState({
    lessonTitle: 'JavaScript Closures & Memoization Cache',
    conceptSummary: 'A closure allows an inner function to retain access to an outer Map cache even after the factory function returns.',
    exampleCode: `function makeCounter(start = 0) {\n  let count = start;\n  return () => ++count;\n}`,
    challengePrompt: 'Complete memoizeSquare(n) so repeated calls return cached values in O(1).',
    starterCode: `function createSquaredCache() {\n  const cache = {};\n  return function(n) {\n    if (cache[n] !== undefined) return cache[n];\n    cache[n] = n * n;\n    return cache[n];\n  };\n}\nconst sq = createSquaredCache();\nconsole.log("sq(9) =", sq(9), "| cached sq(9) =", sq(9));`,
    solutionCode: `function createSquaredCache() {\n  const cache = {};\n  return (n) => (n in cache ? cache[n] : (cache[n] = n * n));\n}`,
    hint: 'Check if n is already a key in cache before computing n * n.',
  });
  const [lessonEditorCode, setLessonEditorCode] = useState(lessonData.starterCode);
  const [lessonRunOutput, setLessonRunOutput] = useState<string | null>(null);

  // 4. Quiz Generator & Exam Preparation Mode State
  const [quizTopic, setQuizTopic] = useState('Operating Systems & Asynchronous Architecture');
  const [quizDifficulty, setQuizDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([
    {
      id: 'q1',
      question: 'Which concurrency primitive suspends execution without blocking an OS thread in JavaScript?',
      options: ['Busy wait loop', 'async / await with Promises', 'POSIX fork()', 'Spinlock'],
      correctIndex: 1,
      explanation: 'async/await yields control back to the event loop while waiting for I/O.',
    },
    {
      id: 'q2',
      question: 'What time complexity does hash table average-case lookup achieve?',
      options: ['O(n^2)', 'O(n log n)', 'O(log n)', 'O(1)'],
      correctIndex: 3,
      explanation: 'With a well-distributed hash function, bucket lookup runs in constant O(1) expected time.',
    },
  ]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Exam Prep Mode & Timer
  const [examModeActive, setExamModeActive] = useState(false);
  const [examSecondsLeft, setExamSecondsLeft] = useState(600);
  const [examData, setExamData] = useState({
    examTitle: 'Technical Interview & Systems Exam Prep',
    highYieldTopics: ['Concurrency vs Parallelism', 'Big-O Complexity Analysis', 'Relational Indexing'],
    commonTraps: ['Confusing mutex with semaphore ownership', 'Off-by-one boundaries in binary search'],
    flashcards: [
      { front: 'ACID Properties in Databases', back: 'Atomicity, Consistency, Isolation, Durability.' },
      { front: 'What triggers a stack overflow?', back: 'Unbounded recursion exceeding the call stack limit.' },
    ],
    checklist: ['Review 20 core flashcards', 'Complete timed 10-min practice set', 'Inspect weak-spot explanations'],
  });
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!examModeActive) return;
    const id = setInterval(() => {
      setExamSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [examModeActive]);

  // 5. Personalized Learning Roadmap State
  const [roadmapGoal, setRoadmapGoal] = useState('Master Full-Stack AI Engineering');
  const [roadmapWeeksInput, setRoadmapWeeksInput] = useState('4');
  const [roadmapHoursInput, setRoadmapHoursInput] = useState('2');
  const [roadmapData, setRoadmapData] = useState<{
    roadmapTitle: string;
    overview: string;
    weeks: RoadmapWeek[];
  }>({
    roadmapTitle: '4-Week Full-Stack AI Engineering Track',
    overview: 'Structured path combining TypeScript backends, Gemini structured APIs, RAG pipelines, and React interfaces.',
    weeks: [
      { week: 1, theme: 'TypeScript & Server APIs', hoursPerDay: '2 hrs/day', milestones: ['Build REST API in Express', 'Validate payloads cleanly'], projectTask: 'Create typed task service' },
      { week: 2, theme: 'Gemini SDK & Prompt Engineering', hoursPerDay: '2 hrs/day', milestones: ['Implement structured JSON outputs', 'Add multimodal document parsing'], projectTask: 'Build PDF Summarizer route' },
      { week: 3, theme: 'Retrieval & Memory Systems', hoursPerDay: '2 hrs/day', milestones: ['Index chunked documents', 'Design citation-backed QA'], projectTask: 'Build RAG search index' },
      { week: 4, theme: 'Production UI & Testing', hoursPerDay: '2 hrs/day', milestones: ['Write Vitest unit suite', 'Deploy responsive React frontend'], projectTask: 'Ship end-to-end AI workspace' },
    ],
  });
  const [completedMilestones, setCompletedMilestones] = useState<Record<string, boolean>>({});

  const toggleMilestone = (key: string) => {
    setCompletedMilestones((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      const doneCount = Object.values(next).filter(Boolean).length;
      onMilestoneToggle?.(doneCount);
      return next;
    });
  };

  const callKnowledgeApi = async (mode: string, payload: Record<string, any>) => {
    setLoading(true);
    try {
      const res = await fetch('/api/knowledge/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, ...payload }),
      });
      if (!res.ok) throw new Error('Request failed');
      return await res.json();
    } finally {
      setLoading(false);
    }
  };

  const handleRunLessonJs = () => {
    const out: string[] = [];
    const customConsole = {
      log: (...a: any[]) => out.push(a.map((x) => (typeof x === 'object' ? JSON.stringify(x) : String(x))).join(' ')),
      warn: (...a: any[]) => out.push(a.map(String).join(' ')),
      error: (...a: any[]) => out.push(a.map(String).join(' ')),
    };
    try {
      const fn = new Function('console', lessonEditorCode);
      fn(customConsole);
      setLessonRunOutput(out.join('\n') || 'Executed cleanly with zero console output.');
    } catch (err: any) {
      setLessonRunOutput(`Error: ${err?.message || String(err)}`);
    }
  };

  const quizScore = quizQuestions.reduce(
    (acc, q) => (selectedAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  return (
    <div className="space-y-4">
      {/* Sub-navigation bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-900/90 border border-slate-800">
        {[
          { id: 'tutor', label: 'AI Personal Tutor', icon: GraduationCap },
          { id: 'math', label: 'Math Solver', icon: Calculator },
          { id: 'lesson', label: 'Coding Lessons', icon: Terminal },
          { id: 'quiz', label: 'Quiz & Exam Prep', icon: HelpCircle },
          { id: 'roadmap', label: 'Learning Roadmap', icon: Map },
        ].map((item) => {
          const Icon = item.icon;
          const active = subMode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubMode(item.id as any)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                active ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. AI Personal Tutor */}
      {subMode === 'tutor' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={tutorSubject}
              onChange={(e) => setTutorSubject(e.target.value)}
              placeholder="Subject (e.g. Linear Algebra, React Hooks, Thermodynamics)"
              className="sm:w-64 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            />
            <select
              value={tutorLevel}
              onChange={(e) => setTutorLevel(e.target.value as any)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-cyan-200 focus:outline-none"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <input
              type="text"
              value={tutorQuestion}
              onChange={(e) => setTutorQuestion(e.target.value)}
              placeholder="Ask your personal tutor anything..."
              className="flex-1 min-w-[220px] bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                const data = await callKnowledgeApi('tutor', {
                  prompt: tutorQuestion,
                  content: referenceNotes,
                  extra: { subject: tutorSubject, level: tutorLevel },
                });
                if (data?.explanation) setTutorResult(data);
              }}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{loading ? 'Teaching...' : 'Ask Tutor'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
            <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-2 text-xs">
              <div className="font-bold text-cyan-300">Concept Explanation ({tutorLevel})</div>
              <p className="text-slate-200 leading-relaxed">{tutorResult.explanation}</p>
              <div className="pt-1 border-t border-slate-800">
                <span className="text-emerald-300 font-semibold">Intuitive Analogy: </span>
                <span className="text-slate-300">{tutorResult.analogy}</span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-2 text-xs">
              <div className="font-bold text-cyan-300">Key Takeaways & Check-in</div>
              <ul className="list-disc list-inside text-slate-300 space-y-1">
                {(tutorResult.keyConcepts || []).map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
              <div className="p-2.5 rounded bg-slate-950 border border-slate-800 space-y-1">
                <div className="text-amber-300 font-semibold">Practice Check: {tutorResult.practiceQuestion}</div>
                <div className="text-[11px] text-slate-400">Hint: {tutorResult.hint}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Mathematical Problem Solver */}
      {subMode === 'math' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={mathInput}
              onChange={(e) => setMathInput(e.target.value)}
              onKeyDown={async (e) => {
                if (e.key === 'Enter') {
                  const data = await callKnowledgeApi('math', { prompt: mathInput });
                  if (data?.steps) setMathResult(data);
                }
              }}
              placeholder="Enter equation, integral, matrix problem, or word problem..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                const data = await callKnowledgeApi('math', { prompt: mathInput });
                if (data?.steps) setMathResult(data);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>{loading ? 'Solving...' : 'Solve Step-by-Step'}</span>
            </button>
          </div>

          <div className="text-xs text-cyan-300 font-bold">{mathResult.problemType}</div>
          <div className="space-y-2">
            {(mathResult.steps || []).map((st) => (
              <div key={st.stepNumber} className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1 text-xs">
                <div className="font-bold text-slate-100">
                  Step {st.stepNumber}: {st.title}
                </div>
                <div className="text-cyan-200 bg-slate-950 px-2.5 py-1.5 rounded border border-slate-800">
                  {st.expression}
                </div>
                <div className="text-[11px] text-slate-400">{st.reasoning}</div>
              </div>
            ))}
          </div>
          <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-700/60 text-xs space-y-1">
            <div className="font-bold text-emerald-300">Final Answer: {mathResult.finalAnswer}</div>
            <div className="text-[11px] text-slate-300">{mathResult.verification}</div>
          </div>
        </div>
      )}

      {/* 3. Interactive Coding Lessons */}
      {subMode === 'lesson' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={lessonLang}
              onChange={(e) => setLessonLang(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-cyan-200 focus:outline-none"
            >
              <option value="JavaScript">JavaScript</option>
              <option value="Python">Python</option>
              <option value="TypeScript">TypeScript</option>
              <option value="C++">C++</option>
              <option value="Java">Java</option>
            </select>
            <input
              type="text"
              value={lessonTopic}
              onChange={(e) => setLessonTopic(e.target.value)}
              placeholder="Topic (e.g. Recursion, Binary Search, Promises)"
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                const data = await callKnowledgeApi('coding_lesson', {
                  prompt: lessonTopic,
                  extra: { language: lessonLang },
                });
                if (data?.lessonTitle) {
                  setLessonData(data);
                  setLessonEditorCode(data.starterCode || '');
                  setLessonRunOutput(null);
                }
              }}
              className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              {loading ? 'Generating...' : 'Load Lesson'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2 text-xs">
              <div className="font-bold text-cyan-200">{lessonData.lessonTitle}</div>
              <p className="text-slate-300 leading-relaxed">{lessonData.conceptSummary}</p>
              <pre className="p-2.5 rounded bg-slate-950 border border-slate-800 text-[11px] text-cyan-200 overflow-x-auto">
                {lessonData.exampleCode}
              </pre>
              <div className="p-2.5 rounded bg-amber-950/30 border border-amber-800/50 text-[11px] text-amber-200">
                Challenge: {lessonData.challengePrompt}
                <div className="text-slate-400 mt-1">Hint: {lessonData.hint}</div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-300">Interactive Practice Sandbox</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLessonEditorCode(lessonData.solutionCode)}
                    className="px-2 py-1 rounded bg-slate-800 text-[11px] text-slate-300 cursor-pointer"
                  >
                    Show Solution
                  </button>
                  {lessonLang === 'JavaScript' && (
                    <button
                      type="button"
                      onClick={handleRunLessonJs}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 text-slate-950 font-bold text-[11px] cursor-pointer"
                    >
                      <Play className="w-3 h-3" />
                      <span>Run</span>
                    </button>
                  )}
                </div>
              </div>
              <textarea
                value={lessonEditorCode}
                onChange={(e) => setLessonEditorCode(e.target.value)}
                rows={9}
                spellCheck={false}
                className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-xs text-cyan-100 focus:outline-none focus:border-cyan-400"
              />
              {lessonRunOutput && (
                <pre className="p-2 rounded bg-slate-950 border border-slate-800 text-[11px] text-emerald-300 whitespace-pre-wrap">
                  {lessonRunOutput}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. Quiz Generator & Exam Preparation Mode */}
      {subMode === 'quiz' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-1 min-w-[240px] gap-2">
                <input
                  type="text"
                  value={quizTopic}
                  onChange={(e) => setQuizTopic(e.target.value)}
                  placeholder="Enter subject or leave notes loaded to quiz yourself..."
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
                />
                <select
                  value={quizDifficulty}
                  onChange={(e) => setQuizDifficulty(e.target.value as any)}
                  className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-cyan-200"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
                <button
                  type="button"
                  disabled={loading}
                  onClick={async () => {
                    const data = await callKnowledgeApi('quiz', {
                      prompt: quizTopic,
                      content: referenceNotes,
                      extra: { difficulty: quizDifficulty, count: 5 },
                    });
                    if (Array.isArray(data?.questions)) {
                      setQuizQuestions(data.questions);
                      setSelectedAnswers({});
                      setQuizSubmitted(false);
                    }
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
                >
                  {loading ? 'Building...' : 'Generate Quiz'}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    setExamModeActive(!examModeActive);
                    if (!examModeActive) {
                      setExamSecondsLeft(600);
                      const data = await callKnowledgeApi('exam_prep', {
                        prompt: quizTopic,
                        content: referenceNotes,
                      });
                      if (data?.flashcards) setExamData(data);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    examModeActive
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-900 text-amber-300 border-amber-700/70'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {examModeActive
                      ? `Exam Timer: ${Math.floor(examSecondsLeft / 60)}:${String(examSecondsLeft % 60).padStart(2, '0')}`
                      : 'Start Exam Prep Mode'}
                  </span>
                </button>
              </div>
            </div>

            {/* Interactive Quiz List */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              {quizQuestions.map((q, qIdx) => (
                <div key={q.id} className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2 text-xs">
                  <div className="font-bold text-slate-100">
                    {qIdx + 1}. {q.question}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {q.options.map((opt, optIdx) => {
                      const chosen = selectedAnswers[q.id] === optIdx;
                      const isCorrect = q.correctIndex === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => !quizSubmitted && setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={`text-left px-3 py-2 rounded border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                            quizSubmitted
                              ? isCorrect
                                ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200'
                                : chosen
                                ? 'bg-rose-950/60 border-rose-500 text-rose-200'
                                : 'bg-slate-950 border-slate-800 text-slate-400'
                              : chosen
                              ? 'bg-cyan-950/80 border-cyan-400 text-cyan-100'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <span>{opt}</span>
                          {quizSubmitted && isCorrect && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                          {quizSubmitted && chosen && !isCorrect && <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <div className="text-[11px] text-cyan-300 pt-1">
                      Explanation: {q.explanation}
                    </div>
                  )}
                </div>
              ))}

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setQuizSubmitted(true)}
                  className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Submit Quiz
                </button>
                {quizSubmitted && (
                  <div className="text-xs font-bold text-emerald-300 tabular-nums">
                    Score: {quizScore} / {quizQuestions.length} ({Math.round((quizScore / Math.max(1, quizQuestions.length)) * 100)}%)
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Exam Preparation Flashcards & High-Yield Traps */}
          {examModeActive && (
            <div className="p-4 rounded-xl border border-amber-800/60 bg-slate-950/80 space-y-3">
              <div className="text-xs font-bold text-amber-300">
                {examData.examTitle} · High-Yield Topics & Flashcards
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                  <div className="font-semibold text-cyan-300">High-Yield Focus</div>
                  {examData.highYieldTopics.map((t, i) => (
                    <div key={i} className="text-slate-300">• {t}</div>
                  ))}
                </div>
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                  <div className="font-semibold text-rose-300">Common Exam Traps</div>
                  {examData.commonTraps.map((t, i) => (
                    <div key={i} className="text-slate-300">• {t}</div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {examData.flashcards.map((fc, idx) => {
                  const flipped = !!flippedCards[idx];
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setFlippedCards((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                      className="p-3 rounded-lg bg-slate-900 hover:bg-slate-800/80 border border-cyan-900/70 text-left space-y-1.5 cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>{flipped ? 'Answer' : 'Question'}</span>
                        <RotateCw className="w-3 h-3" />
                      </div>
                      <div className="text-xs text-cyan-100">{flipped ? fc.back : fc.front}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. Personalized Learning Roadmap */}
      {subMode === 'roadmap' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={roadmapGoal}
              onChange={(e) => setRoadmapGoal(e.target.value)}
              placeholder="Learning goal (e.g. Become a Rust Systems Engineer)"
              className="flex-1 min-w-[200px] bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            />
            <input
              type="number"
              min={1}
              max={24}
              value={roadmapWeeksInput}
              onChange={(e) => setRoadmapWeeksInput(e.target.value)}
              className="w-20 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-cyan-200"
              title="Duration (Weeks)"
            />
            <input
              type="number"
              min={0.5}
              max={12}
              step={0.5}
              value={roadmapHoursInput}
              onChange={(e) => setRoadmapHoursInput(e.target.value)}
              className="w-20 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-cyan-200"
              title="Hours per day"
            />
            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                const data = await callKnowledgeApi('roadmap', {
                  prompt: roadmapGoal,
                  extra: { level: tutorLevel, weeks: roadmapWeeksInput, hoursPerDay: roadmapHoursInput },
                });
                if (Array.isArray(data?.weeks)) setRoadmapData(data);
              }}
              className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              {loading ? 'Planning...' : 'Build Roadmap'}
            </button>
          </div>

          <div className="text-xs">
            <div className="font-bold text-cyan-200">{roadmapData.roadmapTitle}</div>
            <div className="text-slate-400 mt-0.5">{roadmapData.overview}</div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {roadmapData.weeks.map((wk) => (
              <div key={wk.week} className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2 text-xs">
                <div className="flex items-center justify-between font-bold text-cyan-300">
                  <span>Week {wk.week}: {wk.theme}</span>
                  <span className="text-[11px] text-slate-400">{wk.hoursPerDay}</span>
                </div>
                <div className="space-y-1">
                  {wk.milestones.map((m, idx) => {
                    const key = `${wk.week}-${idx}`;
                    const checked = !!completedMilestones[key];
                    return (
                      <label key={key} className="flex items-center gap-2 text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMilestone(key)}
                          className="accent-cyan-400"
                        />
                        <span className={checked ? 'line-through text-slate-500' : ''}>{m}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="text-[11px] text-emerald-300 pt-1 border-t border-slate-800">
                  Capstone Project: {wk.projectTask}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
