import React, { useState } from 'react';
import { Search, Clock, AlertCircle, BookOpen, MessageSquare, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from './store/useAppStore';
import { useQuery } from './hooks/useQuery';
import { useStats } from './hooks/useStats';

import { ErrorCard } from './components/ErrorCard';
import { ResponseCard } from './components/ResponseCard';
import { LoadingSkeleton } from './components/LoadingSkeleton';

function Sidebar() {
  const { history, clearHistory, setQuestion } = useAppStore();
  const { stats, loading } = useStats();
  const { submit } = useQuery();

  return (
    <div className="w-72 border-r border-white/[0.08] bg-surface-800/50 backdrop-blur-md hidden md:flex flex-col h-full">
      <div className="flex items-center gap-3 p-6 border-b border-white/[0.08]">
        <div className="h-10 w-10 rounded-xl bg-brand-500/20 flex items-center justify-center border border-brand-500/30">
          <BookOpen className="text-brand-400 w-5 h-5" />
        </div>
        <div>
          <h1 className="font-bold text-slate-100 uppercase tracking-wide text-sm">CCR Agent</h1>
          <p className="text-xs text-slate-400">Compliance Assistant</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
        <h2 className="section-title mb-2 px-2">Recent Queries</h2>
        <AnimatePresence>
          {history.length === 0 ? (
            <p className="text-sm text-slate-500 px-2 italic">No history yet.</p>
          ) : (
            history.map((entry) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => {
                  setQuestion(entry.question);
                  submit(entry.question);
                }}
                className="p-3 rounded-xl hover:bg-white/[0.04] transition-colors cursor-pointer border border-transparent hover:border-white/[0.05] group"
              >
                <div className="flex items-start gap-2">
                  <MessageSquare className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <div className="overflow-hidden">
                    <p className="text-sm text-slate-300 truncate font-medium">{entry.question}</p>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      <div className="p-4 border-t border-white/[0.08] flex flex-col gap-4">
        {!loading && stats?.coverage && (
          <div className="bg-surface-900/50 p-3 rounded-xl border border-white/[0.04]">
             <h3 className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-brand-400" /> System Coverage
             </h3>
             <div className="flex justify-between items-center text-xs mb-1">
                <span className="text-slate-400">Sections Indexed</span>
                <span className="text-emerald-400 font-medium">{stats.coverage.extracted}</span>
             </div>
             <div className="w-full bg-surface-800 rounded-full h-1.5 mt-2 overflow-hidden">
                <div className="bg-brand-500 h-1.5 rounded-full" style={{ width: `${stats.coverage.percent}%` }}></div>
             </div>
             <p className="text-[10px] text-slate-500 text-right mt-1">{stats.coverage.percent}% completeness</p>
          </div>
        )}
        <button 
          onClick={clearHistory}
          className="w-full btn-ghost text-xs justify-center"
        >
          Clear History
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const { question, setQuestion, result, loadingState, error } = useAppStore();
  const { submit } = useQuery();
  const [isFocused, setIsFocused] = useState(false);
  const resultsRef = React.useRef<HTMLDivElement>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    submit(question);
    
    // Auto-scroll after a short delay to allow loader to render
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  return (
    <div className="flex h-screen bg-surface-900 text-slate-100 overflow-hidden font-sans">
      <Sidebar />
      
      <main className="flex-1 flex flex-col items-center relative overflow-y-auto scroll-smooth">
        {/* Glow effect */}
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-brand-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="w-full max-w-4xl px-6 py-12 flex flex-col h-full z-10">
          
          {/* Header */}
          {!result && loadingState !== 'loading' && (
             <motion.div 
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               className="flex-1 flex flex-col justify-center items-center text-center max-w-2xl mx-auto"
             >
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-medium mb-6">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
                  </span>
                  RAG Engine Online
                </div>
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
                  California Code of Regulations AI
                </h1>
                <p className="text-slate-400 text-lg mb-10 w-full max-w-lg">
                  Ask compliance questions and instantly get accurate, cited answers from the official CCR index.
                </p>
             </motion.div>
          )}

          {/* Search Bar - Sticks to top or centers based on state */}
          <div className={`w-full transition-all duration-500 ${result || loadingState === 'loading' ? 'mb-8 sticky top-6 z-20' : 'mb-auto'}`}>
            <form onSubmit={handleSearch} className="relative group">
              <div className={`absolute -inset-0.5 bg-gradient-to-r from-brand-500 to-purple-500 rounded-2xl opacity-20 group-hover:opacity-40 transition duration-500 blur-md ${isFocused ? 'opacity-60 blur-lg' : ''}`}></div>
              <div className="relative flex items-center bg-surface-800 rounded-2xl p-2 border border-white/[0.08] shadow-2xl">
                <Search className={`w-6 h-6 ml-4 transition-colors ${isFocused ? 'text-brand-400' : 'text-slate-500'}`} />
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  placeholder="e.g. What are the water regulations for a restaurant in California?"
                  className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 text-slate-100 px-4 py-3 placeholder-slate-500 text-lg"
                />
                <button 
                  type="submit" 
                  disabled={!question.trim() || loadingState === 'loading'}
                  className="btn-primary rounded-xl px-6 py-3 ml-2 disabled:opacity-50"
                >
                  {loadingState === 'loading' ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Analyze'}
                </button>
              </div>
            </form>
          </div>

          {/* Auto-scroll anchor */}
          <div ref={resultsRef} className="scroll-mt-6" />

          {/* Error State */}
          {error && <ErrorCard error={error} onRetry={() => submit(question)} />}

          {/* Loading Skeleton */}
          {loadingState === 'loading' && !error && <LoadingSkeleton />}

          {/* Results Area */}
          {result && loadingState === 'success' && (
            <ResponseCard 
              response={result.response} 
              docs={result.retrieved_docs} 
              quality={result.quality}
              hallucination={result.hallucination_check}
              timeMs={result.processing_time_ms}
            />
          )}

        </div>
      </main>
    </div>
  );
}
