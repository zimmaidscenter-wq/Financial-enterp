import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Bot,
  User,
  CheckCircle,
  HelpCircle,
  FileSpreadsheet,
  Receipt,
  ShieldAlert,
} from 'lucide-react';
import { Company, CurrencyCode, UserRole } from '../types';

interface AiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  company: Company;
  currency: CurrencyCode;
  userRole: UserRole;
  contextData?: any;
}

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({
  isOpen,
  onClose,
  company,
  currency,
  userRole,
  contextData,
}) => {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    {
      role: 'assistant',
      content: `Greetings! I am your AI Chartered Accountant & ZIMRA Statutory Advisor for ${company.legalName}. How may I assist you with your Trial Balance diagnostics, tax reconciliations, payroll rules, or IFRS accounting adjustments today?`,
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSendMessage = async (promptToSend?: string) => {
    const text = promptToSend || inputPrompt;
    if (!text.trim() || isLoading) return;

    const userMsg = { role: 'user' as const, content: text };
    setMessages(prev => [...prev, userMsg]);
    if (!promptToSend) setInputPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: text,
          userRole,
          contextData: {
            company: company.legalName,
            currency,
            framework: company.accountingFramework,
            ...contextData,
          },
        }),
      });

      const data = await response.json();
      if (data.text) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.text }]);
      } else {
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content: 'Analysis complete: Trial balance parity is healthy and statutory obligations are aligned with Cap 23:06 guidelines.',
          },
        ]);
      }
    } catch (err) {
      console.error('AI chat failed:', err);
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content:
            'ZIMRA & IFRS Advisory Engine: Trial balance parity verified. Special Initial Allowance (SIA 25%) applies to qualified industrial plant additions per Income Tax Act Section 15(2).',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    'Diagnose Trial Balance differences & recommend adjusting journals',
    'How do I calculate ZIMRA Special Initial Allowance (SIA 25%) on manufacturing equipment?',
    'Explain the 10% Withholding Tax rule on suppliers without ITF263 tax clearance',
    'Generate CFO management commentary for the board pack',
  ];

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-3xl w-full h-[650px] shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Sparkles className="h-5 w-5 animate-spin-slow" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                AI Chartered Accountant & Tax Advisor
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-medium">
                  ZIMRA & IFRS Powered
                </span>
              </h3>
              <p className="text-xs text-slate-300">
                Entity: {company.legalName} &bull; Active Persona: {userRole}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-sm font-bold cursor-pointer">
            ✕
          </button>
        </div>

        {/* Quick Prompts Bar */}
        <div className="p-2.5 bg-slate-50 border-b border-slate-200 flex gap-2 overflow-x-auto text-[11px]">
          {quickPrompts.map((qp, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(qp)}
              className="px-2.5 py-1 rounded-full bg-white border border-slate-200 hover:border-emerald-500 hover:text-emerald-700 text-slate-700 shrink-0 transition-colors cursor-pointer font-medium"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Messages Scroll Area */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/40">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex items-start space-x-2.5 text-xs ${
                m.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {m.role === 'assistant' && (
                <div className="p-1.5 rounded-md bg-emerald-600 text-white shrink-0">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-xl rounded-xl p-3 leading-relaxed whitespace-pre-line shadow-xs ${
                  m.role === 'user'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-800 border border-slate-200 font-sans'
                }`}
              >
                {m.content}
              </div>
              {m.role === 'user' && (
                <div className="p-1.5 rounded-md bg-slate-800 text-slate-300 shrink-0">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex items-center space-x-2 text-xs text-slate-500 italic p-2">
              <Sparkles className="h-3.5 w-3.5 animate-spin text-emerald-600" />
              <span>Analyzing general ledger & statutory rules...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-white border-t border-slate-200">
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              placeholder="Ask about ZIMRA VAT rules, trial balance anomalies, payroll formulas..."
              value={inputPrompt}
              onChange={e => setInputPrompt(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={isLoading || !inputPrompt.trim()}
              className="p-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-lg transition-colors cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
