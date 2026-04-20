import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { BookOpen, ExternalLink, Copy, Check, AlertTriangle } from 'lucide-react';
import type { RetrievedDoc } from '../types';
import { MetricsPanel } from './MetricsPanel';

interface ResponseCardProps {
  response: string;
  docs?: RetrievedDoc[];
  quality?: any;
  hallucination?: any;
  timeMs?: number;
}

export function ResponseCard({ response, docs, quality, hallucination, timeMs }: ResponseCardProps) {
  const [copied, setCopied] = React.useState<string | null>(null);

  const copyCitation = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  // Extract disclaimer if it exists safely
  const parsed = useMemo(() => {
    const safeResponse = response || "";
    const parts = safeResponse.split('**Disclaimer:**');
    const mainText = parts[0] || "";
    const disclaimer = parts.length > 1 ? parts[1].trim() : null;
    return { mainText, disclaimer };
  }, [response]);

  if (!response) {
    return (
      <div className="glass-card p-8 text-center text-slate-400 animate-in fade-in">
        <p>No response available from the AI.</p>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4">
      
      {/* Main Response Section */}
      <div className="glass-card p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-[0.03] pointer-events-none">
          <BookOpen className="w-48 h-48 transform rotate-12" />
        </div>
        
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xs uppercase tracking-widest text-brand-400 font-semibold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
            AI Analysis
          </h2>
          <button 
            onClick={() => {
              navigator.clipboard.writeText(parsed.mainText);
              setCopied('main');
              setTimeout(() => setCopied(null), 2000);
            }}
            className="text-xs flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.08] hover:bg-white/[0.08] transition-all text-slate-400 hover:text-white"
          >
            {copied === 'main' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied === 'main' ? 'Copied' : 'Copy Response'}
          </button>
        </div>

        <div className="relative z-10 prose-dark max-w-none text-[15px] leading-relaxed">
          <ReactMarkdown>{parsed.mainText}</ReactMarkdown>
        </div>
        
        <MetricsPanel quality={quality} hallucination={hallucination} timeMs={timeMs} />
      </div>

      {/* Citations Section */}
      {(docs || []).length > 0 && (
        <div className="w-full">
          <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2 uppercase tracking-wide">
            Verified Sources ({(docs || []).length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(docs || []).map((doc, idx) => (
              <div key={idx} className="glass-card-hover p-5 flex flex-col group relative overflow-hidden transition-all duration-300 hover:-translate-y-1">
                <div className="absolute top-0 left-0 w-1 h-full bg-brand-500/50 group-hover:bg-brand-400 transition-colors" />
                
                <div className="flex justify-between items-start mb-3">
                  <div className="flex flex-wrap gap-2 items-center">
                    <span className="px-2 py-1 bg-brand-500/20 text-brand-300 border border-brand-500/30 rounded text-xs font-bold">
                      CCR § {doc.section_number}
                    </span>
                    <span className="text-xs text-slate-400 font-medium bg-surface-800 px-2 py-1 rounded border border-white/[0.05]">
                      Title {doc.title_number}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => copyCitation(`CCR Title ${doc.title_number}, § ${doc.section_number}: ${doc.title_description}`, idx.toString())}
                      className="p-1.5 text-slate-500 hover:text-white hover:bg-white/10 rounded transition-colors"
                      title="Copy Citation"
                    >
                      {copied === idx.toString() ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                    {doc.url && (
                      <a 
                        href={doc.url} 
                        target="_blank" 
                        rel="noreferrer"
                        className="p-1.5 text-slate-500 hover:text-brand-400 hover:bg-brand-500/10 rounded transition-colors"
                        title="Open Source"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
                
                <h4 className="text-sm font-medium text-slate-200 mb-2 leading-snug">
                  {doc.title_description}
                </h4>
                <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                  {doc.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Disclaimer Card */}
      {parsed.disclaimer && (
        <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-4 flex items-start gap-3 mt-4 animate-in fade-in">
          <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
          <div className="text-sm text-yellow-200/80 leading-relaxed prose-sm">
            <ReactMarkdown>{parsed.disclaimer}</ReactMarkdown>
          </div>
        </div>
      )}

    </div>
  );
}
