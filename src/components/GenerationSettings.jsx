import React, { useState } from 'react';
import { 
  SlidersHorizontal, 
  Sparkles, 
  Target, 
  BrainCircuit, 
  Layers, 
  Wand2, 
  Check, 
  HelpCircle,
  Zap,
  Bot
} from 'lucide-react';

export default function GenerationSettings({ 
  extractedTopics = [], 
  onGenerate, 
  isGenerating, 
  apiKey,
  aiProvider,
  onOpenApiKeyModal
}) {
  const [questionCount, setQuestionCount] = useState(10);
  const [difficulty, setDifficulty] = useState('Medium'); // 'Easy' | 'Medium' | 'Hard' | 'University Exam'
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [customPrompt, setCustomPrompt] = useState('');

  const toggleTopic = (topic) => {
    if (selectedTopics.includes(topic)) {
      setSelectedTopics(selectedTopics.filter(t => t !== topic));
    } else {
      setSelectedTopics([...selectedTopics, topic]);
    }
  };

  const handleSelectAllTopics = () => {
    if (selectedTopics.length === extractedTopics.length) {
      setSelectedTopics([]);
    } else {
      setSelectedTopics([...extractedTopics]);
    }
  };

  const handleGenerateClick = () => {
    onGenerate({
      questionCount,
      difficulty,
      selectedTopics,
      customPrompt
    });
  };

  const providerNames = {
    gemini: 'Google Gemini AI',
    openai: 'OpenAI ChatGPT (GPT-4o)',
    local: 'Copilot / Serverless AI'
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-lg">AI Quiz Generation Settings</h3>
            <p className="text-xs text-slate-500 font-medium">Send PPT to AI & generate customized quiz questions</p>
          </div>
        </div>

        <button
          onClick={onOpenApiKeyModal}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-bold transition-all"
        >
          <Bot className="w-4 h-4 text-indigo-600" />
          <span>AI Model: {providerNames[aiProvider] || 'Google Gemini AI'}</span>
        </button>
      </div>


      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Question Count Selector */}
        <div className="space-y-3">
          <label className="block text-xs font-bold text-slate-800 flex items-center justify-between">
            <span>Number of Questions</span>
            <span className="text-indigo-600 font-extrabold text-sm">{questionCount} Questions</span>
          </label>
          
          <div className="grid grid-cols-6 gap-2">
            {[5, 10, 15, 20, 25, 30].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setQuestionCount(num)}
                className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                  questionCount === num
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* Target Difficulty */}
        <div className="space-y-3">
          <label className="block text-xs font-bold text-slate-800">
            Target Difficulty Level
          </label>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'Easy', label: 'Easy', desc: 'Definitions' },
              { id: 'Medium', label: 'Medium', desc: 'Application' },
              { id: 'Hard', label: 'Hard', desc: 'Tricky' },
              { id: 'University Exam', label: 'Exam Mix', desc: 'Standard' }
            ].map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setDifficulty(lvl.id)}
                className={`p-2.5 rounded-xl text-left transition-all border ${
                  difficulty === lvl.id
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-900 shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-indigo-200'
                }`}
              >
                <div className="font-bold text-xs">{lvl.label}</div>
                <div className="text-[10px] text-slate-500 font-medium">{lvl.desc}</div>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Focus Topics Filter */}
      {extractedTopics.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-indigo-500" /> Focus Topics (Select specific units/topics)
            </label>
            <button
              type="button"
              onClick={handleSelectAllTopics}
              className="text-xs font-bold text-indigo-600 hover:underline"
            >
              {selectedTopics.length === extractedTopics.length ? 'Deselect All' : 'Select All Topics'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {extractedTopics.map((topic, idx) => {
              const isSelected = selectedTopics.includes(topic);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleTopic(topic)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                  {topic}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Custom AI Prompt / Focus Instructions */}
      <div className="pt-4 border-t border-slate-100 space-y-2">
        <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <Wand2 className="w-4 h-4 text-purple-500" /> Custom AI Focus / Exam Instructions (Optional)
        </label>
        <input
          type="text"
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          placeholder="e.g. Focus 40% on BCNF vs 3NF decomposition proofs, or include code tracing questions"
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {/* Generate CTA Button */}
      <div className="pt-4 border-t border-slate-100">
        <button
          onClick={handleGenerateClick}
          disabled={isGenerating}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 hover:from-indigo-700 hover:to-purple-800 text-white font-extrabold text-base transition-all shadow-lg shadow-indigo-500/25 disabled:opacity-60 flex items-center justify-center gap-2 hover:scale-[1.01]"
        >
          {isGenerating ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Generating {questionCount} University MCQs...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-amber-300" />
              <span>Generate {questionCount} Exam Standard MCQs</span>
            </>
          )}
        </button>
      </div>

    </div>
  );
}
