"use client";

import React, { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleHelp,
  ClipboardList,
  File,
  Gavel,
  Hourglass,
  Info,
  Loader2,
  MessageSquareReply,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type NextBestAction = {
  action: string;
  label: string;
  reason: string;
  nudge: string;
  priority: string;
  show_to_user: boolean;
};

type OverallAnalysis = {
  status: string;
  label: string;
  priority: string;
  reason: string;
  evidence: string | null;
  confidence: number;
  needs_review: boolean;
  basis: string;
  participant_email: string | null;
};

type ParticipantAnalysis = {
  email: string;
  name: string;
  role: "SENDER" | "TO" | "CC" | "PARTICIPANT";
  status: string;
  label: string;
  priority: string;
  reason: string;
  evidence: string | null;
  confidence: number;
  needs_review: boolean;
  next_best_action: NextBestAction;
};

type AnalyzerResponse = {
  overall: OverallAnalysis;
  participant_analysis: ParticipantAnalysis[];
  signal: {
    messages_detected: number;
    state: string;
  };
  analysis_context?: {
    thread_parse?: {
      format: string;
      order: "newest_first" | "oldest_first";
      confidence: number;
      separator_count: number;
      warning?: string;
    };
  };
  config_version: string;
};

type ThreadOrder = "auto" | "newest_first" | "oldest_first";

type StatusVisual = {
  icon: LucideIcon;
  badge: string;
  panel: string;
  border: string;
  accent: string;
};

const DEFAULT_VISUAL: StatusVisual = {
  icon: CircleHelp,
  badge: "bg-slate-100 text-slate-700",
  panel: "bg-slate-50",
  border: "border-slate-300",
  accent: "text-slate-700",
};

const STATUS_VISUALS: Record<string, StatusVisual> = {
  ACTION_REQUIRED: {
    icon: ClipboardList,
    badge: "bg-orange-100 text-orange-800",
    panel: "bg-orange-50",
    border: "border-orange-300",
    accent: "text-orange-700",
  },
  NEEDS_RESPONSE: {
    icon: MessageSquareReply,
    badge: "bg-blue-100 text-blue-800",
    panel: "bg-blue-50",
    border: "border-blue-300",
    accent: "text-blue-700",
  },
  DECISION_REQUIRED: {
    icon: Gavel,
    badge: "bg-purple-100 text-purple-800",
    panel: "bg-purple-50",
    border: "border-purple-300",
    accent: "text-purple-700",
  },
  WAITING_ON_OTHERS: {
    icon: Hourglass,
    badge: "bg-amber-100 text-amber-800",
    panel: "bg-amber-50",
    border: "border-amber-300",
    accent: "text-amber-700",
  },
  WAITING_EXTERNAL: {
    icon: Hourglass,
    badge: "bg-cyan-100 text-cyan-800",
    panel: "bg-cyan-50",
    border: "border-cyan-300",
    accent: "text-cyan-700",
  },
  COMPLETED: {
    icon: CheckCircle2,
    badge: "bg-emerald-100 text-emerald-800",
    panel: "bg-emerald-50",
    border: "border-emerald-300",
    accent: "text-emerald-700",
  },
  FYI: {
    icon: Info,
    badge: "bg-slate-100 text-slate-700",
    panel: "bg-slate-50",
    border: "border-slate-300",
    accent: "text-slate-700",
  },
  RISK_ESCALATION: {
    icon: ShieldAlert,
    badge: "bg-red-100 text-red-800",
    panel: "bg-red-50",
    border: "border-red-300",
    accent: "text-red-700",
  },
};

const SAMPLE = {
  from: "sarah.j@novatech.com",
  to: ["rajesh.k@novatech.com", "megha.p@novatech.com"],
  cc: ["arun.s@novatech.com", "team.design@novatech.com"],
  subject: "Design Review Feedback & Next Steps",
  body: `Hi team,

Thanks for sharing the design draft.

Rajesh, could you please review the latest changes and share your feedback by EOD tomorrow?

Megha, once we have Rajesh's input, can you update the prototypes accordingly?

Looping in Arun and the design team for visibility.

Let me know if you have any questions.

Thanks,
Sarah`,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createConversationId() {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }

  // randomUUID is restricted to secure contexts in some browsers. The analyzer
  // only needs an opaque request identifier, so this remains compatible on the
  // current HTTP demo host without weakening any authentication boundary.
  const suffix = Math.random().toString(36).slice(2, 12);
  return `email-analyzer-${Date.now()}-${suffix}`;
}

function initials(name: string, email: string) {
  const value = name || email.split("@", 1)[0];
  return value
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function roleLabel(role: ParticipantAnalysis["role"]) {
  return role === "PARTICIPANT" ? "Participant" : role === "SENDER" ? "Sender" : role;
}

function confidenceText(confidence: number, needsReview: boolean) {
  if (needsReview) return "Low-confidence result. Include this case in model review.";
  if (confidence >= 0.8) return "High-confidence result supported by the detected conversation state.";
  if (confidence >= 0.6) return "Moderate-confidence result. Review the evidence when the wording is ambiguous.";
  return "Lower-confidence result. Manual verification is recommended.";
}

type AddressFieldProps = {
  id: string;
  label: string;
  addresses: string[];
  input: string;
  setInput: (value: string) => void;
  commit: (value: string) => void;
  remove: (value: string) => void;
};

function AddressField({ id, label, addresses, input, setInput, commit, remove }: AddressFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-slate-800">
        {label}
      </label>
      <div
        className="flex min-h-10 cursor-text flex-wrap items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 transition-shadow focus-within:ring-2 focus-within:ring-indigo-100"
        onClick={() => document.getElementById(id)?.focus()}
      >
        {addresses.map((email) => (
          <span key={email} className="flex items-center rounded bg-slate-100 px-2 py-1 text-[13px] font-medium text-slate-700">
            {email}
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                remove(email);
              }}
              className="ml-1.5 text-slate-400 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              aria-label={`Remove ${email}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          type="email"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onBlur={() => commit(input)}
          onKeyDown={(event) => {
            if ((event.key === "Enter" || event.key === "," || event.key === ";") && input.trim()) {
              event.preventDefault();
              commit(input);
            } else if (event.key === "Backspace" && !input && addresses.length) {
              remove(addresses[addresses.length - 1]);
            }
          }}
          placeholder={addresses.length ? "" : "Add email addresses"}
          className="min-w-36 flex-1 border-none bg-transparent p-0 text-[13px] text-slate-700 outline-none"
        />
      </div>
    </div>
  );
}

export default function EmailAnalyzer() {
  const [fromEmail, setFromEmail] = useState(SAMPLE.from);
  const [toEmails, setToEmails] = useState<string[]>(SAMPLE.to);
  const [ccEmails, setCcEmails] = useState<string[]>(SAMPLE.cc);
  const [toInput, setToInput] = useState("");
  const [ccInput, setCcInput] = useState("");
  const [subjectText, setSubjectText] = useState(SAMPLE.subject);
  const [bodyText, setBodyText] = useState(SAMPLE.body);
  const [threadOrder, setThreadOrder] = useState<ThreadOrder>("auto");
  const [result, setResult] = useState<AnalyzerResponse | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canAnalyze = useMemo(
    () => Boolean(fromEmail.trim() && bodyText.trim() && (toEmails.length || ccEmails.length)),
    [fromEmail, bodyText, toEmails.length, ccEmails.length],
  );

  const addAddresses = (
    raw: string,
    addresses: string[],
    setAddresses: React.Dispatch<React.SetStateAction<string[]>>,
    clearInput: () => void,
  ) => {
    const candidates = raw
      .split(/[;,\s]+/)
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean);
    if (!candidates.length) return;
    const invalid = candidates.find((value) => !EMAIL_PATTERN.test(value));
    if (invalid) {
      setError(`${invalid} is not a valid email address.`);
      return;
    }
    setAddresses(Array.from(new Set([...addresses, ...candidates])));
    clearInput();
    setError(null);
  };

  const handleClearAll = () => {
    setFromEmail("");
    setToEmails([]);
    setCcEmails([]);
    setToInput("");
    setCcInput("");
    setSubjectText("");
    setBodyText("");
    setThreadOrder("auto");
    setResult(null);
    setExpandedRows(new Set());
    setError(null);
  };

  const handleLoadSample = () => {
    setFromEmail(SAMPLE.from);
    setToEmails(SAMPLE.to);
    setCcEmails(SAMPLE.cc);
    setSubjectText(SAMPLE.subject);
    setBodyText(SAMPLE.body);
    setThreadOrder("auto");
    setToInput("");
    setCcInput("");
    setResult(null);
    setExpandedRows(new Set());
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!EMAIL_PATTERN.test(fromEmail.trim())) {
      setError("Enter a valid sender email address.");
      return;
    }
    if (!bodyText.trim()) {
      setError("Email body is required.");
      return;
    }
    if (!toEmails.length && !ccEmails.length) {
      setError("Add at least one To or CC participant.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversation_id: createConversationId(),
          from: fromEmail.trim().toLowerCase(),
          to: toEmails,
          cc: ccEmails,
          subject: subjectText,
          body: bodyText,
          thread_order: threadOrder,
          now: new Date().toISOString(),
        }),
      });
      const payload = (await response.json()) as AnalyzerResponse & { detail?: string };
      if (!response.ok) throw new Error(payload.detail || "AIRA could not analyze this email.");
      if (!payload.overall || !Array.isArray(payload.participant_analysis)) {
        throw new Error("AIRA returned an incomplete analyzer response.");
      }
      setResult(payload);
      const firstAction = payload.participant_analysis.find((item) => item.status !== "FYI");
      setExpandedRows(new Set(firstAction ? [firstAction.email] : []));
    } catch (reason) {
      setResult(null);
      setError(reason instanceof Error ? reason.message : "AIRA analysis failed.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleRow = (email: string) => {
    setExpandedRows((current) => {
      const next = new Set(current);
      if (next.has(email)) next.delete(email);
      else next.add(email);
      return next;
    });
  };

  const analyzeButton = (fullWidth = false) => (
    <Button
      type="button"
      onClick={handleAnalyze}
      disabled={isAnalyzing || !canAnalyze}
      className={`h-10 rounded-md bg-indigo-600 px-4 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 ${fullWidth ? "w-full" : ""}`}
    >
      {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
      {isAnalyzing ? "Analyzing" : "Analyze Email"}
    </Button>
  );

  return (
    <main className="min-h-screen bg-slate-50 p-4 text-slate-900 sm:p-6 lg:p-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">AIRA validation workspace</p>
            <h1 className="mt-1 text-[26px] font-bold tracking-tight text-slate-950">Email Analyzer</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              onClick={handleClearAll}
              variant="outline"
              className="h-10 rounded-md border-slate-300 px-4 font-semibold text-slate-700"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Clear
            </Button>
            {analyzeButton()}
          </div>
        </header>

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(380px,0.8fr)_minmax(620px,1.2fr)]">
          <Card className="rounded-lg border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5">
              <h2 className="text-base font-bold text-slate-950">Email details</h2>
              <p className="mt-1 text-sm text-slate-500">Single message or complete copied thread</p>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="from-email" className="text-[13px] font-semibold text-slate-800">
                  From
                </label>
                <Input
                  id="from-email"
                  type="email"
                  value={fromEmail}
                  onChange={(event) => setFromEmail(event.target.value)}
                  placeholder="sender@company.com"
                  className="h-10 rounded-md border-slate-200 text-sm shadow-none"
                />
              </div>

              <AddressField
                id="to-input"
                label="To"
                addresses={toEmails}
                input={toInput}
                setInput={setToInput}
                commit={(value) => addAddresses(value, toEmails, setToEmails, () => setToInput(""))}
                remove={(value) => setToEmails((current) => current.filter((email) => email !== value))}
              />
              <AddressField
                id="cc-input"
                label="CC"
                addresses={ccEmails}
                input={ccInput}
                setInput={setCcInput}
                commit={(value) => addAddresses(value, ccEmails, setCcEmails, () => setCcInput(""))}
                remove={(value) => setCcEmails((current) => current.filter((email) => email !== value))}
              />

              <div className="flex flex-col gap-1.5">
                <label htmlFor="subject" className="text-[13px] font-semibold text-slate-800">
                  Subject
                </label>
                <Input
                  id="subject"
                  value={subjectText}
                  onChange={(event) => setSubjectText(event.target.value)}
                  placeholder="Email subject"
                  className="h-10 rounded-md border-slate-200 text-sm shadow-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="email-body" className="text-[13px] font-semibold text-slate-800">
                  Email body / thread
                </label>
                <Textarea
                  id="email-body"
                  value={bodyText}
                  onChange={(event) => setBodyText(event.target.value)}
                  placeholder="Paste the email message or thread"
                  className="min-h-[330px] resize-y rounded-md border-slate-200 p-3 text-sm leading-relaxed shadow-none"
                />
                <div className="mt-1 flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-slate-500">Thread order</span>
                  <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5" role="group" aria-label="Thread order">
                    {([
                      ["auto", "Auto"],
                      ["newest_first", "Latest first"],
                      ["oldest_first", "Oldest first"],
                    ] as const).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setThreadOrder(value)}
                        aria-pressed={threadOrder === value}
                        className={`h-7 rounded px-2.5 text-xs font-semibold transition-colors ${
                          threadOrder === value
                            ? "bg-white text-indigo-700 shadow-sm"
                            : "text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
                <Button
                  type="button"
                  onClick={handleLoadSample}
                  variant="outline"
                  className="h-10 rounded-md border-slate-300 font-semibold text-slate-700"
                >
                  <File className="mr-2 h-4 w-4" />
                  Load sample
                </Button>
                {analyzeButton(true)}
              </div>
            </div>
          </Card>

          <section className="flex min-w-0 flex-col gap-5" aria-live="polite">
            {error && (
              <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="flex-1">
                  <strong className="font-semibold">Analysis unavailable</strong>
                  <p className="mt-1">{error}</p>
                </div>
                <Button type="button" variant="outline" onClick={handleAnalyze} className="h-8 rounded-md border-red-300 px-3 text-red-800">
                  Retry
                </Button>
              </div>
            )}

            {isAnalyzing && !result && (
              <div className="flex min-h-[520px] items-center justify-center rounded-lg border border-slate-200 bg-white">
                <div className="text-center">
                  <Loader2 className="mx-auto h-7 w-7 animate-spin text-indigo-600" />
                  <p className="mt-3 text-sm font-semibold text-slate-700">Analyzing conversation</p>
                </div>
              </div>
            )}

            {!isAnalyzing && !result && !error && (
              <div className="flex min-h-[520px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
                <div>
                  <Sparkles className="mx-auto h-8 w-8 text-indigo-500" />
                  <h2 className="mt-3 text-base font-bold text-slate-900">No analysis yet</h2>
                  <p className="mt-1 text-sm text-slate-500">Run an email to view live AIRA results.</p>
                </div>
              </div>
            )}

            {result && <AnalysisResult result={result} expandedRows={expandedRows} toggleRow={toggleRow} />}
          </section>
        </div>
      </div>
    </main>
  );
}

function AnalysisResult({
  result,
  expandedRows,
  toggleRow,
}: {
  result: AnalyzerResponse;
  expandedRows: Set<string>;
  toggleRow: (email: string) => void;
}) {
  const overall = result.overall;
  const overallVisual = STATUS_VISUALS[overall.status] || DEFAULT_VISUAL;
  const OverallIcon = overallVisual.icon;
  const confidence = Math.round(overall.confidence * 100);
  const circumference = 188.5;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(100, confidence)) / 100);
  const parse = result.analysis_context?.thread_parse;
  const formatLabel = parse?.format.replaceAll("_", " ");

  return (
    <>
      <section>
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-950">Overall thread status</h2>
          <span className="text-right text-xs text-slate-500">
            {result.signal.messages_detected} {result.signal.messages_detected === 1 ? "message" : "messages"} detected
            {parse && <span className="block capitalize">{formatLabel} · {parse.order.replace("_", " ")}</span>}
          </span>
        </div>
        {parse?.warning && (
          <div className="mb-2 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{parse.warning}</span>
          </div>
        )}
        <Card className={`overflow-hidden rounded-lg border shadow-sm ${overallVisual.border}`}>
          <div className="grid md:grid-cols-[240px_1fr]">
            <div className={`flex items-center gap-3 border-b px-5 py-5 md:border-b-0 md:border-r ${overallVisual.panel} ${overallVisual.border}`}>
              <OverallIcon className={`h-6 w-6 ${overallVisual.accent}`} />
              <div>
                <p className={`text-sm font-bold tracking-wide ${overallVisual.accent}`}>{overall.label}</p>
                <p className="mt-1 text-xs text-slate-500">Priority: {overall.priority}</p>
              </div>
            </div>
            <div className="bg-white px-5 py-4">
              <p className="text-sm leading-relaxed text-slate-700">{overall.reason}</p>
              {overall.evidence && (
                <p className="mt-3 border-l-2 border-emerald-500 pl-3 text-sm font-medium text-slate-800">
                  {overall.evidence}
                </p>
              )}
            </div>
          </div>
        </Card>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-bold text-slate-950">Participant-wise status</h2>
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          {result.participant_analysis.map((participant, index) => {
            const visual = STATUS_VISUALS[participant.status] || DEFAULT_VISUAL;
            const StatusIcon = visual.icon;
            const expanded = expandedRows.has(participant.email);
            return (
              <div key={participant.email} className={index ? "border-t border-slate-100" : ""}>
                <button
                  type="button"
                  onClick={() => toggleRow(participant.email)}
                  className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3.5 text-left hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 md:grid-cols-[auto_minmax(210px,0.8fr)_minmax(150px,0.45fr)_minmax(220px,1fr)_auto]"
                  aria-expanded={expanded}
                >
                  <Avatar className="h-9 w-9 text-xs">
                    <AvatarFallback className="bg-indigo-50 font-semibold text-indigo-700">
                      {initials(participant.name, participant.email)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-slate-950">{participant.name || participant.email}</span>
                      <Badge className="h-5 rounded bg-indigo-50 px-1.5 text-[10px] font-medium text-indigo-700 hover:bg-indigo-50">
                        {roleLabel(participant.role)}
                      </Badge>
                    </div>
                    <p className="truncate text-xs text-slate-500">{participant.email}</p>
                  </div>
                  <Badge className={`hidden w-fit items-center rounded px-2 py-1 text-[10px] font-bold tracking-wide hover:opacity-100 md:flex ${visual.badge}`}>
                    <StatusIcon className="mr-1.5 h-3 w-3" />
                    {participant.label}
                  </Badge>
                  <p className="col-span-2 line-clamp-2 text-xs leading-relaxed text-slate-600 md:col-span-1">
                    {participant.reason}
                  </p>
                  {expanded ? <ChevronUp className="h-4 w-4 text-slate-600" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                </button>

                {expanded && (
                  <div className="mx-4 mb-4 grid gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 md:ml-16 md:grid-cols-2">
                    <div>
                      <h3 className="text-xs font-bold text-slate-900">Why this status?</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{participant.reason}</p>
                      {participant.next_best_action.show_to_user && (
                        <p className="mt-3 text-xs text-slate-500">
                          Next action: <strong className="font-semibold text-slate-700">{participant.next_best_action.label}</strong>
                        </p>
                      )}
                    </div>
                    <div className="md:border-l md:border-slate-200 md:pl-4">
                      <h3 className="text-xs font-bold text-slate-900">Evidence from email</h3>
                      <div className="mt-2 rounded-md border border-slate-200 bg-white p-3 text-sm font-medium leading-relaxed text-emerald-800">
                        {participant.evidence || "No explicit evidence snippet was available."}
                      </div>
                      <p className="mt-2 text-xs text-slate-500">
                        {Math.round(participant.confidence * 100)}% confidence
                        {participant.needs_review ? " - review recommended" : ""}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <Card className="flex flex-col items-start justify-between gap-4 rounded-lg border-indigo-200 bg-indigo-50 p-5 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 h-5 w-5 text-indigo-700" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-slate-950">Confidence score</h2>
              {overall.needs_review && (
                <Badge className="rounded bg-amber-100 text-[10px] font-bold text-amber-800 hover:bg-amber-100">Needs review</Badge>
              )}
            </div>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-600">
              {confidenceText(overall.confidence, overall.needs_review)}
            </p>
          </div>
        </div>
        <div className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center" aria-label={`${confidence}% confidence`}>
          <svg className="h-[72px] w-[72px] -rotate-90" aria-hidden="true">
            <circle className="text-indigo-100" strokeWidth="8" stroke="currentColor" fill="transparent" r="30" cx="36" cy="36" />
            <circle
              className="text-indigo-600"
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
              r="30"
              cx="36"
              cy="36"
            />
          </svg>
          <span className="absolute text-sm font-bold text-indigo-700">{confidence}%</span>
        </div>
      </Card>
    </>
  );
}
