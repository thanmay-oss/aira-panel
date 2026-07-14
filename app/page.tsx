"use client";

import React, { useState } from "react";
import { Trash2, Sparkles, File, Info, ClipboardList, Hourglass, ChevronDown, ChevronUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function EmailAnalyzer() {
  const [expandedRows, setExpandedRows] = useState<string[]>(['RK']);

  // Form State
  const [fromEmail, setFromEmail] = useState("sarah.j@novatech.com");
  const [subjectText, setSubjectText] = useState("Design Review Feedback & Next Steps");
  const [bodyText, setBodyText] = useState(`Hi team,\n\nThanks for sharing the design draft.\n\nRajesh, could you please review the latest changes and share your feedback by EOD tomorrow?\n\nMegha, once we have Rajesh's input, can you update the prototypes accordingly?\n\nLooping in Arun and the design team for visibility.\n\nLet me know if you have any questions.\n\nThanks,\nSarah`);
  
  const [toEmails, setToEmails] = useState<string[]>(["rajesh.k@novatech.com", "megha.p@novatech.com"]);
  const [toInput, setToInput] = useState("");

  const [ccEmails, setCcEmails] = useState<string[]>(["arun.s@novatech.com", "team.design@novatech.com"]);
  const [ccInput, setCcInput] = useState("");

  const toggleRow = (id: string) => {
    setExpandedRows((prev) => 
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };

  const handleClearAll = () => {
    setFromEmail("");
    setToEmails([]);
    setCcEmails([]);
    setSubjectText("");
    setBodyText("");
    setToInput("");
    setCcInput("");
  };

  const handleLoadSample = () => {
    setFromEmail("sarah.j@novatech.com");
    setToEmails(["rajesh.k@novatech.com", "megha.p@novatech.com"]);
    setCcEmails(["arun.s@novatech.com", "team.design@novatech.com"]);
    setSubjectText("Design Review Feedback & Next Steps");
    setBodyText(`Hi team,\n\nThanks for sharing the design draft.\n\nRajesh, could you please review the latest changes and share your feedback by EOD tomorrow?\n\nMegha, once we have Rajesh's input, can you update the prototypes accordingly?\n\nLooping in Arun and the design team for visibility.\n\nLet me know if you have any questions.\n\nThanks,\nSarah`);
  };

  // Handlers for "To" field
  const removeToEmail = (email: string) => setToEmails(prev => prev.filter(e => e !== email));
  const handleToKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && toInput.trim()) {
      e.preventDefault();
      if (!toEmails.includes(toInput.trim())) setToEmails([...toEmails, toInput.trim()]);
      setToInput("");
    } else if (e.key === 'Backspace' && !toInput && toEmails.length > 0) {
      setToEmails(prev => prev.slice(0, -1));
    }
  };

  // Handlers for "CC" field
  const removeCcEmail = (email: string) => setCcEmails(prev => prev.filter(e => e !== email));
  const handleCcKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && ccInput.trim()) {
      e.preventDefault();
      if (!ccEmails.includes(ccInput.trim())) setCcEmails([...ccEmails, ccInput.trim()]);
      setCcInput("");
    } else if (e.key === 'Backspace' && !ccInput && ccEmails.length > 0) {
      setCcEmails(prev => prev.slice(0, -1));
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfcfd] p-8 font-sans text-slate-900 flex justify-center">
      <div className="w-full flex flex-col gap-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-[26px] font-bold text-slate-900 tracking-tight">Email Analyzer</h1>
            <p className="text-[15px] text-slate-500 mt-1">Paste an email thread to see how AIRA classifies the status for each recipient.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              onClick={handleClearAll}
              variant="outline" 
              className="border-slate-200 text-slate-700 font-semibold shadow-sm h-10 px-4 rounded-xl hover:bg-slate-50 transition-colors"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear All
            </Button>
            <Button className="bg-[#6538f9] hover:bg-[#5225e8] text-white font-semibold shadow-sm h-10 px-4 rounded-xl transition-colors">
              <Sparkles className="w-4 h-4 mr-2" />
              Analyze Email
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-6 items-stretch">
          
          {/* Left Column: Email Details */}
          <Card className="p-6 rounded-2xl border-slate-200 shadow-sm bg-white flex flex-col h-full">
            <h2 className="text-[16px] font-bold mb-1 text-slate-900">Email Details</h2>
            <p className="text-[13px] text-slate-500 mb-6">Paste the email details to analyze the thread.</p>

            <div className="flex flex-col gap-4 flex-1">
              {/* From */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-slate-800">From</label>
                <Input 
                  value={fromEmail}
                  onChange={(e) => setFromEmail(e.target.value)}
                  placeholder="Enter sender email"
                  className="h-10 rounded-[10px] border-slate-200 text-[14px] text-slate-700 bg-white focus-visible:ring-1 focus-visible:ring-slate-300 shadow-none" 
                />
              </div>

              {/* To */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-slate-800">To</label>
                <div 
                  className="flex flex-wrap items-center gap-2 border border-slate-200 rounded-[10px] px-3 py-1.5 min-h-[40px] bg-white focus-within:ring-1 focus-within:ring-slate-300 transition-shadow cursor-text"
                  onClick={() => document.getElementById('to-input')?.focus()}
                >
                  {toEmails.map((email) => (
                    <div key={email} className="flex items-center bg-[#f1f5f9] text-slate-700 text-[13px] font-medium px-2 py-1 rounded-md">
                      {email}
                      <button 
                        onClick={(e) => { e.stopPropagation(); removeToEmail(email); }}
                        className="ml-1.5 text-slate-400 hover:text-slate-600 focus:outline-none"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                      </button>
                    </div>
                  ))}
                  <input
                    id="to-input"
                    type="text"
                    value={toInput}
                    onChange={(e) => setToInput(e.target.value)}
                    onKeyDown={handleToKeyDown}
                    placeholder={toEmails.length === 0 ? "Add recipients..." : ""}
                    className="flex-1 bg-transparent min-w-[120px] text-[13px] text-slate-700 outline-none focus:ring-0 p-0 m-0 border-none"
                  />
                  <ChevronDown className="w-4 h-4 text-slate-400 ml-auto flex-shrink-0" />
                </div>
              </div>

              {/* CC */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-slate-800">CC</label>
                <div 
                  className="flex flex-wrap items-center gap-2 border border-slate-200 rounded-[10px] px-3 py-1.5 min-h-[40px] bg-white focus-within:ring-1 focus-within:ring-slate-300 transition-shadow cursor-text"
                  onClick={() => document.getElementById('cc-input')?.focus()}
                >
                  {ccEmails.map((email) => (
                    <div key={email} className="flex items-center bg-[#f1f5f9] text-slate-700 text-[13px] font-medium px-2 py-1 rounded-md">
                      {email}
                      <button 
                        onClick={(e) => { e.stopPropagation(); removeCcEmail(email); }}
                        className="ml-1.5 text-slate-400 hover:text-slate-600 focus:outline-none"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                      </button>
                    </div>
                  ))}
                  <input
                    id="cc-input"
                    type="text"
                    value={ccInput}
                    onChange={(e) => setCcInput(e.target.value)}
                    onKeyDown={handleCcKeyDown}
                    placeholder={ccEmails.length === 0 ? "Add CC recipients..." : ""}
                    className="flex-1 bg-transparent min-w-[120px] text-[13px] text-slate-700 outline-none focus:ring-0 p-0 m-0 border-none"
                  />
                  <ChevronDown className="w-4 h-4 text-slate-400 ml-auto flex-shrink-0" />
                </div>
              </div>

              {/* Subject */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-slate-800">Subject</label>
                <Input 
                  value={subjectText}
                  onChange={(e) => setSubjectText(e.target.value)}
                  placeholder="Enter email subject"
                  className="h-10 rounded-[10px] border-slate-200 text-[14px] text-slate-700 bg-white focus-visible:ring-1 focus-visible:ring-slate-300 shadow-none" 
                />
              </div>

              {/* Email Body */}
              <div className="flex flex-col gap-1.5 flex-1">
                <label className="text-[13px] font-semibold text-slate-800">Email Body</label>
                <div className="relative flex-1 flex flex-col">
                  <Textarea 
                    value={bodyText}
                    onChange={(e) => setBodyText(e.target.value)}
                    placeholder="Paste the email thread here..."
                    className="flex-1 min-h-[200px] h-full rounded-[10px] border-slate-200 text-[14px] text-slate-700 resize-none bg-white p-3 pr-6 leading-relaxed focus-visible:ring-1 focus-visible:ring-slate-300 shadow-none"
                  />
                </div>
              </div>

              {/* Info Note */}
              <div className="flex items-center gap-1.5 text-[12px] text-slate-500 mt-1">
                <Info className="w-4 h-4 text-[#3b82f6] fill-[#3b82f6]/10" />
                Include all relevant headers: From, To, Cc and the full email body.
              </div>
            </div>

            {/* Bottom Buttons */}
            <div className="grid grid-cols-2 gap-4 mt-auto border-t border-slate-100 pt-6">
              <Button 
                onClick={handleLoadSample}
                variant="outline" 
                className="border-slate-200 text-slate-700 font-semibold shadow-sm h-11 rounded-xl w-full hover:bg-slate-50 transition-colors"
              >
                <File className="w-4 h-4 mr-2" />
                Load Sample
              </Button>
              <Button className="bg-[#6538f9] hover:bg-[#5225e8] text-white font-semibold shadow-sm h-11 rounded-xl w-full transition-colors">
                <Sparkles className="w-4 h-4 mr-2" />
                Analyze Email
              </Button>
            </div>
          </Card>

          {/* Right Column: Status & Score */}
          <div className="flex flex-col gap-6">
            
            {/* Overall Thread Status */}
            <div className="flex flex-col gap-2.5">
              <h2 className="text-[15px] font-bold text-slate-900">Overall Thread Status</h2>
              <Card className="p-0 rounded-xl border-[#fdba74] border shadow-sm bg-white overflow-hidden flex flex-row items-stretch gap-0">
                <div className="w-[45%] flex items-center justify-center gap-3 px-4 py-5 border-r border-[#fdba74] bg-[#fff7ed]">
                  <div className="text-[#ea580c]">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>
                  </div>
                  <span className="text-[#ea580c] font-bold tracking-wide text-[15px]">ACTION REQUIRED</span>
                </div>
                <div className="w-[55%] px-6 py-5 flex items-center text-[13px] text-slate-600 leading-relaxed bg-white">
                  The email contains specific action items assigned to recipients that require their response.
                </div>
              </Card>
            </div>

            {/* Recipient-wise Status */}
            <div className="flex flex-col gap-2.5">
              <h2 className="text-[15px] font-bold text-slate-900">Recipient-wise Status</h2>
              
              <div className="flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                
                {/* SJ - Sarah Johnson */}
                <div className="flex flex-col border-b border-slate-100 bg-white">
                  <div className="px-4 py-3.5 flex items-center gap-4 hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => toggleRow('SJ')}>
                    <Avatar className="w-[38px] h-[38px] text-[13px]">
                      <AvatarFallback className="bg-[#f3e8ff] text-[#7e22ce] font-semibold">SJ</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[14px] text-slate-900">Sarah Johnson</span>
                        <Badge className="bg-[#f3e8ff] hover:bg-[#f3e8ff] text-[#9333ea] border-transparent font-medium px-1.5 py-0 h-4 text-[10px] rounded">Sender</Badge>
                      </div>
                      <span className="text-[13px] text-slate-500">sarah.j@novatech.com</span>
                    </div>
                    <div className="flex items-center gap-4 w-[360px]">
                      <div className="w-[130px]">
                        <Badge className="bg-[#fef9c3] hover:bg-[#fef9c3] text-[#ca8a04] border-transparent font-bold tracking-wide px-2 py-1 text-[10px] rounded flex items-center w-fit">
                          <Hourglass className="w-3 h-3 mr-1.5" />
                          WAITING
                        </Badge>
                      </div>
                      <div className="text-[12px] text-slate-600 leading-tight flex-1">
                        Waiting for recipients to respond to her requests.
                      </div>
                      {expandedRows.includes('SJ') ? <ChevronUp className="w-4 h-4 text-slate-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                    </div>
                  </div>
                  
                  {expandedRows.includes('SJ') && (
                    <div className="ml-[54px] mt-2 mb-4 mr-4 bg-[#f8faf9] border border-[#bbf7d0] rounded-xl p-4 flex">
                      <div className="flex-1 pr-6 border-r border-[#bbf7d0]">
                        <h4 className="text-[13px] font-bold text-slate-900 mb-1.5">Why this status?</h4>
                        <p className="text-[13px] text-slate-600 leading-relaxed">
                          Sarah is the sender and is awaiting a response from the team regarding the design drafts.
                        </p>
                      </div>
                      <div className="flex-1 pl-6">
                        <h4 className="text-[13px] font-bold text-slate-900 mb-2">Evidence from email</h4>
                        <div className="bg-white border border-slate-200 rounded-lg p-3">
                          <p className="text-[13px] font-semibold text-[#15803d] leading-relaxed">
                            "Let me know if you have any questions."
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* RK - Rajesh Kumar */}
                <div className="flex flex-col border-b border-slate-100 bg-white">
                  <div className="px-4 py-3.5 flex items-center gap-4 hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => toggleRow('RK')}>
                    <Avatar className="w-[38px] h-[38px] text-[13px]">
                      <AvatarFallback className="bg-[#dcfce7] text-[#15803d] font-semibold">RK</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[14px] text-slate-900">Rajesh Kumar</span>
                        <Badge className="bg-[#e0e7ff] hover:bg-[#e0e7ff] text-[#4f46e5] border-transparent font-medium px-1.5 py-0 h-4 text-[10px] rounded">To</Badge>
                      </div>
                      <span className="text-[13px] text-slate-500">rajesh.k@novatech.com</span>
                    </div>
                    <div className="flex items-center gap-4 w-[360px]">
                      <div className="w-[130px]">
                        <Badge className="bg-[#ffedd5] hover:bg-[#ffedd5] text-[#ea580c] border-transparent font-bold tracking-wide px-2 py-1 text-[10px] rounded flex items-center w-fit">
                          <ClipboardList className="w-3 h-3 mr-1.5" />
                          ACTION REQUIRED
                        </Badge>
                      </div>
                      <div className="text-[12px] text-slate-600 leading-tight flex-1">
                        Explicitly asked to review and provide feedback.
                      </div>
                      {expandedRows.includes('RK') ? <ChevronUp className="w-4 h-4 text-slate-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                    </div>
                  </div>
                  
                  {expandedRows.includes('RK') && (
                    <div className="ml-[54px] mt-2 mb-4 mr-4 bg-[#f8faf9] border border-[#bbf7d0] rounded-xl p-4 flex">
                      <div className="flex-1 pr-6 border-r border-[#bbf7d0]">
                        <h4 className="text-[13px] font-bold text-slate-900 mb-1.5">Why this status?</h4>
                        <p className="text-[13px] text-slate-600 leading-relaxed">
                          Rajesh has been asked to review the changes and share feedback by EOD tomorrow.
                        </p>
                      </div>
                      <div className="flex-1 pl-6">
                        <h4 className="text-[13px] font-bold text-slate-900 mb-2">Evidence from email</h4>
                        <div className="bg-white border border-slate-200 rounded-lg p-3">
                          <p className="text-[13px] font-semibold text-[#15803d] leading-relaxed">
                            "Rajesh, could you please review the latest changes and share your feedback by EOD tomorrow?"
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* MP - Megha Patel */}
                <div className="flex flex-col border-b border-slate-100 bg-white">
                  <div className="px-4 py-3.5 flex items-center gap-4 hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => toggleRow('MP')}>
                    <Avatar className="w-[38px] h-[38px] text-[13px]">
                      <AvatarFallback className="bg-[#e0e7ff] text-[#4338ca] font-semibold">MP</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[14px] text-slate-900">Megha Patel</span>
                        <Badge className="bg-[#e0e7ff] hover:bg-[#e0e7ff] text-[#4f46e5] border-transparent font-medium px-1.5 py-0 h-4 text-[10px] rounded">To</Badge>
                      </div>
                      <span className="text-[13px] text-slate-500">megha.p@novatech.com</span>
                    </div>
                    <div className="flex items-center gap-4 w-[360px]">
                      <div className="w-[130px]">
                        <Badge className="bg-[#ffedd5] hover:bg-[#ffedd5] text-[#ea580c] border-transparent font-bold tracking-wide px-2 py-1 text-[10px] rounded flex items-center w-fit">
                          <ClipboardList className="w-3 h-3 mr-1.5" />
                          ACTION REQUIRED
                        </Badge>
                      </div>
                      <div className="text-[12px] text-slate-600 leading-tight flex-1">
                        Needs to update prototypes after receiving feedback.
                      </div>
                      {expandedRows.includes('MP') ? <ChevronUp className="w-4 h-4 text-slate-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                    </div>
                  </div>
                  
                  {expandedRows.includes('MP') && (
                    <div className="ml-[54px] mt-2 mb-4 mr-4 bg-[#f8faf9] border border-[#bbf7d0] rounded-xl p-4 flex">
                      <div className="flex-1 pr-6 border-r border-[#bbf7d0]">
                        <h4 className="text-[13px] font-bold text-slate-900 mb-1.5">Why this status?</h4>
                        <p className="text-[13px] text-slate-600 leading-relaxed">
                          Megha is assigned a follow-up task to update the prototypes.
                        </p>
                      </div>
                      <div className="flex-1 pl-6">
                        <h4 className="text-[13px] font-bold text-slate-900 mb-2">Evidence from email</h4>
                        <div className="bg-white border border-slate-200 rounded-lg p-3">
                          <p className="text-[13px] font-semibold text-[#15803d] leading-relaxed">
                            "Megha, once we have Rajesh's input, can you update the prototypes accordingly?"
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* AS - Arun Singh */}
                <div className="flex flex-col border-b border-slate-100 bg-white">
                  <div className="px-4 py-3.5 flex items-center gap-4 hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => toggleRow('AS')}>
                    <Avatar className="w-[38px] h-[38px] text-[13px]">
                      <AvatarFallback className="bg-[#fef9c3] text-[#b45309] font-semibold">AS</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[14px] text-slate-900">Arun Singh</span>
                        <Badge className="bg-[#e0e7ff] hover:bg-[#e0e7ff] text-[#4f46e5] border-transparent font-medium px-1.5 py-0 h-4 text-[10px] rounded">To</Badge>
                      </div>
                      <span className="text-[13px] text-slate-500">arun.s@novatech.com</span>
                    </div>
                    <div className="flex items-center gap-4 w-[360px]">
                      <div className="w-[130px]">
                        <Badge className="bg-[#dcfce7] hover:bg-[#dcfce7] text-[#16a34a] border-transparent font-bold tracking-wide px-2 py-1 text-[10px] rounded flex items-center w-fit">
                          <Info className="w-3 h-3 mr-1.5" />
                          FYI
                        </Badge>
                      </div>
                      <div className="text-[12px] text-slate-600 leading-tight flex-1">
                        Included for visibility only.
                      </div>
                      {expandedRows.includes('AS') ? <ChevronUp className="w-4 h-4 text-slate-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                    </div>
                  </div>
                  
                  {expandedRows.includes('AS') && (
                    <div className="ml-[54px] mt-2 mb-4 mr-4 bg-[#f8faf9] border border-[#bbf7d0] rounded-xl p-4 flex">
                      <div className="flex-1 pr-6 border-r border-[#bbf7d0]">
                        <h4 className="text-[13px] font-bold text-slate-900 mb-1.5">Why this status?</h4>
                        <p className="text-[13px] text-slate-600 leading-relaxed">
                          Arun is looped in purely for informational purposes.
                        </p>
                      </div>
                      <div className="flex-1 pl-6">
                        <h4 className="text-[13px] font-bold text-slate-900 mb-2">Evidence from email</h4>
                        <div className="bg-white border border-slate-200 rounded-lg p-3">
                          <p className="text-[13px] font-semibold text-[#15803d] leading-relaxed">
                            "Looping in Arun and the design team for visibility."
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* TD - Design Team */}
                <div className="flex flex-col bg-white">
                  <div className="px-4 py-3.5 flex items-center gap-4 hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => toggleRow('TD')}>
                    <Avatar className="w-[38px] h-[38px] text-[13px]">
                      <AvatarFallback className="bg-[#dcfce7] text-[#15803d] font-semibold">TD</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[14px] text-slate-900">Design Team</span>
                        <Badge className="bg-[#e0e7ff] hover:bg-[#e0e7ff] text-[#4f46e5] border-transparent font-medium px-1.5 py-0 h-4 text-[10px] rounded">CC</Badge>
                      </div>
                      <span className="text-[13px] text-slate-500">team.design@novatech.com</span>
                    </div>
                    <div className="flex items-center gap-4 w-[360px]">
                      <div className="w-[130px]">
                        <Badge className="bg-[#dcfce7] hover:bg-[#dcfce7] text-[#16a34a] border-transparent font-bold tracking-wide px-2 py-1 text-[10px] rounded flex items-center w-fit">
                          <Info className="w-3 h-3 mr-1.5" />
                          FYI
                        </Badge>
                      </div>
                      <div className="text-[12px] text-slate-600 leading-tight flex-1">
                        Looped in for visibility.
                      </div>
                      {expandedRows.includes('TD') ? <ChevronUp className="w-4 h-4 text-slate-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                    </div>
                  </div>
                  
                  {expandedRows.includes('TD') && (
                    <div className="ml-[54px] mt-2 mb-4 mr-4 bg-[#f8faf9] border border-[#bbf7d0] rounded-xl p-4 flex">
                      <div className="flex-1 pr-6 border-r border-[#bbf7d0]">
                        <h4 className="text-[13px] font-bold text-slate-900 mb-1.5">Why this status?</h4>
                        <p className="text-[13px] text-slate-600 leading-relaxed">
                          The design team is looped in purely for informational purposes.
                        </p>
                      </div>
                      <div className="flex-1 pl-6">
                        <h4 className="text-[13px] font-bold text-slate-900 mb-2">Evidence from email</h4>
                        <div className="bg-white border border-slate-200 rounded-lg p-3">
                          <p className="text-[13px] font-semibold text-[#15803d] leading-relaxed">
                            "Looping in Arun and the design team for visibility."
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* Confidence Score */}
            <Card className="p-5 rounded-xl border-[#e9d5ff] shadow-sm bg-[#faf8ff] flex flex-row items-center justify-between">
              <div className="flex gap-3 items-start">
                <div className="text-[#6d28d9] mt-0.5">
                  <Sparkles className="w-[22px] h-[22px] stroke-[1.5]" />
                </div>
                <div className="flex flex-col">
                  <h3 className="font-bold text-slate-900 text-[15px]">Confidence Score</h3>
                  <p className="text-[13px] text-slate-600 mt-1 max-w-[360px] leading-relaxed">
                    High confidence. This classification is based on clear action items and assignments in the email.
                  </p>
                </div>
              </div>
              <div className="relative flex items-center justify-center mr-2">
                <svg className="w-[72px] h-[72px] transform -rotate-90">
                  <circle className="text-[#ede9fe]" strokeWidth="8.5" stroke="currentColor" fill="transparent" r="30" cx="36" cy="36" />
                  <circle className="text-[#6d28d9]" strokeWidth="8.5" strokeDasharray="188.4" strokeDashoffset="15.0" strokeLinecap="round" stroke="currentColor" fill="transparent" r="30" cx="36" cy="36" />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-[16px] font-bold text-[#6d28d9] tracking-tight">92%</span>
                </div>
              </div>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
}
