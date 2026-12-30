import React, { useState, useEffect, useRef } from 'react';
import {
  Code2,
  Play,
  Bug,
  Sparkles,
  Copy,
  Check,
  Mic,
  MicOff,
  Wrench,
  AlertTriangle,
  CheckCircle2,
  Download,
  BookOpen,
  ShieldCheck,
  FlaskConical,
  FolderTree,
  GitBranch,
  Database,
} from 'lucide-react';
import { ProjectWebsiteBuilderTab } from './coding/ProjectWebsiteBuilderTab';
import { GitHubTerminalTab } from './coding/GitHubTerminalTab';
import { SqlApiTesterTab } from './coding/SqlApiTesterTab';

interface CodingAssistantPageProps {
  effectiveAccentColor?: string;
  onSendDirective?: (text: string) => void;
}

type SupportedLanguage = 'python' | 'javascript' | 'typescript' | 'cpp' | 'java';

interface CodeDiagnostic {
  line: number;
  severity: 'error' | 'warning' | 'info';
  title: string;
  explanation: string;
  suggestion: string;
}

interface LineExplanationItem {
  lineRange: string;
  snippet: string;
  explanation: string;
  concept: string;
}

interface ReviewFinding {
  category: string;
  severity: 'high' | 'medium' | 'low';
  line: number;
  issue: string;
  recommendation: string;
}

interface UnitTestResult {
  framework: string;
  testCode: string;
  testCases: { name: string; type: string; description: string }[];
  runCommand: string;
}

const STARTER_SNIPPETS: Record<SupportedLanguage, string> = {
  python: `# Python Automation & Retry Worker
import time

def dispatch_with_retry(target: str, retries: int = 3) -> bool:
    for attempt in range(1, retries + 1):
        try:
            print(f"Dispatching {target} (Attempt {attempt})")
            return True
        except Exception as exc:
            print(f"Attempt {attempt} failed: {exc}")
            time.sleep(0.5)
    return False

if __name__ == "__main__":
    dispatch_with_retry("telemetry-sync", 3)`,
  javascript: `// JavaScript Event Dispatcher (Executable Live in Sandbox)
function dispatchTaskWithRetry(target, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log("Dispatching " + target + " (Attempt " + attempt + ")");
      return { ok: true, target, attempt };
    } catch (error) {
      console.warn("Attempt " + attempt + " failed:", error);
    }
  }
  return { ok: false, target };
}

const outcome = dispatchTaskWithRetry("telemetry-node", 3);
console.log("Result:", JSON.stringify(outcome));`,
  typescript: `// TypeScript Asynchronous Task Dispatcher
export interface TaskPayload {
  id: string;
  target: string;
  retries: number;
}

export async function dispatchTaskWithRetry(task: TaskPayload): Promise<boolean> {
  for (let attempt = 1; attempt <= task.retries; attempt++) {
    try {
      console.log(\`Dispatching \${task.target} (Attempt \${attempt})\`);
      return true;
    } catch (error) {
      console.warn(\`Attempt \${attempt} failed:\`, error);
    }
  }
  return false;
}`,
  cpp: `// C++20 Concurrent Sensor Logger
#include <iostream>
#include <string>
#include <vector>

bool dispatchTaskWithRetry(const std::string& target, int retries) {
    for (int attempt = 1; attempt <= retries; ++attempt) {
        std::cout << "Dispatching " << target << " (Attempt " << attempt << ")\\n";
        return true;
    }
    return false;
}

int main() {
    dispatchTaskWithRetry("radar-core", 3);
    return 0;
}`,
  java: `// Java 21 Resilient Worker Service
public class TaskDispatcher {
    public static boolean dispatchWithRetry(String target, int retries) {
        for (int attempt = 1; attempt <= retries; attempt++) {
            System.out.println("Dispatching " + target + " (Attempt " + attempt + ")");
            return true;
        }
        return false;
    }

    public static void main(String[] args) {
        dispatchWithRetry("telemetry-queue", 3);
    }
}`,
};

