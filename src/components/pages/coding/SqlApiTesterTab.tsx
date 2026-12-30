import React, { useState } from 'react';
import {
  Database,
  Send,
  Copy,
  Check,
  Sparkles,
  Globe,
  Clock,
} from 'lucide-react';

interface SqlResult {
  dialect: string;
  sql: string;
  explanation: string;
  indexRecommendation: string;
  ormSnippet: string;
}

interface ApiTestResponse {
  ok: boolean;
  status: number;
  statusText: string;
  latencyMs: number;
  headers: Record<string, string>;
  isJson: boolean;
  body: string;
}

export const SqlApiTesterTab: React.FC = () => {
  // SQL Query Generator State
  const [sqlDialect, setSqlDialect] = useState<'PostgreSQL' | 'MySQL' | 'SQLite' | 'SQL Server'>('PostgreSQL');
  const [sqlSchema, setSqlSchema] = useState(
    'users(id, email, full_name, created_at)\norders(id, user_id, total_cents, status, created_at)'
  );
  const [sqlPrompt, setSqlPrompt] = useState(
    'Find the top 10 customers by completed order revenue in the last 30 days'
  );
  const [sqlLoading, setSqlLoading] = useState(false);
  const [sqlResult, setSqlResult] = useState<SqlResult>({
    dialect: 'PostgreSQL',
    sql: `SELECT\n  u.id,\n  u.full_name,\n  u.email,\n  COUNT(o.id) AS completed_orders,\n  SUM(o.total_cents) / 100.0 AS total_revenue\nFROM users u\nINNER JOIN orders o ON o.user_id = u.id\nWHERE o.status = 'completed'\n  AND o.created_at >= NOW() - INTERVAL '30 days'\nGROUP BY u.id, u.full_name, u.email\nORDER BY total_revenue DESC\nLIMIT 10;`,
    explanation: 'Joins users to completed orders within the 30-day window and ranks customers by total spend.',
    indexRecommendation: 'CREATE INDEX CONCURRENTLY idx_orders_status_created_user ON orders (status, created_at, user_id);',
    ormSnippet: `await db.select().from(orders).innerJoin(users, eq(orders.userId, users.id));`,
  });

  // API Testing Assistant State
  const [httpMethod, setHttpMethod] = useState<'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'>('GET');
  const [apiUrl, setApiUrl] = useState('/api/system/telemetry');
  const [apiHeadersText, setApiHeadersText] = useState('{\n  "Content-Type": "application/json"\n}');
  const [apiBodyText, setApiBodyText] = useState('');
  const [apiRunning, setApiRunning] = useState(false);
  const [apiResponse, setApiResponse] = useState<ApiTestResponse | null>(null);
  const [apiAssistGoal, setApiAssistGoal] = useState('Generate a POST payload and curl/fetch assertions for this endpoint');
  const [apiAssistLoading, setApiAssistLoading] = useState(false);
  const [apiHelperOutput, setApiHelperOutput] = useState<{
    curlCommand?: string;
    fetchSnippet?: string;
    assertions?: string[];
    summary?: string;
  } | null>(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handleGenerateSql = async () => {
    if (!sqlPrompt.trim()) return;
    setSqlLoading(true);
    try {
      const res = await fetch('/api/coding/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'sql',
          prompt: sqlPrompt,
          extra: { dialect: sqlDialect, schema: sqlSchema },
        }),
      });
      if (!res.ok) throw new Error('SQL generation failed');
      const data = await res.json();
      if (data.sql) {
        setSqlResult({
          dialect: data.dialect || sqlDialect,
          sql: data.sql,
          explanation: data.explanation || '',
          indexRecommendation: data.indexRecommendation || '',
          ormSnippet: data.ormSnippet || '',
        });
      }
    } finally {
      setSqlLoading(false);
    }
  };

  const handleRunApiRequest = async () => {
    if (!apiUrl.trim()) return;
    setApiRunning(true);
    let parsedHeaders: Record<string, string> = {};
    try {
      if (apiHeadersText.trim()) parsedHeaders = JSON.parse(apiHeadersText);
    } catch {
      setApiResponse({
        ok: false,
        status: 400,
        statusText: 'Invalid Headers JSON',
        latencyMs: 0,
        headers: {},
        isJson: false,
        body: 'Request Headers must be valid JSON.',
      });
      setApiRunning(false);
      return;
    }

    try {
      const res = await fetch('/api/coding/api-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method: httpMethod,
          url: apiUrl.trim(),
          headers: parsedHeaders,
          body: apiBodyText,
        }),
      });
      const data = await res.json();
      setApiResponse(data);
    } catch (err: any) {
      setApiResponse({
        ok: false,
        status: 0,
        statusText: 'Network Error',
        latencyMs: 0,
        headers: {},
        isJson: false,
        body: err?.message || 'Failed to invoke endpoint',
      });
    } finally {
      setApiRunning(false);
    }
  };

  const handleRunApiAssist = async () => {
    setApiAssistLoading(true);
    try {
      const res = await fetch('/api/coding/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'api_assist',
          prompt: apiAssistGoal,
          extra: {
            method: httpMethod,
            url: apiUrl,
            lastResponse: apiResponse?.body?.slice(0, 600) || '',
          },
        }),
      });
      const data = await res.json();
      if (data.suggestedMethod) setHttpMethod(data.suggestedMethod);
      if (data.suggestedHeaders) setApiHeadersText(data.suggestedHeaders);
      if (data.suggestedBody && !['GET', 'HEAD'].includes(data.suggestedMethod || httpMethod)) {
        setApiBodyText(data.suggestedBody);
      }
      setApiHelperOutput({
        summary: data.summary,
        curlCommand: data.curlCommand,
        fetchSnippet: data.fetchSnippet,
        assertions: Array.isArray(data.assertions) ? data.assertions : [],
      });
    } finally {
      setApiAssistLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Left: SQL Query Generator */}
      <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
        <div className="flex items-center justify-between border-b border-cyan-950 pb-2">
          <div className="flex items-center gap-2 text-sm font-bold text-cyan-200">
            <Database className="w-4 h-4 text-cyan-400" />
            <span>SQL Query Generator</span>
          </div>
          <select
            value={sqlDialect}
            onChange={(e) => setSqlDialect(e.target.value as any)}
            className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-cyan-200 focus:outline-none"
          >
            <option value="PostgreSQL">PostgreSQL</option>
            <option value="MySQL">MySQL</option>
            <option value="SQLite">SQLite</option>
            <option value="SQL Server">SQL Server</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] text-slate-400 block">Table Schema Context (optional)</label>
          <textarea
            value={sqlSchema}
            onChange={(e) => setSqlSchema(e.target.value)}
            rows={3}
            spellCheck={false}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 resize-none"
          />
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={sqlPrompt}
            onChange={(e) => setSqlPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerateSql()}
            placeholder="Describe the SQL query, aggregation, join, or migration..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
          />
          <button
            type="button"
            onClick={handleGenerateSql}
            disabled={sqlLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{sqlLoading ? 'Generating...' : 'Generate SQL'}</span>
          </button>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-slate-800">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Generated {sqlResult.dialect} Query</span>
            <button
              type="button"
              onClick={() => handleCopy('sql-main', sqlResult.sql)}
              className="flex items-center gap-1 text-cyan-300 cursor-pointer"
            >
              {copiedId === 'sql-main' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>Copy SQL</span>
            </button>
          </div>
          <pre className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-cyan-200 overflow-x-auto leading-relaxed">
            {sqlResult.sql}
          </pre>

          <div className="text-xs text-slate-300">{sqlResult.explanation}</div>

          {sqlResult.indexRecommendation && (
            <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 space-y-1">
              <div className="text-[11px] font-semibold text-emerald-300">Recommended Index</div>
              <code className="text-[11px] text-slate-200 break-all">{sqlResult.indexRecommendation}</code>
            </div>
          )}

          {sqlResult.ormSnippet && (
            <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 space-y-1">
              <div className="text-[11px] font-semibold text-cyan-300">ORM Equivalent</div>
              <code className="text-[11px] text-slate-200 break-all">{sqlResult.ormSnippet}</code>
            </div>
          )}
        </div>
      </div>

      {/* Right: Live API Testing Assistant */}
      <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3 flex flex-col">
        <div className="flex items-center justify-between border-b border-cyan-950 pb-2">
          <div className="flex items-center gap-2 text-sm font-bold text-cyan-200">
            <Globe className="w-4 h-4 text-emerald-400" />
            <span>API Testing Assistant</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setHttpMethod('GET');
                setApiUrl('/api/system/telemetry');
                setApiBodyText('');
              }}
              className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 cursor-pointer"
            >
              Local Telemetry
            </button>
            <button
              type="button"
              onClick={() => {
                setHttpMethod('GET');
                setApiUrl('https://jsonplaceholder.typicode.com/todos/1');
                setApiBodyText('');
              }}
              className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 cursor-pointer"
            >
              Sample JSON API
            </button>
          </div>
        </div>

        {/* Request Bar */}
        <div className="flex gap-2">
          <select
            value={httpMethod}
            onChange={(e) => setHttpMethod(e.target.value as any)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-cyan-300 focus:outline-none"
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
            <option value="DELETE">DELETE</option>
          </select>
          <input
            type="text"
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleRunApiRequest()}
            placeholder="/api/... or https://api.example.com/v1/resource"
            className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
          />
          <button
            type="button"
            onClick={handleRunApiRequest}
            disabled={apiRunning}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{apiRunning ? 'Sending...' : 'Send'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Headers (JSON)</label>
            <textarea
              value={apiHeadersText}
              onChange={(e) => setApiHeadersText(e.target.value)}
              rows={3}
              spellCheck={false}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-[11px] text-slate-200 focus:outline-none focus:border-cyan-400 resize-none"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Request Body (POST/PUT/PATCH)</label>
            <textarea
              value={apiBodyText}
              onChange={(e) => setApiBodyText(e.target.value)}
              rows={3}
              spellCheck={false}
              placeholder='{"key": "value"}'
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-[11px] text-slate-200 focus:outline-none focus:border-cyan-400 resize-none"
            />
          </div>
        </div>

        {/* Live HTTP Response Inspector */}
        {apiResponse && (
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className={apiResponse.ok ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                Status: {apiResponse.status} {apiResponse.statusText}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-slate-400">
                <Clock className="w-3 h-3" />
                <span>{apiResponse.latencyMs} ms</span>
              </span>
            </div>
            <pre className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-cyan-100 overflow-x-auto max-h-44 leading-relaxed">
              {apiResponse.body}
            </pre>
          </div>
        )}

        {/* AI API Payload & Test Assertions Helper */}
        <div className="pt-2 border-t border-slate-800 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={apiAssistGoal}
              onChange={(e) => setApiAssistGoal(e.target.value)}
              placeholder="Ask AI to craft test payload, curl command, or assertions..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={handleRunApiAssist}
              disabled={apiAssistLoading}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{apiAssistLoading ? 'Analyzing...' : 'AI Helper'}</span>
            </button>
          </div>

          {apiHelperOutput && (
            <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 space-y-2 text-[11px]">
              {apiHelperOutput.summary && <div className="text-slate-300">{apiHelperOutput.summary}</div>}
              {apiHelperOutput.curlCommand && (
                <div className="flex items-center justify-between gap-2 bg-slate-950 p-2 rounded border border-slate-800">
                  <code className="text-emerald-300 break-all">{apiHelperOutput.curlCommand}</code>
                  <button
                    type="button"
                    onClick={() => handleCopy('curl', apiHelperOutput.curlCommand || '')}
                    className="text-slate-300 cursor-pointer shrink-0"
                  >
                    {copiedId === 'curl' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              )}
              {apiHelperOutput.assertions && apiHelperOutput.assertions.length > 0 && (
                <ul className="list-disc list-inside text-cyan-200 space-y-0.5">
                  {apiHelperOutput.assertions.map((a, idx) => (
                    <li key={idx}>{a}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
