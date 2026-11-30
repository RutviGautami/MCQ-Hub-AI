import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  Paperclip, 
  Bot, 
  User, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  Copy, 
  Check, 
  SlidersHorizontal,
  FileText,
  Zap,
  Info,
  Clock
} from 'lucide-react';

import { answerStudyQuestion } from '../services/aiGenerator';

export default function GeminiChatView({ 
  document, 
  questions = [],
  extractedTopics = [],
  onGenerate, 
  isGenerating, 
  onUploadClick,
  onOpenFlashcards,
  docTitle,
  apiKey,
  openAiApiKey,
  aiProvider,
  deepModel
}) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'gemini',
      text: "Hello! I am **MCQ Hub AI Tutor**. Upload a PDF or PPTX, then ask me any question about your notes (e.g., *\"Summarize key concepts\"*, *\"What is a cursor?\"*) or ask me to *\"Generate 10 MCQs\"*!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { qId: optionIndex }
  const [isAnswering, setIsAnswering] = useState(false);
  const lastSyncedQuestionsRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, questions, isGenerating, isAnswering]);

  // Sync generated questions into chat stream only when questions array actually changes
  useEffect(() => {
    if (questions && questions.length > 0 && lastSyncedQuestionsRef.current !== questions) {
      lastSyncedQuestionsRef.current = questions;
      const geminiMsgId = Date.now();
      setMessages(prev => [
        ...prev,
        {
          id: geminiMsgId,
          sender: 'gemini',
          text: `I've analyzed **${docTitle || 'your document'}** and generated **${questions.length} Exam-Standard MCQs** below. Click any option to test your knowledge!`,
          questionsPayload: questions,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, [questions, docTitle]);

  const handleSendPrompt = async (promptText = inputText) => {
    const trimmed = (promptText || '').trim();
    if (!trimmed || isGenerating || isAnswering) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');

    const lower = trimmed.toLowerCase();

    // 1. Flashcards shortcut
    if (/\bflashcard/i.test(lower)) {
      if (!document?.content) {
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          sender: 'gemini',
          text: 'Please upload a PDF or PPTX document first so I can build flashcards from your material.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        return;
      }
      if (onOpenFlashcards) onOpenFlashcards();
      return;
    }

    // 2. Explicit MCQ / Quiz generation request
    if (/\b(generate|create|make|give me)\b.*\b(mcq|mcqs|quiz|questions|test)\b/i.test(lower) || /\b(hard|medium|easy)\s+(exam\s+)?mcqs?\b/i.test(lower)) {
      const countMatch = trimmed.match(/\b(\d{1,2})\b/);
      const count = countMatch ? Math.min(30, Math.max(3, parseInt(countMatch[1], 10))) : 10;
      const difficulty = /\bhard\b/i.test(lower) ? 'Hard' : /\beasy\b/i.test(lower) ? 'Easy' : 'Medium';

      onGenerate({
        questionCount: count,
        difficulty,
        customPrompt: trimmed,
        selectedTopics: []
      });
      return;
    }

    // 3. Normal Q&A / Explanation / Summary request
    setIsAnswering(true);
    try {
      const result = await answerStudyQuestion({
        question: trimmed,
        documentText: document?.content || '',
        docTitle: docTitle || '',
        apiKey,
        openAiApiKey,
        aiProvider,
        deepModel
      });

      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'gemini',
        text: result.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'gemini',
        text: `Sorry, I ran into an error answering that: ${err.message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsAnswering(false);
    }
  };

  const handleOptionSelect = (qId, optionIdx) => {
    setSelectedAnswers(prev => ({ ...prev, [qId]: optionIdx }));
  };

  const handleCopyCode = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-140px)] min-h-[600px] bg-slate-950 text-white rounded-3xl border border-slate-800 shadow-2xl overflow-hidden font-sans">
      
      {/* Gemini Signature Header */}
      <div className="px-6 py-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-300 to-indigo-300">
                Gemini MCQ AI
              </span>
              <span className="px-2 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-[10px] font-bold">
                Gemini 1.5 Flash
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Upload PPT/PDF & Generate Interactive AI Quizzes
            </p>
          </div>
        </div>

        <button
          onClick={onUploadClick}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold transition-all border border-white/10"
        >
          <Paperclip className="w-3.5 h-3.5 text-indigo-300" /> Upload PPT / PDF
        </button>
      </div>

      {/* Main Chat Stream */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-4 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'gemini' && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white shrink-0 mt-1 shadow-md">
                <Sparkles className="w-4 h-4 text-amber-300" />
              </div>
            )}

            <div className={`max-w-2xl space-y-4 ${
              msg.sender === 'user'
                ? 'bg-indigo-600 text-white rounded-3xl rounded-tr-xs px-5 py-3.5 shadow-md'
                : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-3xl rounded-tl-xs p-6 shadow-md'
            }`}>
              
              {/* Message Text */}
              <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
                {msg.text}
              </p>

              {/* Questions Payload rendered inside Gemini Chat Response */}
              {msg.questionsPayload && (
                <div className="space-y-6 pt-2">
                  {msg.questionsPayload.map((q, qIdx) => {
                    const qId = q.id || qIdx + 1;
                    const selectedOpt = selectedAnswers[qId];
                    const hasSelected = selectedOpt !== undefined;
                    const isCorrect = hasSelected && selectedOpt === q.correctAnswer;

                    return (
                      <div 
                        key={qIdx} 
                        className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4 shadow-sm"
                      >
                        <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2">
                          <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-bold">
                            Question {qIdx + 1} of {msg.questionsPayload.length}
                          </span>
                          <span className="text-slate-400 font-medium">
                            📌 {q.topic || 'Topic'}
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-white leading-relaxed">
                          {q.question}
                        </h4>

                        {/* Interactive Option Buttons */}
                        <div className="space-y-2">
                          {q.options.map((optText, optIdx) => {
                            const letter = String.fromCharCode(65 + optIdx);
                            const isThisSelected = selectedOpt === optIdx;
                            const isThisCorrect = optIdx === q.correctAnswer;

                            let optStyle = 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-200';

                            if (hasSelected) {
                              if (isThisCorrect) {
                                optStyle = 'bg-emerald-950/80 border-emerald-500 text-emerald-200 font-bold ring-1 ring-emerald-500';
                              } else if (isThisSelected && !isThisCorrect) {
                                optStyle = 'bg-rose-950/80 border-rose-500 text-rose-200 font-bold ring-1 ring-rose-500';
                              } else {
                                optStyle = 'bg-slate-900/40 border-slate-800/50 text-slate-500 opacity-40';
                              }
                            }

                            return (
                              <button
                                key={optIdx}
                                onClick={() => handleOptionSelect(qId, optIdx)}
                                className={`w-full p-3 rounded-xl border text-left transition-all text-xs flex items-center justify-between gap-3 ${optStyle}`}
                              >
                                <div className="flex items-center gap-3">
                                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[11px] shrink-0 ${
                                    hasSelected && isThisCorrect 
                                      ? 'bg-emerald-600 text-white' 
                                      : hasSelected && isThisSelected && !isThisCorrect
                                      ? 'bg-rose-600 text-white'
                                      : 'bg-slate-800 text-slate-300'
                                  }`}>
                                    {letter}
                                  </span>
                                  <span>{optText}</span>
                                </div>

                                {hasSelected && isThisCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                                {hasSelected && isThisSelected && !isThisCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>

                        {/* Gemini Detailed Explanation Box */}
                        {hasSelected && (
                          <div className={`p-4 rounded-xl text-xs space-y-2 border animate-in fade-in duration-200 ${
                            isCorrect ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200' : 'bg-rose-950/30 border-rose-500/40 text-rose-200'
                          }`}>
                            <div className="font-extrabold flex items-center gap-1.5 text-white">
                              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Gemini Explanation:
                            </div>
                            <p className="leading-relaxed text-slate-300">
                              {q.explanation}
                            </p>
                          </div>
                        )}

                      </div>
                    );
                  })}
                </div>
              )}

              <div className="text-[10px] text-slate-400 text-right">
                {msg.timestamp}
              </div>

            </div>

            {msg.sender === 'user' && (
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 shrink-0 mt-1">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {/* Loading Spinner */}
        {(isGenerating || isAnswering) && (
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-indigo-300 animate-pulse max-w-md">
            <div className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin shrink-0" />
            <span>{isGenerating ? 'Analyzing slides & generating MCQs...' : 'Searching your study material & preparing answer...'}</span>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Floating Prompt Suggestions */}
      <div className="px-6 py-2 bg-slate-900/60 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto text-xs">
        <span className="text-slate-400 font-bold text-[11px] shrink-0">Prompts:</span>
        {[
          "⚡ Summarize key concepts",
          extractedTopics[0] ? `⚡ Explain ${extractedTopics[0]}` : "⚡ List main topics",
          "⚡ Generate 10 Medium MCQs",
          "⚡ Open Flashcards"
        ].map((suggestion, idx) => (
          <button
            key={idx}
            onClick={() => handleSendPrompt(suggestion.replace(/^⚡\s*/, ''))}
            className="px-3 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium transition-all shrink-0 border border-slate-700"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {/* Floating Bottom Input Bar */}
      <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center gap-3">
        <button
          onClick={onUploadClick}
          className="p-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          title="Upload PPT / PDF"
        >
          <Paperclip className="w-4 h-4" />
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendPrompt()}
          placeholder="Ask any question about your notes or say 'Generate 10 MCQs'..."
          className="flex-1 bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-2xl px-4 py-3 text-xs text-white placeholder:text-slate-500 focus:outline-none"
        />

        <button
          onClick={() => handleSendPrompt()}
          disabled={!inputText.trim() || isGenerating || isAnswering}
          className="p-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold transition-all shadow-md shadow-indigo-600/30 disabled:opacity-40"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
