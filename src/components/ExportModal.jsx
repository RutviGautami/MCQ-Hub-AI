import React, { useState } from 'react';
import { X, Download, FileText, Code, Printer, Copy, Check } from 'lucide-react';

export default function ExportModal({ isOpen, onClose, questions = [], docTitle }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !questions || questions.length === 0) return null;

  const handleCopyText = () => {
    let plainText = `MCQ Hub AI Exam Paper - ${docTitle || 'Study Set'}\nTotal Questions: ${questions.length}\n\n`;
    questions.forEach((q, idx) => {
      plainText += `Q${idx + 1}. ${q.question}\n`;
      q.options.forEach((opt, optIdx) => {
        plainText += `   ${String.fromCharCode(65 + optIdx)}) ${opt}\n`;
      });
      plainText += `   Correct Answer: Option ${String.fromCharCode(65 + q.correctAnswer)}\n`;
      plainText += `   Explanation: ${q.explanation}\n\n`;
    });

    navigator.clipboard.writeText(plainText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(questions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${(docTitle || 'mcq_set').replace(/\s+/g, '_')}_mcqs.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleDownloadCsv = () => {
    let csvStr = "Question Number,Question Text,Option A,Option B,Option C,Option D,Correct Option,Explanation\n";
    questions.forEach((q, idx) => {
      const escape = (str) => `"${(str || '').replace(/"/g, '""')}"`;
      csvStr += `${idx + 1},${escape(q.question)},${escape(q.options[0])},${escape(q.options[1])},${escape(q.options[2])},${escape(q.options[3])},${String.fromCharCode(65 + q.correctAnswer)},${escape(q.explanation)}\n`;
    });

    const dataStr = "data:text/csv;charset=utf-8," + encodeURIComponent(csvStr);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${(docTitle || 'mcq_set').replace(/\s+/g, '_')}_mcqs.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-6">
        
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Export Exam Questions</h3>
              <p className="text-xs text-slate-500 font-medium">{questions.length} questions available</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          
          {/* Printable Exam Paper */}
          <button
            onClick={handlePrintPdf}
            className="p-4 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 text-left transition-all group"
          >
            <Printer className="w-6 h-6 text-indigo-600 mb-2 group-hover:scale-110 transition-transform" />
            <div className="font-bold text-slate-900 text-xs">Printable PDF Exam</div>
            <div className="text-[10px] text-slate-500 font-medium">Question paper + Answer Key</div>
          </button>

          {/* JSON Export */}
          <button
            onClick={handleDownloadJson}
            className="p-4 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 text-left transition-all group"
          >
            <Code className="w-6 h-6 text-purple-600 mb-2 group-hover:scale-110 transition-transform" />
            <div className="font-bold text-slate-900 text-xs">Download JSON</div>
            <div className="text-[10px] text-slate-500 font-medium">For Anki / App import</div>
          </button>

          {/* CSV Export */}
          <button
            onClick={handleDownloadCsv}
            className="p-4 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 text-left transition-all group"
          >
            <FileText className="w-6 h-6 text-emerald-600 mb-2 group-hover:scale-110 transition-transform" />
            <div className="font-bold text-slate-900 text-xs">Export CSV Sheet</div>
            <div className="text-[10px] text-slate-500 font-medium">Spreadsheet / LMS format</div>
          </button>

          {/* Copy Raw Text */}
          <button
            onClick={handleCopyText}
            className="p-4 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 text-left transition-all group"
          >
            {copied ? <Check className="w-6 h-6 text-emerald-600 mb-2" /> : <Copy className="w-6 h-6 text-slate-700 mb-2 group-hover:scale-110 transition-transform" />}
            <div className="font-bold text-slate-900 text-xs">{copied ? 'Copied to Clipboard!' : 'Copy Plain Text'}</div>
            <div className="text-[10px] text-slate-500 font-medium">Copy all Q&A text</div>
          </button>

        </div>

        <div className="pt-2 text-right">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
