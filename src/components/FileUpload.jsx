import React, { useState } from 'react';
import { 
  UploadCloud, 
  FileText, 
  FileCheck, 
  Sparkles, 
  BookOpen, 
  Database, 
  Code, 
  Cpu, 
  ArrowRight,
  ClipboardList
} from 'lucide-react';
import { SAMPLE_DOCUMENTS } from '../data/sampleDocuments';

export default function FileUpload({ 
  onDocumentLoaded, 
  isParsing, 
  parsingProgress, 
  parsingMessage 
}) {
  const [activeInputType, setActiveInputType] = useState('upload'); // 'upload' | 'paste' | 'samples'
  const [pastedText, setPastedText] = useState('');
  const [pastedTitle, setPastedTitle] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onDocumentLoaded(file, 'file');
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    onDocumentLoaded(file, 'file');
  };

  const handlePasteSubmit = () => {
    if (!pastedText.trim()) return;
    const doc = {
      title: pastedTitle.trim() || 'Pasted Study Notes',
      fileType: 'txt',
      slidesCount: Math.ceil(pastedText.length / 800) || 1,
      wordCount: pastedText.trim().split(/\s+/).length,
      content: pastedText.trim()
    };
    onDocumentLoaded(doc, 'parsed');
  };

  const handleSampleSelect = (sample) => {
    onDocumentLoaded(sample, 'parsed');
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm">
      
      {/* 3-Step AI Quiz Workflow Banner */}
      <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-indigo-50 via-purple-50 to-blue-50 border border-indigo-100/80">
        <div className="text-xs font-black text-indigo-950 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-indigo-600" /> 3-Step AI Quiz Pipeline:
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-2.5 rounded-xl bg-white/80 border border-indigo-100 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-extrabold flex items-center justify-center text-[11px] shrink-0">1</span>
            <div>
              <div className="font-bold text-slate-900">Upload PPT / PDF</div>
              <div className="text-[10px] text-slate-500">Slides & text extracted</div>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-white/80 border border-purple-100 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-purple-600 text-white font-extrabold flex items-center justify-center text-[11px] shrink-0">2</span>
            <div>
              <div className="font-bold text-slate-900">Send to AI Model</div>
              <div className="text-[10px] text-slate-500">ChatGPT, Gemini, Copilot</div>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-white/80 border border-emerald-100 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-extrabold flex items-center justify-center text-[11px] shrink-0">3</span>
            <div>
              <div className="font-bold text-slate-900">Take Quiz & Revise</div>
              <div className="text-[10px] text-slate-500">Practice, Exam, Flashcards</div>
            </div>
          </div>
        </div>
      </div>

      {/* Input Mode Selector Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-100">

        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Upload Study Material <Sparkles className="w-5 h-5 text-indigo-500" />
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Upload your lecture slides (PPTX/PPT), course syllabus (PDF), or paste text to generate exam MCQs.
          </p>
        </div>

        <div className="flex items-center p-1 bg-slate-100 rounded-full border border-slate-200/70 self-stretch sm:self-auto justify-center">
          <button
            onClick={() => setActiveInputType('upload')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              activeInputType === 'upload' 
                ? 'bg-white text-indigo-600 shadow-xs' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Upload File
          </button>

          <button
            onClick={() => setActiveInputType('paste')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              activeInputType === 'paste' 
                ? 'bg-white text-indigo-600 shadow-xs' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Paste Text
          </button>

          <button
            onClick={() => setActiveInputType('samples')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              activeInputType === 'samples' 
                ? 'bg-indigo-600 text-white shadow-xs' 
                : 'text-indigo-600 hover:text-indigo-700'
            }`}
          >
            Sample Files ⚡
          </button>
        </div>
      </div>

      {/* Parsing Loader State */}
      {isParsing ? (
        <div className="py-16 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-indigo-50 border-4 border-indigo-200 border-t-indigo-600 animate-spin mx-auto flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">{parsingMessage || 'Analyzing document...'}</h3>
            <p className="text-xs text-slate-500 mt-1">Extracting text, slides, and structural terms</p>
          </div>
          <div className="max-w-md mx-auto bg-slate-100 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-indigo-600 h-full transition-all duration-300 rounded-full"
              style={{ width: `${parsingProgress}%` }}
            />
          </div>
        </div>
      ) : activeInputType === 'upload' ? (
        
        /* Drag & Drop File Loader */
        <div>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="border-2 border-dashed border-indigo-200 hover:border-indigo-500 bg-slate-50/70 hover:bg-indigo-50/30 rounded-3xl p-8 sm:p-12 text-center transition-all cursor-pointer group"
          >
            <input
              type="file"
              accept=".pdf,.pptx,.ppt,.txt"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload-input"
            />
            <label htmlFor="file-upload-input" className="cursor-pointer block space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-100/80 group-hover:scale-110 flex items-center justify-center text-indigo-600 mx-auto transition-transform">
                <UploadCloud className="w-8 h-8" />
              </div>
              <div>
                <span className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  Click to upload or drag & drop lecture file
                </span>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Supports PowerPoint presentations (<span className="font-mono text-indigo-600 font-bold">.pptx, .ppt</span>), PDFs (<span className="font-mono text-indigo-600 font-bold">.pdf</span>), and text files (<span className="font-mono">.txt</span>)
                </p>
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 group-hover:border-indigo-300 group-hover:shadow-xs transition-all">
                <FileCheck className="w-4 h-4 text-emerald-500" /> Max file size: 50 MB • Direct browser parsing
              </div>
            </label>
          </div>
        </div>

      ) : activeInputType === 'paste' ? (
        
        /* Text Paste Tab */
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Document / Unit Title (Optional)
            </label>
            <input
              type="text"
              value={pastedTitle}
              onChange={(e) => setPastedTitle(e.target.value)}
              placeholder="e.g., DBMS Chapter 4 - Normalization & Functional Dependencies"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">
                Paste Lecture Text / Syllabus Content
              </label>
              <span className="text-xs text-slate-400 font-mono">
                {pastedText.length} characters • {pastedText.trim() ? pastedText.trim().split(/\s+/).length : 0} words
              </span>
            </div>
            <textarea
              rows={8}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Paste lecture notes, syllabus topic, code comments, or textbook paragraphs here..."
              className="w-full p-4 rounded-2xl border border-slate-200 text-sm font-sans focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 resize-y"
            />
          </div>

          <button
            onClick={handlePasteSubmit}
            disabled={!pastedText.trim()}
            className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-all shadow-md shadow-indigo-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <ClipboardList className="w-4 h-4" /> Load Pasted Study Text
          </button>
        </div>

      ) : (

        /* Pre-loaded Sample Documents Tab */
        <div className="space-y-4">
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0 text-amber-600" />
            Try out instant MCQ generation with these sample university slide decks below!
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SAMPLE_DOCUMENTS.map((sample) => (
              <div
                key={sample.id}
                onClick={() => handleSampleSelect(sample)}
                className="p-5 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:shadow-lg transition-all bg-slate-50/50 hover:bg-indigo-50/20 cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-black tracking-wide uppercase">
                      {sample.category}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-400 uppercase">
                      .{sample.fileType}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-indigo-600 transition-colors line-clamp-2 mb-2">
                    {sample.title}
                  </h3>

                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 mb-4">
                    {sample.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium">
                    {sample.slidesCount} {sample.fileType === 'pptx' ? 'Slides' : 'Pages'} • {sample.wordCount} words
                  </span>
                  <span className="text-indigo-600 font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    Load <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      )}

    </div>
  );
}
