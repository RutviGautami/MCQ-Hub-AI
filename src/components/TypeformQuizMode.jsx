import React, { useState, useEffect } from 'react';
import { 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  RotateCcw, 
  Trophy, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  Info, 
  ArrowRight, 
  KeyRound,
  Download,
  Bookmark
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function TypeformQuizMode({ questions = [], docTitle, onOpenExportModal }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({}); // { qId: selectedOptionIndex }
  const [isCompleted, setIsCompleted] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  // Keyboard shortcut listener (Typeform style: Press A, B, C, D to pick, Enter to advance)
  useEffect(() => {
    if (isCompleted || !questions[currentIndex]) return;

    const handleKeyDown = (e) => {
      const key = e.key.toUpperCase();
      const currentQ = questions[currentIndex];
      const qId = currentQ.id || currentIndex + 1;

      // Hotkey option selection: A -> 0, B -> 1, C -> 2, D -> 3
      if (['A', 'B', 'C', 'D'].includes(key)) {
        const optionIdx = key.charCodeAt(0) - 65; // A=0, B=1, C=2, D=3
        if (optionIdx < currentQ.options.length) {
          setUserAnswers(prev => ({ ...prev, [qId]: optionIdx }));
          setShowExplanation(true);
        }
      } else if (['1', '2', '3', '4'].includes(key)) {
        const optionIdx = parseInt(key, 10) - 1;
        if (optionIdx < currentQ.options.length) {
          setUserAnswers(prev => ({ ...prev, [qId]: optionIdx }));
          setShowExplanation(true);
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, isCompleted, questions, userAnswers]);

  if (!questions || questions.length === 0) return null;

  const currentQ = questions[currentIndex];
  const currentQId = currentQ.id || currentIndex + 1;
  const selectedAns = userAnswers[currentQId];
  const hasAnswered = selectedAns !== undefined;
  const isCorrect = hasAnswered && selectedAns === currentQ.correctAnswer;

  const progressPercent = Math.round(((currentIndex + 1) / questions.length) * 100);

  const handleSelectOption = (optIdx) => {
    setUserAnswers({ ...userAnswers, [currentQId]: optIdx });
    setShowExplanation(true);
  };

  const handleNext = () => {
    setShowExplanation(false);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsCompleted(true);
      
      // Calculate final score
      let score = 0;
      questions.forEach((q, idx) => {
        const qId = q.id || idx + 1;
        if (userAnswers[qId] === q.correctAnswer) score++;
      });
      const percent = Math.round((score / questions.length) * 100);

      if (percent >= 70) {
        try {
          confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
        } catch (e) {}
      }
    }
  };

  const handleRestart = () => {
    setUserAnswers({});
    setCurrentIndex(0);
    setIsCompleted(false);
    setShowExplanation(false);
  };

  // Score calculation for completed screen
  let totalScore = 0;
  questions.forEach((q, idx) => {
    const qId = q.id || idx + 1;
    if (userAnswers[qId] === q.correctAnswer) totalScore++;
  });
  const scorePercent = Math.round((totalScore / questions.length) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      
      {/* Typeform Sleek Top Bar & Progress Line */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white font-extrabold text-[11px]">
              Typeform Quiz Mode
            </span>
            <span className="text-slate-500 font-medium line-clamp-1">
              {docTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono font-bold text-slate-600">
            <span>{currentIndex + 1} of {questions.length}</span>
            <span className="text-indigo-600">({progressPercent}%)</span>
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
          <div 
            className="bg-gradient-to-r from-indigo-600 to-purple-600 h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* COMPLETED TYPEFORM QUIZ SCORE SCREEN */}
      {isCompleted ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-12 text-center shadow-xl space-y-8 animate-in fade-in zoom-in-95 duration-300">
          
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white mx-auto shadow-lg shadow-indigo-500/25">
            <Trophy className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-extrabold text-xs">
              Quiz Completed!
            </span>
            <h2 className="text-3xl font-black text-slate-900">
              {scorePercent >= 80 ? 'Exceptional Result!' : scorePercent >= 60 ? 'Great Performance!' : 'Keep Practicing!'}
            </h2>
            <p className="text-sm text-slate-500 font-medium">
              You scored <strong className="text-slate-900">{totalScore} out of {questions.length}</strong> ({scorePercent}%)
            </p>
          </div>

          {/* Key Stats Pill */}
          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto text-center">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-2xl font-black text-indigo-600">{scorePercent}%</div>
              <div className="text-[11px] font-bold text-slate-500">Accuracy</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-2xl font-black text-emerald-600">{totalScore}</div>
              <div className="text-[11px] font-bold text-slate-500">Correct</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-2xl font-black text-rose-500">{questions.length - totalScore}</div>
              <div className="text-[11px] font-bold text-slate-500">Incorrect</div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 pt-4 border-t border-slate-100">
            <button
              onClick={handleRestart}
              className="px-6 py-3 rounded-2xl border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs transition-all flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> Retake Typeform Quiz
            </button>

            {onOpenExportModal && (
              <button
                onClick={onOpenExportModal}
                className="px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all shadow-md flex items-center gap-2"
              >
                <Download className="w-4 h-4" /> Export Quiz PDF
              </button>
            )}
          </div>

        </div>
      ) : (

        /* TYPEFORM-STYLE SINGLE QUESTION CARD */
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-lg space-y-8 transition-all animate-in fade-in duration-200">
          
          {/* Question Header & Key Hint */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-bold">
                📌 {currentQ.topic || 'General Topic'}
              </span>

              <div className="hidden sm:flex items-center gap-1.5 text-slate-400 font-mono text-[11px]">
                <KeyRound className="w-3.5 h-3.5" /> Press <kbd className="px-1.5 py-0.5 bg-slate-100 border rounded font-bold text-slate-700">A</kbd> <kbd className="px-1.5 py-0.5 bg-slate-100 border rounded font-bold text-slate-700">B</kbd> <kbd className="px-1.5 py-0.5 bg-slate-100 border rounded font-bold text-slate-700">C</kbd> <kbd className="px-1.5 py-0.5 bg-slate-100 border rounded font-bold text-slate-700">D</kbd> on keyboard
              </div>
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
              {currentQ.question}
            </h3>
          </div>

          {/* Typeform Large Interactive Option Buttons */}
          <div className="space-y-3">
            {currentQ.options.map((optText, optIdx) => {
              const letter = String.fromCharCode(65 + optIdx);
              const isThisSelected = selectedAns === optIdx;
              const isThisCorrect = optIdx === currentQ.correctAnswer;

              let style = 'bg-slate-50/70 hover:bg-indigo-50/40 border-slate-200 hover:border-indigo-400 text-slate-800 hover:scale-[1.01]';

              if (hasAnswered) {
                if (isThisCorrect) {
                  style = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold ring-2 ring-emerald-200 scale-[1.01]';
                } else if (isThisSelected && !isThisCorrect) {
                  style = 'bg-rose-50 border-rose-400 text-rose-950 font-bold ring-2 ring-rose-200';
                } else {
                  style = 'bg-slate-50/30 border-slate-200 text-slate-400 opacity-50';
                }
              }

              return (
                <button
                  key={optIdx}
                  onClick={() => handleSelectOption(optIdx)}
                  className={`w-full p-5 rounded-2xl border text-left transition-all flex items-center justify-between gap-4 group ${style}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs shrink-0 transition-transform ${
                      hasAnswered && isThisCorrect
                        ? 'bg-emerald-600 text-white'
                        : hasAnswered && isThisSelected && !isThisCorrect
                        ? 'bg-rose-600 text-white'
                        : 'bg-white border border-slate-300 text-slate-800 group-hover:border-indigo-500 group-hover:bg-indigo-600 group-hover:text-white'
                    }`}>
                      {letter}
                    </div>

                    <span className="text-base font-semibold leading-relaxed">
                      {optText}
                    </span>
                  </div>

                  {hasAnswered && isThisCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  {hasAnswered && isThisSelected && !isThisCorrect && (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation Box when option is selected */}
          {hasAnswered && (
            <div className="p-5 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-2 animate-in fade-in duration-200">
              <div className="flex items-center gap-2 font-extrabold text-indigo-900 text-xs uppercase tracking-wider">
                <Info className="w-4 h-4 text-indigo-600" /> Answer Explanation:
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
                {currentQ.explanation}
              </p>
            </div>
          )}

          {/* Footer Action Bar */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0}
              className="flex items-center gap-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-xs transition-all disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>

            <button
              onClick={handleNext}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-extrabold text-xs transition-all shadow-md shadow-indigo-500/20 flex items-center gap-2 hover:scale-[1.02]"
            >
              <span>{currentIndex === questions.length - 1 ? 'Finish Quiz' : 'OK / Next Question'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
