import React from 'react';
import { 
  Sparkles, 
  FileText, 
  BookOpen, 
  Clock, 
  BrainCircuit, 
  History, 
  Key, 
  Download,
  GraduationCap
} from 'lucide-react';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  hasGeneratedQuestions, 
  hasDocument, 
  apiKey, 
  onOpenApiKeyModal,
  onOpenExportModal,
  savedTestsCount
}) {
  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        
        {/* Brand Logo & Tagline */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('upload')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 hover:scale-105 transition-transform">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 tracking-tight">
                MCQ Hub <span className="text-indigo-600 font-black">AI</span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-500" /> Exam Standard
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium hidden sm:block">
              Generate University MCQs from PPT & PDF
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1.5 rounded-full border border-slate-200/60">
          <button
            onClick={() => setActiveTab('gemini-chat')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold transition-all ${
              activeTab === 'gemini-chat'
                ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            Gemini AI Chat
          </button>

          <button
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
              activeTab === 'upload'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Upload & Create
          </button>


          <button
            onClick={() => setActiveTab('typeform')}
            disabled={!hasGeneratedQuestions}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
              activeTab === 'typeform'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-sm'
                : hasGeneratedQuestions
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                : 'text-slate-400 cursor-not-allowed opacity-60'
            }`}
            title={!hasGeneratedQuestions ? 'Generate MCQs first to access Typeform Quiz Mode' : ''}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Typeform Quiz
          </button>

          <button
            onClick={() => setActiveTab('practice')}
            disabled={!hasGeneratedQuestions}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
              activeTab === 'practice'
                ? 'bg-white text-indigo-600 shadow-xs'
                : hasGeneratedQuestions
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                : 'text-slate-400 cursor-not-allowed opacity-60'
            }`}
            title={!hasGeneratedQuestions ? 'Generate MCQs first to access Practice Mode' : ''}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Practice Mode
          </button>


          <button
            onClick={() => setActiveTab('exam')}
            disabled={!hasGeneratedQuestions}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
              activeTab === 'exam'
                ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-sm'
                : hasGeneratedQuestions
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                : 'text-slate-400 cursor-not-allowed opacity-60'
            }`}
            title={!hasGeneratedQuestions ? 'Generate MCQs first to access Exam Mode' : ''}
          >
            <Clock className="w-3.5 h-3.5" />
            Timed Exam
          </button>

          <button
            onClick={() => setActiveTab('flashcards')}
            disabled={!hasDocument}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
              activeTab === 'flashcards'
                ? 'bg-white text-indigo-600 shadow-xs'
                : hasDocument
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                : 'text-slate-400 cursor-not-allowed opacity-60'
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5" />
            Flashcards
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
              activeTab === 'history'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Saved ({savedTestsCount})
          </button>
        </nav>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2">
          {hasGeneratedQuestions && (
            <button
              onClick={onOpenExportModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs hover:shadow-md"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
          )}

          <button
            onClick={onOpenApiKeyModal}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-bold transition-all ${
              apiKey
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {apiKey ? 'API Key Active' : 'Use Gemini API'}
            </span>
          </button>
        </div>

      </div>

      {/* Mobile Tab Bar */}
      <div className="md:hidden flex items-center justify-around bg-slate-50 border-t border-slate-200 py-2 px-1 overflow-x-auto">
        <button
          onClick={() => setActiveTab('gemini-chat')}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold px-2 ${
            activeTab === 'gemini-chat' ? 'text-indigo-600' : 'text-slate-500'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          AI Chat
        </button>

        <button
          onClick={() => setActiveTab('upload')}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold px-2 ${
            activeTab === 'upload' ? 'text-indigo-600' : 'text-slate-500'
          }`}
        >
          <FileText className="w-4 h-4" />
          Upload
        </button>

        <button
          onClick={() => setActiveTab('typeform')}
          disabled={!hasGeneratedQuestions}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold px-2 ${
            activeTab === 'typeform' ? 'text-indigo-600' : hasGeneratedQuestions ? 'text-slate-500' : 'text-slate-300'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Quiz
        </button>

        <button
          onClick={() => setActiveTab('practice')}
          disabled={!hasGeneratedQuestions}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold px-2 ${
            activeTab === 'practice' ? 'text-indigo-600' : hasGeneratedQuestions ? 'text-slate-500' : 'text-slate-300'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Practice
        </button>

        <button
          onClick={() => setActiveTab('exam')}
          disabled={!hasGeneratedQuestions}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold px-2 ${
            activeTab === 'exam' ? 'text-indigo-600' : hasGeneratedQuestions ? 'text-slate-500' : 'text-slate-300'
          }`}
        >
          <Clock className="w-4 h-4" />
          Exam
        </button>

        <button
          onClick={() => setActiveTab('flashcards')}
          disabled={!hasDocument}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold px-2 ${
            activeTab === 'flashcards' ? 'text-indigo-600' : hasDocument ? 'text-slate-500' : 'text-slate-300'
          }`}
        >
          <BrainCircuit className="w-4 h-4" />
          Cards
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold px-2 ${
            activeTab === 'history' ? 'text-indigo-600' : 'text-slate-500'
          }`}
        >
          <History className="w-4 h-4" />
          Saved
        </button>
      </div>
    </header>
  );
}
