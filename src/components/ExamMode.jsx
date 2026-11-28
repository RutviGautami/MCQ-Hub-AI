import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Flag, 
  CheckCircle, 
  AlertCircle, 
  Trophy, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  Send,
  BarChart2,
  Check,
  X,
  FileCheck2,
  Award
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function ExamMode({ questions = [], docTitle, onSaveTestToHistory }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [examAnswers, setExamAnswers] = useState({}); // { qId: selectedOptionIndex }
  const [flaggedIds, setFlaggedIds] = useState(new Set());
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  
  // Countdown timer in seconds: default 90 seconds per question
  const [secondsRemaining, setSecondsRemaining] = useState(questions.length * 90);

  useEffect(() => {
    if (isSubmitted || secondsRemaining <= 0) return;
    const timer = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isSubmitted, secondsRemaining]);

  const handleSelectOption = (optionIndex) => {
    if (isSubmitted) return;
    const qId = questions[currentIndex].id || currentIndex + 1;
    setExamAnswers({ ...examAnswers, [qId]: optionIndex });
  };

  const toggleFlag = (id) => {
    const next = new Set(flaggedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setFlaggedIds(next);
  };

  const handleSubmitExam = () => {
    setIsSubmitted(true);
    setShowSubmitConfirm(false);

    // Calculate score
    let score = 0;
    questions.forEach((q, idx) => {
      const qId = q.id || idx + 1;
      if (examAnswers[qId] === q.correctAnswer) {
        score++;
      }
    });

    const percent = Math.round((score / questions.length) * 100);

    // Trigger celebratory confetti if score >= 70%
    if (percent >= 70) {
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {}
    }

    // Save test results to history
    if (onSaveTestToHistory) {
      onSaveTestToHistory({
        title: docTitle || 'University Mock Exam',
        date: new Date().toLocaleDateString(),
        score,
        total: questions.length,
        percentage: percent,
        questions,
        answers: examAnswers
      });
    }
  };

  const handleRestartExam = () => {
    setIsSubmitted(false);
    setExamAnswers({});
    setFlaggedIds(new Set());
    setCurrentIndex(0);
    setSecondsRemaining(questions.length * 90);
  };

  // Format seconds to mm:ss
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!questions || questions.length === 0) return null;

  const currentQ = questions[currentIndex];
  const currentQId = currentQ.id || currentIndex + 1;
  const answeredCount = Object.keys(examAnswers).length;
  const unansweredCount = questions.length - answeredCount;

  // Calculate final metrics if submitted
  let correctCount = 0;
  questions.forEach((q, idx) => {
    const qId = q.id || idx + 1;
    if (examAnswers[qId] === q.correctAnswer) correctCount++;
  });
  const scorePercent = Math.round((correctCount / questions.length) * 100);

  return (
    <div className="space-y-6">
      
      {/* Top Timed Exam Header Bar */}
      <div className="bg-slate-900 rounded-3xl p-5 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 font-extrabold text-xs">
              ⚡ Timed University Mock Test
            </span>
            <span className="text-xs text-slate-400 font-medium">
              {docTitle}
            </span>
          </div>
          <h2 className="text-lg font-black text-white mt-1">
            {isSubmitted ? 'Exam Results & Score Report' : `Question ${currentIndex + 1} of ${questions.length}`}
          </h2>
        </div>

        {!isSubmitted ? (
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl border font-mono font-bold text-sm ${
              secondsRemaining < 180 
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse' 
                : 'bg-white/10 text-white border-white/10'
            }`}>
              <Clock className="w-4 h-4 text-indigo-400" />
              <span>Time Left: {formatTime(secondsRemaining)}</span>
            </div>

            <button
              onClick={() => setShowSubmitConfirm(true)}
              className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs transition-all shadow-md shadow-indigo-600/30 flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Submit Exam
            </button>
          </div>
        ) : (
          <button
            onClick={handleRestartExam}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Retake Exam
          </button>
        )}
      </div>

      {/* SUBMITTED RESULTS DASHBOARD */}
      {isSubmitted ? (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Summary Score Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-8 shadow-sm text-center space-y-6">
            
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white mx-auto shadow-lg shadow-indigo-500/20">
              <Trophy className="w-10 h-10" />
            </div>

            <div>
              <h3 className="text-2xl font-black text-slate-900">
                {scorePercent >= 80 ? 'Outstanding Performance!' : scorePercent >= 60 ? 'Good Effort!' : 'Needs Revision'}
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-1">
                University Mock Exam Score Breakdown
              </p>
            </div>

            {/* Score Grid Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
              <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100">
                <div className="text-2xl font-black text-indigo-700">{scorePercent}%</div>
                <div className="text-xs font-bold text-indigo-950 mt-0.5">Total Percentage</div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                <div className="text-2xl font-black text-emerald-700">{correctCount} / {questions.length}</div>
                <div className="text-xs font-bold text-emerald-950 mt-0.5">Correct Answers</div>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-100">
                <div className="text-2xl font-black text-rose-700">{questions.length - correctCount}</div>
                <div className="text-xs font-bold text-rose-950 mt-0.5">Incorrect / Skipped</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200">
                <div className="text-2xl font-black text-slate-800">{questions.length}</div>
                <div className="text-xs font-bold text-slate-600 mt-0.5">Total Questions</div>
              </div>
            </div>

          </div>

          {/* Full Question Review List */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-4">
              <FileCheck2 className="w-5 h-5 text-indigo-600" /> Answer Key & Detailed Review
            </h3>

            <div className="space-y-6">
              {questions.map((q, idx) => {
                const qId = q.id || idx + 1;
                const userAns = examAnswers[qId];
                const isCorrect = userAns === q.correctAnswer;

                return (
                  <div 
                    key={idx} 
                    className={`p-6 rounded-3xl border ${
                      isCorrect ? 'bg-emerald-50/30 border-emerald-200' : 'bg-rose-50/30 border-rose-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2 text-xs font-bold">
                      <span className="text-slate-500">Question {idx + 1} of {questions.length}</span>
                      <span className={`px-2.5 py-0.5 rounded-full font-bold ${
                        isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {isCorrect ? 'Correct (+1)' : 'Incorrect (0)'}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900 text-base mb-4">
                      {q.question}
                    </h4>

                    <div className="space-y-2 mb-4">
                      {q.options.map((optText, optIdx) => {
                        const isThisCorrect = optIdx === q.correctAnswer;
                        const isThisUserAns = userAns === optIdx;

                        let style = 'bg-white border-slate-200 text-slate-700';
                        if (isThisCorrect) style = 'bg-emerald-100 border-emerald-400 text-emerald-950 font-bold';
                        else if (isThisUserAns && !isThisCorrect) style = 'bg-rose-100 border-rose-400 text-rose-950 font-bold';

                        return (
                          <div 
                            key={optIdx} 
                            className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${style}`}
                          >
                            <span className="font-bold">{String.fromCharCode(65 + optIdx)}.</span>
                            <span>{optText}</span>
                            {isThisCorrect && <span className="ml-auto text-[10px] font-extrabold bg-emerald-600 text-white px-2 py-0.5 rounded-md">Correct</span>}
                            {isThisUserAns && !isThisCorrect && <span className="ml-auto text-[10px] font-extrabold bg-rose-600 text-white px-2 py-0.5 rounded-md">Your Answer</span>}
                          </div>
                        );
                      })}
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 text-xs text-slate-700 leading-relaxed font-medium">
                      <strong>Explanation:</strong> {q.explanation}
                    </div>

                  </div>
                );
              })}
            </div>

          </div>

        </div>
      ) : (

        /* LIVE EXAM QUESTION INTERFACE */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Main Question Box */}
          <div className="lg:col-span-3 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <span className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs">
                {currentQ.topic || 'General Topic'}
              </span>

              <button
                onClick={() => toggleFlag(currentQId)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                  flaggedIds.has(currentQId) 
                    ? 'bg-amber-50 text-amber-700 border-amber-300' 
                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {flaggedIds.has(currentQId) ? 'Flagged for Review' : 'Flag Question'}
              </button>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed whitespace-pre-wrap">
              {currentQ.question}
            </h3>

            {/* Options */}
            <div className="space-y-3">
              {currentQ.options.map((optText, optIdx) => {
                const isSelected = examAnswers[currentQId] === optIdx;
                return (
                  <button
                    key={optIdx}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-start gap-3.5 ${
                      isSelected 
                        ? 'bg-indigo-50/80 border-indigo-500 text-indigo-950 font-bold ring-2 ring-indigo-200' 
                        : 'bg-slate-50/50 hover:bg-slate-100/70 border-slate-200 text-slate-800'
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                      isSelected ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-300 text-slate-700'
                    }`}>
                      {String.fromCharCode(65 + optIdx)}
                    </div>
                    <div className="text-sm font-medium leading-relaxed pt-0.5 flex-1">
                      {optText}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer Navigation */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                disabled={currentIndex === 0}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-all disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              <button
                onClick={() => setCurrentIndex(Math.min(questions.length - 1, currentIndex + 1))}
                disabled={currentIndex === questions.length - 1}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-all shadow-md shadow-indigo-500/20 disabled:opacity-40"
              >
                Next Question <ChevronRight className="w-4 h-4" />
              </button>
            </div>

          </div>

          {/* Question Matrix Drawer Sidebar */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-6 h-fit">
            <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
              Question Navigator
            </h4>

            {/* Matrix Legend */}
            <div className="grid grid-cols-2 gap-2 text-[11px] font-medium text-slate-600">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-indigo-600 inline-block" /> Answered ({answeredCount})
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-slate-100 border border-slate-300 inline-block" /> Unanswered ({unansweredCount})
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-amber-400 inline-block" /> Flagged ({flaggedIds.size})
              </div>
            </div>

            {/* Question Buttons Matrix */}
            <div className="grid grid-cols-5 gap-2 max-h-64 overflow-y-auto pr-1">
              {questions.map((q, idx) => {
                const qId = q.id || idx + 1;
                const isAns = examAnswers[qId] !== undefined;
                const isFlag = flaggedIds.has(qId);
                const isCurr = idx === currentIndex;

                return (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 rounded-xl font-bold text-xs transition-all relative ${
                      isCurr 
                        ? 'ring-2 ring-indigo-500 scale-105 shadow-xs' 
                        : ''
                    } ${
                      isAns 
                        ? 'bg-indigo-600 text-white' 
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}
                    {isFlag && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border-2 border-white" />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setShowSubmitConfirm(true)}
              className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" /> Submit Exam
            </button>
          </div>

        </div>
      )}

      {/* Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-slate-900 text-base">Submit Exam?</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              You have answered <strong>{answeredCount}</strong> of <strong>{questions.length}</strong> questions ({unansweredCount} unanswered).
              Are you sure you want to finish your test now?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowSubmitConfirm(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold"
              >
                Continue Test
              </button>
              <button
                onClick={handleSubmitExam}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-md"
              >
                Yes, Submit
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
