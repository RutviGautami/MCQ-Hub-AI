import React, { useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Bookmark, 
  Flag, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  BookOpen,
  RotateCcw,
  Check,
  Zap,
  Info
} from 'lucide-react';

export default function PracticeMode({ questions = [], docTitle }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({}); // { qId: selectedOptionIndex }
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set());
  const [flaggedIds, setFlaggedIds] = useState(new Set());
  const [simplifiedExplanations, setSimplifiedExplanations] = useState({}); // { qId: boolean }

  if (!questions || questions.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm space-y-4">
        <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
        <h3 className="text-lg font-bold text-slate-800">No MCQs Available</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Upload a document and click "Generate Exam MCQs" to enter practice mode.
        </p>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const qId = currentQ.id || currentIndex + 1;
  const selectedAns = userAnswers[qId];
  const hasAnswered = selectedAns !== undefined;
  const isCorrect = hasAnswered && selectedAns === currentQ.correctAnswer;

  const toggleBookmark = (id) => {
    const next = new Set(bookmarkedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setBookmarkedIds(next);
  };

  const toggleFlag = (id) => {
    const next = new Set(flaggedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setFlaggedIds(next);
  };

  const handleSelectOption = (optionIndex) => {
    if (hasAnswered) return; // Prevent changing in practice mode once revealed
    setUserAnswers({ ...userAnswers, [qId]: optionIndex });
  };

  const handleResetAnswers = () => {
    setUserAnswers({});
    setCurrentIndex(0);
  };

  const answeredCount = Object.keys(userAnswers).length;
  const correctCount = Object.entries(userAnswers).filter(([id, ansIdx]) => {
    const q = questions.find(item => (item.id || item.index) == id);
    return q && q.correctAnswer === ansIdx;
  }).length;

  return (
    <div className="space-y-6">
      
      {/* Top Header & Progress Stats */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-extrabold text-xs">
              Interactive Practice Mode
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {docTitle || 'Study Set'}
            </span>
          </div>
          <h2 className="text-lg font-black text-slate-900 mt-1">
            Question {currentIndex + 1} of {questions.length}
          </h2>
        </div>

        <div className="flex items-center gap-4 text-xs font-bold">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700">
            <span>Score:</span>
            <span className="text-emerald-600 font-extrabold">{correctCount} / {answeredCount}</span>
          </div>

          <button
            onClick={handleResetAnswers}
            className="flex items-center gap-1 text-slate-500 hover:text-slate-900 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Quiz
          </button>
        </div>
      </div>

      {/* Main Question Display Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
        
        {/* Question Meta Bar */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-bold">
              📌 PPT Topic: {currentQ.topic || 'General'}
            </span>

            {currentQ.slideRef && (
              <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 font-extrabold border border-amber-200/80">
                📍 {currentQ.slideRef}
              </span>
            )}

            <span className={`px-2.5 py-1 rounded-lg font-bold ${
              currentQ.difficulty === 'Hard' ? 'bg-rose-50 text-rose-700' :
              currentQ.difficulty === 'Medium' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'
            }`}>
              {currentQ.difficulty || 'Medium'}
            </span>
          </div>






          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleFlag(qId)}
              className={`p-2 rounded-xl border transition-all ${
                flaggedIds.has(qId) 
                  ? 'bg-amber-50 text-amber-600 border-amber-300' 
                  : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'
              }`}
              title="Flag for review"
            >
              <Flag className="w-4 h-4" />
            </button>

            <button
              onClick={() => toggleBookmark(qId)}
              className={`p-2 rounded-xl border transition-all ${
                bookmarkedIds.has(qId) 
                  ? 'bg-indigo-50 text-indigo-600 border-indigo-300' 
                  : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'
              }`}
              title="Bookmark question"
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Question Text */}
        <div className="space-y-2">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed whitespace-pre-wrap">
            {currentQ.question}
          </h3>
        </div>

        {/* Options List */}
        <div className="space-y-3">
          {currentQ.options.map((optText, optIdx) => {
            const letter = String.fromCharCode(65 + optIdx); // A, B, C, D
            const isThisSelected = selectedAns === optIdx;
            const isThisCorrect = optIdx === currentQ.correctAnswer;

            let optionStyle = 'border-slate-200 hover:border-indigo-300 bg-slate-50/50 hover:bg-indigo-50/30 text-slate-800';

            if (hasAnswered) {
              if (isThisCorrect) {
                optionStyle = 'border-emerald-500 bg-emerald-50/80 text-emerald-950 font-bold ring-2 ring-emerald-200';
              } else if (isThisSelected && !isThisCorrect) {
                optionStyle = 'border-rose-400 bg-rose-50/80 text-rose-950 font-bold ring-2 ring-rose-200';
              } else {
                optionStyle = 'border-slate-200 bg-slate-50/30 text-slate-400 opacity-60';
              }
            }

            return (
              <button
                key={optIdx}
                onClick={() => handleSelectOption(optIdx)}
                disabled={hasAnswered}
                className={`w-full p-4 rounded-2xl border text-left transition-all flex items-start gap-3.5 ${optionStyle}`}
              >
                <div className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                  hasAnswered && isThisCorrect 
                    ? 'bg-emerald-600 text-white'
                    : hasAnswered && isThisSelected && !isThisCorrect
                    ? 'bg-rose-600 text-white'
                    : 'bg-white border border-slate-300 text-slate-700'
                }`}>
                  {hasAnswered && isThisCorrect ? (
                    <Check className="w-4 h-4" />
                  ) : hasAnswered && isThisSelected && !isThisCorrect ? (
                    <XCircle className="w-4 h-4" />
                  ) : (
                    letter
                  )}
                </div>

                <div className="text-sm font-medium leading-relaxed pt-0.5 flex-1">
                  {optText}
                </div>
              </button>
            );
          })}
        </div>

        {/* Revealed Explanation & Distractor Analysis Box */}
        {hasAnswered && (
          <div className={`p-6 rounded-3xl border transition-all space-y-4 animate-in fade-in duration-300 ${
            isCorrect ? 'bg-emerald-50/60 border-emerald-200' : 'bg-rose-50/60 border-rose-200'
          }`}>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isCorrect ? (
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-extrabold">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center text-rose-700 font-extrabold">
                    <XCircle className="w-5 h-5" />
                  </div>
                )}
                <h4 className={`font-black text-sm ${isCorrect ? 'text-emerald-900' : 'text-rose-900'}`}>
                  {isCorrect ? 'Correct Answer! Great job.' : 'Incorrect Answer.'}
                </h4>
              </div>

              <button
                onClick={() => setSimplifiedExplanations({ ...simplifiedExplanations, [qId]: !simplifiedExplanations[qId] })}
                className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                {simplifiedExplanations[qId] ? 'Detailed View' : 'Simplify Breakdown'}
              </button>
            </div>

            {/* Explanation Content */}
            <div className="space-y-3 text-xs sm:text-sm leading-relaxed text-slate-800">
              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-1">
                <span className="font-extrabold text-indigo-700 flex items-center gap-1 text-xs uppercase tracking-wider">
                  <Info className="w-3.5 h-3.5" /> Concept Explanation:
                </span>
                <p className="font-medium text-slate-700">
                  {currentQ.explanation}
                </p>
              </div>

              {/* Distractor Analysis if available */}
              {currentQ.distractorAnalysis && !simplifiedExplanations[qId] && (
                <div className="p-4 rounded-2xl bg-white/80 border border-slate-200/60 space-y-2 text-xs">
                  <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                    Why distractor options are wrong:
                  </span>
                  <div className="space-y-1.5 font-medium text-slate-600">
                    {Object.entries(currentQ.distractorAnalysis).map(([optKey, reasonStr]) => (
                      <p key={optKey}>
                        • <strong>Option {String.fromCharCode(65 + parseInt(optKey, 10))}:</strong> {reasonStr}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* Footer Navigation Bar */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button
            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
            disabled={currentIndex === 0}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-all disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>

          {/* Question Grid Dots */}
          <div className="hidden sm:flex items-center gap-1 max-w-xs overflow-x-auto p-1">
            {questions.map((q, idx) => {
              const qNumId = q.id || idx + 1;
              const isAns = userAnswers[qNumId] !== undefined;
              const isCurr = idx === currentIndex;
              return (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`w-7 h-7 rounded-lg text-[11px] font-bold transition-all ${
                    isCurr
                      ? 'bg-indigo-600 text-white shadow-xs scale-110'
                      : isAns
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setCurrentIndex(Math.min(questions.length - 1, currentIndex + 1))}
            disabled={currentIndex === questions.length - 1}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-all shadow-md shadow-indigo-500/20 disabled:opacity-40"
          >
            Next Question <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
}
