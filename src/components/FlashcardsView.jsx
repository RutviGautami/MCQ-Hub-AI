import React, { useState } from 'react';
import { 
  BrainCircuit, 
  RotateCw, 
  CheckCircle, 
  HelpCircle, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles,
  Award
} from 'lucide-react';
import { generateFlashcards } from '../services/aiGenerator';

export default function FlashcardsView({ document, questions = [] }) {
  const [cards, setCards] = useState(() => {
    if (document?.content) {
      return generateFlashcards(document.content, document.title);
    }
    return [
      { id: 1, topic: 'Database Normalization', front: 'What is 1NF (First Normal Form)?', back: '1NF requires all attribute values in a relation to be atomic (indivisible) with no repeating groups.', known: false },
      { id: 2, topic: 'Database Normalization', front: 'What is a Partial Dependency?', back: 'A partial dependency occurs when a non-prime attribute depends on only a proper subset of a composite primary key.', known: false },
      { id: 3, topic: 'Python Architecture', front: 'What is Method Resolution Order (MRO)?', back: 'MRO determines the sequence in which parent classes are searched when looking up a method, computed via C3 Linearization.', known: false }
    ];
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  if (!cards || cards.length === 0) return null;

  const currentCard = cards[currentIndex];
  const masteredCount = cards.filter(c => c.known).length;

  const handleMarkConfidence = (isMastered) => {
    const updated = cards.map((c, i) => i === currentIndex ? { ...c, known: isMastered } : c);
    setCards(updated);
    setIsFlipped(false);
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      
      {/* Top Deck Info Header */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 font-extrabold text-xs">
              AI Revision Flashcards
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {document?.title || 'Course Notes'}
            </span>
          </div>
          <h2 className="text-lg font-black text-slate-900 mt-1">
            Card {currentIndex + 1} of {cards.length}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
            Mastered: <span className="text-emerald-600 font-extrabold">{masteredCount}</span> / {cards.length}
          </div>
        </div>
      </div>

      {/* 3D Flip Card Container */}
      <div className="perspective-1000 min-h-[320px] cursor-pointer" onClick={() => setIsFlipped(!isFlipped)}>
        <div className={`relative w-full h-full min-h-[320px] transition-transform duration-500 transform-style-3d ${
          isFlipped ? 'rotate-y-180' : ''
        }`}>
          
          {/* FRONT SIDE */}
          <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-950 text-white rounded-3xl p-8 shadow-xl border border-indigo-500/20 flex flex-col justify-between backface-hidden">
            <div className="flex items-center justify-between text-xs">
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 font-bold">
                {currentCard.topic}
              </span>
              <span className="text-indigo-300 font-mono text-[11px] flex items-center gap-1">
                <RotateCw className="w-3 h-3" /> Click to reveal answer
              </span>
            </div>

            <div className="text-center space-y-3 py-8">
              <span className="text-xs uppercase font-extrabold text-indigo-400 tracking-wider">Concept Term / Question</span>
              <h3 className="text-xl sm:text-2xl font-black leading-snug">
                {currentCard.front}
              </h3>
            </div>

            <div className="text-center text-xs text-slate-400 font-medium">
              Tap card or spacebar to flip ⚡
            </div>
          </div>

          {/* BACK SIDE */}
          <div className="absolute inset-0 w-full h-full bg-white text-slate-900 rounded-3xl p-8 shadow-xl border-2 border-indigo-200 flex flex-col justify-between backface-hidden rotate-y-180">
            <div className="flex items-center justify-between text-xs">
              <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-bold">
                Answer / Definition
              </span>
              <span className="text-indigo-600 font-mono text-[11px] flex items-center gap-1">
                <RotateCw className="w-3 h-3" /> Click to flip back
              </span>
            </div>

            <div className="space-y-2 py-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase">Core Explanation</h4>
              <p className="text-base sm:text-lg font-bold text-slate-800 leading-relaxed">
                {currentCard.back}
              </p>
            </div>

            <div className="flex items-center justify-center gap-4 pt-4 border-t border-slate-100">
              <button
                onClick={(e) => { e.stopPropagation(); handleMarkConfidence(false); }}
                className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all border border-rose-200"
              >
                Need Practice ❌
              </button>

              <button
                onClick={(e) => { e.stopPropagation(); handleMarkConfidence(true); }}
                className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition-all border border-emerald-200"
              >
                Mastered Concept ✅
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Footer Nav Controls */}
      <div className="flex items-center justify-between bg-white rounded-3xl p-4 border border-slate-200 shadow-sm">
        <button
          onClick={() => { setIsFlipped(false); setCurrentIndex(Math.max(0, currentIndex - 1)); }}
          disabled={currentIndex === 0}
          className="flex items-center gap-1 px-4 py-2 rounded-xl border text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-40"
        >
          <ChevronLeft className="w-4 h-4" /> Previous Card
        </button>

        <span className="text-xs font-mono font-bold text-slate-500">
          {currentIndex + 1} / {cards.length}
        </span>

        <button
          onClick={() => { setIsFlipped(false); setCurrentIndex(Math.min(cards.length - 1, currentIndex + 1)); }}
          disabled={currentIndex === cards.length - 1}
          className="flex items-center gap-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md transition-all disabled:opacity-40"
        >
          Next Card <ChevronRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
