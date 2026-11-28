import React, { useState } from 'react';
import { FileText, Tag, ChevronDown, ChevronUp, CheckCircle, RefreshCw } from 'lucide-react';

export default function DocumentPreview({ document, extractedTopics = [], onChangeDocument }) {
  const [showFullPreview, setShowFullPreview] = useState(false);

  if (!document) return null;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[10px] font-bold uppercase">
                {document.fileType || 'TXT'}
              </span>
              <h3 className="font-extrabold text-slate-900 text-base sm:text-lg line-clamp-1">
                {document.title}
              </h3>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {document.slidesCount} {document.fileType === 'pptx' ? 'Slides' : 'Pages'} • {document.wordCount} words extracted
            </p>
          </div>
        </div>

        <button
          onClick={onChangeDocument}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Change Material
        </button>

      </div>

      {/* Extracted Topics Pills */}
      {extractedTopics.length > 0 && (
        <div className="pt-4 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Tag className="w-3.5 h-3.5 text-indigo-500" /> Extracted Unit / Subject Topics:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {extractedTopics.map((topic, i) => (
              <span 
                key={i} 
                className="px-3 py-1 rounded-full bg-indigo-50/80 border border-indigo-100 text-indigo-700 text-xs font-semibold"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Text Preview Collapsible */}
      <div className="mt-4 pt-3 border-t border-slate-100">
        <button
          onClick={() => setShowFullPreview(!showFullPreview)}
          className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          {showFullPreview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          {showFullPreview ? 'Hide Document Preview' : 'View Extracted Text Preview'}
        </button>

        {showFullPreview && (
          <div className="mt-3 p-4 bg-slate-900 rounded-2xl text-slate-200 text-xs font-mono max-h-60 overflow-y-auto leading-relaxed border border-slate-800">
            <pre className="whitespace-pre-wrap font-mono">{document.content}</pre>
          </div>
        )}
      </div>

    </div>
  );
}