export const CodingAssistantPage: React.FC<CodingAssistantPageProps> = ({
  effectiveAccentColor = '#06b6d4',
}) => {
  const [activeWorkspace, setActiveWorkspace] = useState<'editor' | 'builders' | 'devops' | 'sql_api'>('editor');
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>('python');
  const [codePrompt, setCodePrompt] = useState('Build an asynchronous task dispatcher with exponential backoff retry');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [executionOutput, setExecutionOutput] = useState<string | null>(null);

  // Voice-Controlled Coding State
  const [isVoiceCoding, setIsVoiceCoding] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState<string>('');
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Code Editor Buffer
  const [generatedCode, setGeneratedCode] = useState<string>(STARTER_SNIPPETS.python);

  // Analysis Panel State (Diagnostics, Line-by-Line, Code Review, Unit Tests)
  const [analysisTab, setAnalysisTab] = useState<'errors' | 'explain' | 'review' | 'tests'>('errors');
  const [autoDetectEnabled, setAutoDetectEnabled] = useState(true);
  const [diagnostics, setDiagnostics] = useState<CodeDiagnostic[]>([]);
  const [aiFixedCode, setAiFixedCode] = useState<string | null>(null);
  const [errorSummary, setErrorSummary] = useState<string>('Live syntax & bug monitor active.');

  // Line-by-Line Explanation State
  const [explainOverview, setExplainOverview] = useState<string>('Click "Explain Lines" to analyze every line and concept in your code.');
  const [explainComplexity, setExplainComplexity] = useState<string>('');
  const [lineExplanations, setLineExplanations] = useState<LineExplanationItem[]>([]);

  // Code Review State
  const [reviewSummary, setReviewSummary] = useState<string>('Click "Code Review" to audit security, performance, and maintainability.');
  const [reviewVerdict, setReviewVerdict] = useState<string>('');
  const [reviewFindings, setReviewFindings] = useState<ReviewFinding[]>([]);
  const [refactoredCode, setRefactoredCode] = useState<string | null>(null);

  // Automated Unit Tests State
  const [unitTestResult, setUnitTestResult] = useState<UnitTestResult | null>(null);

  // Real-time local syntax & bug scanner
  useEffect(() => {
    if (!autoDetectEnabled) return;

    const timer = setTimeout(() => {
      const found: CodeDiagnostic[] = [];
      const lines = generatedCode.split('\n');
      let openParens = 0;
      let openBraces = 0;
      let openBrackets = 0;

      lines.forEach((lineText, idx) => {
        const lineNum = idx + 1;
        for (const ch of lineText) {
          if (ch === '(') openParens++;
          if (ch === ')') openParens--;
          if (ch === '{') openBraces++;
          if (ch === '}') openBraces--;
          if (ch === '[') openBrackets++;
          if (ch === ']') openBrackets--;
        }

        if (selectedLanguage === 'python') {
          const trimmed = lineText.trim();
          if (
            (trimmed.startsWith('def ') ||
              trimmed.startsWith('if ') ||
              trimmed.startsWith('for ') ||
              trimmed.startsWith('while ') ||
              trimmed.startsWith('class ')) &&
            !trimmed.endsWith(':') &&
            !trimmed.includes('#')
          ) {
            found.push({
              line: lineNum,
              severity: 'error',
              title: 'Missing trailing colon (:)',
              explanation: `Python block header on line ${lineNum} is missing ":" at the end.`,
              suggestion: `${trimmed}:`,
            });
          }
        }

        if (/\bconsole\.lo\b/.test(lineText)) {
          found.push({
            line: lineNum,
            severity: 'error',
            title: 'Typo: console.lo is not a function',
            explanation: 'Did you mean console.log(...) ?',
            suggestion: lineText.replace('console.lo(', 'console.log('),
          });
        }

        if (/\bvar\s+/.test(lineText) && (selectedLanguage === 'typescript' || selectedLanguage === 'javascript')) {
          found.push({
            line: lineNum,
            severity: 'warning',
            title: 'Legacy "var" declaration',
            explanation: 'Prefer "const" or "let" for predictable block scoping.',
            suggestion: lineText.replace(/\bvar\s+/, 'const '),
          });
        }
      });

      if (openParens !== 0) {
        found.push({
          line: lines.length,
          severity: 'error',
          title: 'Unbalanced parentheses ( )',
          explanation: `Detected ${Math.abs(openParens)} unmatched parenthesis token(s).`,
          suggestion: 'Balance opening "(" and closing ")" delimiters.',
        });
      }
      if (openBraces !== 0) {
        found.push({
          line: lines.length,
          severity: 'error',
          title: 'Unbalanced curly braces { }',
          explanation: `Detected ${Math.abs(openBraces)} unmatched brace token(s).`,
          suggestion: 'Balance opening "{" and closing "}" blocks.',
        });
      }
      if (openBrackets !== 0) {
        found.push({
          line: lines.length,
          severity: 'error',
          title: 'Unbalanced square brackets [ ]',
          explanation: `Detected ${Math.abs(openBrackets)} unmatched bracket token(s).`,
          suggestion: 'Close all array or index brackets.',
        });
      }

      setDiagnostics(found);
      if (found.length === 0) {
        setErrorSummary('Auto-scanner: No local syntax issues detected.');
      } else {
        setErrorSummary(`Auto-scanner flagged ${found.length} issue(s) automatically.`);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [generatedCode, selectedLanguage, autoDetectEnabled]);

  const handleLanguageChange = (lang: SupportedLanguage) => {
    setSelectedLanguage(lang);
    const currentIsDefault = Object.values(STARTER_SNIPPETS).some(
      (s) => s.trim() === generatedCode.trim()
    );
    if (currentIsDefault || !generatedCode.trim()) {
      setGeneratedCode(STARTER_SNIPPETS[lang]);
    }
  };

  const executeVoiceOrPromptCoding = async (instructionText: string) => {
    if (!instructionText.trim()) return;
    setIsGenerating(true);
    setVoiceNotice(null);
    try {
      const res = await fetch('/api/coding/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'voice_code',
          language: selectedLanguage,
          prompt: instructionText,
          code: generatedCode,
        }),
      });
      if (!res.ok) throw new Error('Code generation failed');
      const data = await res.json();
      if (data.code) {
        setGeneratedCode(data.code);
        setExecutionOutput(data.explanation || `Generated ${selectedLanguage.toUpperCase()} code cleanly.`);
      }
      if (data.spokenSummary && 'speechSynthesis' in window && isVoiceCoding) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(data.spokenSummary);
        utter.rate = 1.05;
        window.speechSynthesis.speak(utter);
      }
    } catch (err: any) {
      setVoiceNotice(err.message || 'Code generation failed.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeepAiErrorScan = async () => {
    setAnalysisTab('errors');
    setIsAnalyzing(true);
    setAiFixedCode(null);
    try {
      const res = await fetch('/api/coding/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'detect_errors',
          language: selectedLanguage,
          code: generatedCode,
        }),
      });
      if (!res.ok) throw new Error('Error detection failed');
      const data = await res.json();
      if (Array.isArray(data.diagnostics)) setDiagnostics(data.diagnostics);
      if (data.summary) setErrorSummary(data.summary);
      if (data.fixedCode) setAiFixedCode(data.fixedCode);
    } catch (err: any) {
      setErrorSummary(err.message || 'Could not reach AI Error Detector.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExplainLineByLine = async () => {
    setAnalysisTab('explain');
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/coding/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'explain_lines',
          language: selectedLanguage,
          code: generatedCode,
        }),
      });
      if (!res.ok) throw new Error('Explanation request failed');
      const data = await res.json();
      setExplainOverview(data.overview || 'Line-by-line analysis complete.');
      setExplainComplexity(data.complexity || '');
      setLineExplanations(Array.isArray(data.lines) ? data.lines : []);
    } catch (err: any) {
      setExplainOverview(err.message || 'Failed to explain code.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCodeReview = async () => {
    setAnalysisTab('review');
    setIsAnalyzing(true);
    setRefactoredCode(null);
    try {
      const res = await fetch('/api/coding/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'code_review',
          language: selectedLanguage,
          code: generatedCode,
        }),
      });
      if (!res.ok) throw new Error('Code review request failed');
      const data = await res.json();
      setReviewSummary(data.summary || 'Code review complete.');
      setReviewVerdict(data.verdict || 'Reviewed');
      setReviewFindings(Array.isArray(data.findings) ? data.findings : []);
      if (data.refactoredCode) setRefactoredCode(data.refactoredCode);
    } catch (err: any) {
      setReviewSummary(err.message || 'Code review failed.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateUnitTests = async () => {
    setAnalysisTab('tests');
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/coding/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'unit_tests',
          language: selectedLanguage,
          code: generatedCode,
        }),
      });
      if (!res.ok) throw new Error('Unit test generation failed');
      const data = await res.json();
      setUnitTestResult({
        framework: data.framework || 'Test Suite',
        testCode: data.testCode || '// No test output returned.',
        testCases: Array.isArray(data.testCases) ? data.testCases : [],
        runCommand: data.runCommand || '',
      });
    } catch (err: any) {
      setUnitTestResult({
        framework: 'Error',
        testCode: err.message || 'Failed to generate unit tests.',
        testCases: [],
        runCommand: '',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApplyAutoFix = () => {
    if (aiFixedCode) {
      setGeneratedCode(aiFixedCode);
      setAiFixedCode(null);
      setDiagnostics([]);
      setErrorSummary('Auto-fix patch applied cleanly.');
      return;
    }

    let repaired = generatedCode
      .replace(/\bconsole\.lo\(/g, 'console.log(')
      .replace(/\bvar\s+/g, 'const ');
    if (selectedLanguage === 'python') {
      repaired = repaired
        .split('\n')
        .map((line) => {
          const t = line.trim();
          if ((t.startsWith('def ') || t.startsWith('if ') || t.startsWith('for ')) && !t.endsWith(':') && !t.includes('#')) {
            return line + ':';
          }
          return line;
        })
        .join('\n');
    }
    setGeneratedCode(repaired);
    setErrorSummary('Applied automatic quick-fix patch.');
  };

  const handleToggleVoiceCoding = () => {
    if (isVoiceCoding) {
      recognitionRef.current?.stop();
      setIsVoiceCoding(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceNotice('Voice recognition requires Chrome or Edge. Type your prompt or pick a preset below.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => {
      setIsVoiceCoding(true);
      setVoiceTranscript('Listening for coding command...');
      setVoiceNotice(null);
    };

    recognition.onresult = (event: any) => {
      let interim = '';
      let finalText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += piece;
        else interim += piece;
      }
      setVoiceTranscript(finalText || interim);
      if (finalText.trim()) {
        setCodePrompt(finalText.trim());
        executeVoiceOrPromptCoding(finalText.trim());
      }
    };

    recognition.onerror = (ev: any) => {
      setIsVoiceCoding(false);
      setVoiceNotice(`Microphone notice: ${ev.error}. Click Generate to run the text prompt directly.`);
    };

    recognition.onend = () => {
      setIsVoiceCoding(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleInjectSampleBug = () => {
    const buggy =
      selectedLanguage === 'python'
        ? `def monitor_battery()\n    level = 85\n    if level < 90\n        print("Low battery:", level`
        : `function checkSystemStatus(power) {\n  var status = "nominal";\n  if (power < 90) {\n    console.lo("Critical power warning";\n  }\n  return status;\n`;
    setGeneratedCode(buggy);
    setAnalysisTab('errors');
  };

  const handleRunExecution = () => {
    if (diagnostics.some((d) => d.severity === 'error')) {
      setExecutionOutput(
        `Execution halted by Automatic Error Detector: ${diagnostics.length} issue(s) found. Apply Auto-Fix first.`
      );
      return;
    }

    if (selectedLanguage === 'javascript') {
      const captured: string[] = [];
      const mockConsole = {
        log: (...args: any[]) => captured.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ')),
        warn: (...args: any[]) => captured.push('[WARN] ' + args.map(String).join(' ')),
        error: (...args: any[]) => captured.push('[ERR] ' + args.map(String).join(' ')),
      };
      try {
        const fn = new Function('console', generatedCode);
        fn(mockConsole);
        setExecutionOutput(
          captured.length > 0
            ? `[JavaScript Live Runner]\n${captured.join('\n')}`
            : '[JavaScript Live Runner]\nExecuted cleanly with no console output.'
        );
      } catch (err: any) {
        setExecutionOutput(`[JavaScript Runtime Error]\n${err?.message || String(err)}`);
      }
      return;
    }

    setExecutionOutput(
      `[Syntax & Structure Check - ${selectedLanguage.toUpperCase()}]\n0 syntax errors across ${generatedCode.split('\n').length} lines.\nCopy or download the file to compile/run with your local ${selectedLanguage} toolchain.`
    );
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadCode = () => {
    const extMap: Record<SupportedLanguage, string> = {
      python: 'py',
      javascript: 'js',
      typescript: 'ts',
      cpp: 'cpp',
      java: 'java',
    };
    const blob = new Blob([generatedCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jarvis_module.${extMap[selectedLanguage]}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 font-mono text-slate-200">
      {/* Studio Header & 4-Tab Navigation */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 p-3.5 rounded-xl border border-cyan-950/70 bg-slate-950/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border border-cyan-500/40"
            style={{ backgroundColor: `${effectiveAccentColor}1f` }}
          >
            <Code2 className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-wide text-cyan-200">
              AI Coding & Engineering Studio
            </h1>
            <div className="text-xs text-slate-400 mt-0.5">
              Python, JS, C++, Java · Line Explainer · Auto Debugger · Code Review · Unit Tests · GitHub, Terminal, SQL, APIs & App Builders
            </div>
          </div>
        </div>

        {/* Clean Segmented Workbench Switcher */}
        <div className="flex flex-wrap items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveWorkspace('editor')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
              activeWorkspace === 'editor' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Code & Debug</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveWorkspace('builders')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
              activeWorkspace === 'builders' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <FolderTree className="w-3.5 h-3.5" />
            <span>Projects & Apps</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveWorkspace('devops')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
              activeWorkspace === 'devops' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>GitHub & Terminal</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveWorkspace('sql_api')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
              activeWorkspace === 'sql_api' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>SQL & API Tester</span>
          </button>
        </div>
      </div>

      {/* Workbench 1: Polyglot Code Studio, Voice Coding, Line Explainer, Error Detection, Code Review & Unit Tests */}
      {activeWorkspace === 'editor' && (
        <div className="space-y-4">
          {/* Prompt & Polyglot Language Controls */}
          <div className="p-3.5 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-2.5">
            <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center">
              <select
                value={selectedLanguage}
                onChange={(e) => handleLanguageChange(e.target.value as SupportedLanguage)}
                className="bg-slate-900 border border-cyan-900/80 text-cyan-200 rounded-lg px-2.5 py-2 text-xs focus:outline-none shrink-0"
              >
                <option value="python">Python</option>
                <option value="javascript">JavaScript</option>
                <option value="typescript">TypeScript</option>
                <option value="cpp">C++ (20)</option>
                <option value="java">Java (21)</option>
              </select>

              <button
                type="button"
                onClick={handleToggleVoiceCoding}
                className={`px-3.5 py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 border cursor-pointer shrink-0 transition-all ${
                  isVoiceCoding
                    ? 'bg-rose-600 border-rose-400 text-white'
                    : 'bg-emerald-950/80 hover:bg-emerald-900 border-emerald-500/70 text-emerald-300'
                }`}
              >
                {isVoiceCoding ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                <span>{isVoiceCoding ? 'Listening...' : 'Voice Mic'}</span>
              </button>

              <input
                type="text"
                value={codePrompt}
                onChange={(e) => setCodePrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && executeVoiceOrPromptCoding(codePrompt)}
                placeholder="Describe function, algorithm, class, or voice directive..."
                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-400"
              />

              <button
                type="button"
                onClick={() => executeVoiceOrPromptCoding(codePrompt)}
                disabled={isGenerating}
                className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isGenerating ? 'Generating...' : 'Generate Code'}</span>
              </button>
            </div>

            {voiceTranscript && isVoiceCoding && (
              <div className="text-xs text-emerald-300 bg-emerald-950/40 px-3 py-1.5 rounded border border-emerald-800/60">
                Heard: "{voiceTranscript}"
              </div>
            )}
            {voiceNotice && (
              <div className="text-xs text-amber-200 bg-amber-950/50 px-3 py-1.5 rounded border border-amber-700/60">
                {voiceNotice}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-slate-400">Starter Templates:</span>
              {(['python', 'javascript', 'cpp', 'java'] as SupportedLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    setSelectedLanguage(lang);
                    setGeneratedCode(STARTER_SNIPPETS[lang]);
                  }}
                  className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-300 cursor-pointer"
                >
                  Load {lang.toUpperCase()} Starter
                </button>
              ))}
            </div>
          </div>

          {/* Code Editor + Multi-Tool Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Code Editor (7 cols) */}
            <div className="lg:col-span-7 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
                <span>Editor · {selectedLanguage.toUpperCase()}</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleInjectSampleBug}
                    className="px-2 py-1 rounded border border-amber-700/70 bg-amber-950/40 text-amber-300 text-[11px] cursor-pointer"
                  >
                    Test Bug
                  </button>
                  <button
                    type="button"
                    onClick={handleRunExecution}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-[11px] cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    <span>{selectedLanguage === 'javascript' ? 'Run JS' : 'Verify'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="flex items-center gap-1 px-2 py-1 rounded border border-slate-700 bg-slate-900 text-slate-300 text-[11px] cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadCode}
                    className="flex items-center gap-1 px-2 py-1 rounded border border-slate-700 bg-slate-900 text-cyan-300 text-[11px] cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>Save</span>
                  </button>
                </div>
              </div>

              <textarea
                value={generatedCode}
                onChange={(e) => setGeneratedCode(e.target.value)}
                rows={15}
                spellCheck={false}
                className="w-full bg-slate-900/90 border border-slate-800 rounded-lg p-3 text-xs font-mono text-cyan-200 focus:outline-none focus:border-cyan-400 resize-none leading-relaxed"
              />

              {/* AI Action Bar for Editor Buffer */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleDeepAiErrorScan}
                  disabled={isAnalyzing}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900/80 border border-rose-700/70 text-rose-200 text-xs cursor-pointer"
                >
                  <Bug className="w-3.5 h-3.5" />
                  <span>Debug Errors</span>
                </button>
                <button
                  type="button"
                  onClick={handleExplainLineByLine}
                  disabled={isAnalyzing}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-800/70 text-cyan-200 text-xs cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Explain Line by Line</span>
                </button>
                <button
                  type="button"
                  onClick={handleCodeReview}
                  disabled={isAnalyzing}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-amber-800/70 text-amber-200 text-xs cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Code Review</span>
                </button>
                <button
                  type="button"
                  onClick={handleGenerateUnitTests}
                  disabled={isAnalyzing}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-emerald-800/70 text-emerald-200 text-xs cursor-pointer"
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>Generate Unit Tests</span>
                </button>
              </div>

              {executionOutput && (
                <pre className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-[11px] text-slate-200 whitespace-pre-wrap">
                  {executionOutput}
                </pre>
              )}
            </div>

            {/* Right Multi-Inspector Panel (5 cols) */}
            <div className="lg:col-span-5 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3 flex flex-col">
              {/* Inspector Tabs */}
              <div className="flex flex-wrap items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => setAnalysisTab('errors')}
                  className={`flex-1 py-1 px-2 rounded text-[11px] cursor-pointer ${
                    analysisTab === 'errors' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300'
                  }`}
                >
                  Errors ({diagnostics.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAnalysisTab('explain')}
                  className={`flex-1 py-1 px-2 rounded text-[11px] cursor-pointer ${
                    analysisTab === 'explain' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300'
                  }`}
                >
                  Line by Line
                </button>
                <button
                  type="button"
                  onClick={() => setAnalysisTab('review')}
                  className={`flex-1 py-1 px-2 rounded text-[11px] cursor-pointer ${
                    analysisTab === 'review' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300'
                  }`}
                >
                  Review
                </button>
                <button
                  type="button"
                  onClick={() => setAnalysisTab('tests')}
                  className={`flex-1 py-1 px-2 rounded text-[11px] cursor-pointer ${
                    analysisTab === 'tests' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300'
                  }`}
                >
                  Unit Tests
                </button>
              </div>

              {isAnalyzing && (
                <div className="text-xs text-cyan-300 py-2">Running AI code analysis...</div>
              )}

              {/* Tab 1: Automatic Error Detection */}
              {analysisTab === 'errors' && (
                <div className="space-y-3 flex-1 flex flex-col">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{errorSummary}</span>
                    <button
                      type="button"
                      onClick={() => setAutoDetectEnabled(!autoDetectEnabled)}
                      className={`px-2 py-0.5 rounded border cursor-pointer shrink-0 ${
                        autoDetectEnabled ? 'bg-emerald-950 border-emerald-600 text-emerald-300' : 'bg-slate-900 border-slate-700 text-slate-400'
                      }`}
                    >
                      Auto: {autoDetectEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>

                  {(diagnostics.length > 0 || aiFixedCode) && (
                    <button
                      type="button"
                      onClick={handleApplyAutoFix}
                      className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Apply Auto-Fix Patch</span>
                    </button>
                  )}

                  <div className="space-y-2 overflow-y-auto max-h-80">
                    {diagnostics.length === 0 ? (
                      <div className="p-4 rounded-lg bg-emerald-950/30 border border-emerald-800/50 text-xs text-emerald-300 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Zero syntax or logic errors detected in the active buffer.</span>
                      </div>
                    ) : (
                      diagnostics.map((d, idx) => (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-lg border text-xs space-y-1 ${
                            d.severity === 'error'
                              ? 'bg-rose-950/50 border-rose-600/70 text-rose-200'
                              : 'bg-amber-950/50 border-amber-600/70 text-amber-200'
                          }`}
                        >
                          <div className="flex items-center justify-between font-bold">
                            <span className="flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              <span>{d.title}</span>
                            </span>
                            <span className="text-[10px]">Line {d.line}</span>
                          </div>
                          <div className="text-[11px] opacity-90">{d.explanation}</div>
                          {d.suggestion && (
                            <div className="text-[10px] bg-slate-950/60 px-2 py-1 rounded text-emerald-300">
                              Fix: {d.suggestion}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Tab 2: Line-by-Line Explanation */}
              {analysisTab === 'explain' && (
                <div className="space-y-2.5 flex-1 overflow-y-auto max-h-96">
                  <div className="text-xs text-slate-300">
                    {explainOverview}
                    {explainComplexity ? ` · Complexity: ${explainComplexity}` : ''}
                  </div>
                  {lineExplanations.length === 0 ? (
                    <button
                      type="button"
                      onClick={handleExplainLineByLine}
                      className="w-full py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer"
                    >
                      Run Line-by-Line Walkthrough
                    </button>
                  ) : (
                    lineExplanations.map((item, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-cyan-300 font-bold">
                          <span>Lines {item.lineRange}</span>
                          <span className="text-slate-400 font-normal">{item.concept}</span>
                        </div>
                        <pre className="text-[11px] text-slate-200 bg-slate-950 px-2 py-1 rounded overflow-x-auto">
                          {item.snippet}
                        </pre>
                        <div className="text-[11px] text-slate-300 leading-relaxed">{item.explanation}</div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab 3: Code Review */}
              {analysisTab === 'review' && (
                <div className="space-y-2.5 flex-1 overflow-y-auto max-h-96">
                  <div className="text-xs text-slate-200">
                    {reviewVerdict ? `${reviewVerdict} · ` : ''}
                    <span className="text-slate-400">{reviewSummary}</span>
                  </div>
                  {refactoredCode && (
                    <button
                      type="button"
                      onClick={() => {
                        setGeneratedCode(refactoredCode);
                        setRefactoredCode(null);
                      }}
                      className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs cursor-pointer"
                    >
                      Apply Refactored Code to Editor
                    </button>
                  )}
                  {reviewFindings.length === 0 ? (
                    <button
                      type="button"
                      onClick={handleCodeReview}
                      className="w-full py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer"
                    >
                      Start Security & Quality Code Review
                    </button>
                  ) : (
                    reviewFindings.map((f, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1 text-xs">
                        <div className="flex items-center justify-between font-bold text-amber-300">
                          <span>{f.category} ({f.severity})</span>
                          <span className="text-[10px] text-slate-400">Line {f.line}</span>
                        </div>
                        <div className="text-[11px] text-slate-200">{f.issue}</div>
                        <div className="text-[11px] text-emerald-300">Fix: {f.recommendation}</div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab 4: Automated Unit Tests */}
              {analysisTab === 'tests' && (
                <div className="space-y-2.5 flex-1 overflow-y-auto max-h-96">
                  {!unitTestResult ? (
                    <button
                      type="button"
                      onClick={handleGenerateUnitTests}
                      className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs cursor-pointer"
                    >
                      Generate Unit Test Suite ({selectedLanguage.toUpperCase()})
                    </button>
                  ) : (
                    <>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-emerald-300">{unitTestResult.framework}</span>
                        <button
                          type="button"
                          onClick={() => navigator.clipboard.writeText(unitTestResult.testCode)}
                          className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] text-cyan-300 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy Tests</span>
                        </button>
                      </div>
                      {unitTestResult.runCommand && (
                        <div className="text-[11px] text-slate-300 bg-slate-900 px-2.5 py-1.5 rounded border border-slate-800">
                          Run: <code className="text-emerald-300">{unitTestResult.runCommand}</code>
                        </div>
                      )}
                      {unitTestResult.testCases.length > 0 && (
                        <div className="space-y-1">
                          {unitTestResult.testCases.map((tc, i) => (
                            <div key={i} className="text-[11px] text-slate-300">
                              • <span className="text-cyan-300">{tc.name}</span> — {tc.description}
                            </div>
                          ))}
                        </div>
                      )}
                      <pre className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-cyan-100 overflow-x-auto max-h-60">
                        {unitTestResult.testCode}
                      </pre>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Workbench 2: Project Structure Builder, Website Generator & AI Application Generator */}
      {activeWorkspace === 'builders' && (
        <ProjectWebsiteBuilderTab
          selectedLanguage={selectedLanguage}
          onLoadFileToEditor={(content) => {
            setGeneratedCode(content);
            setActiveWorkspace('editor');
          }}
        />
      )}

      {/* Workbench 3: GitHub Repository Assistant & Terminal Command Assistant */}
      {activeWorkspace === 'devops' && <GitHubTerminalTab />}

      {/* Workbench 4: SQL Query Generator & Live API Testing Assistant */}
      {activeWorkspace === 'sql_api' && <SqlApiTesterTab />}
    </div>
  );
};
