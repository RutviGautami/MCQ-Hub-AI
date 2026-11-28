import React, { useState } from 'react';
import { X, Key, ShieldCheck, Zap, ExternalLink, CheckCircle2, Bot, Cpu, Sparkles } from 'lucide-react';

export default function ApiKeyModal({ 
  isOpen, 
  onClose, 
  apiKey, 
  openAiApiKey, 
  aiProvider, 
  deepModel,
  onSaveApiKeys 
}) {
  const [geminiKey, setGeminiKey] = useState(apiKey || '');
  const [openAiKey, setOpenAiKey] = useState(openAiApiKey || '');
  const [selectedProvider, setSelectedProvider] = useState(aiProvider || 'gemini');
  const [selectedModel, setSelectedModel] = useState(deepModel || 'gemini-1.5-flash');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveApiKeys({
      apiKey: geminiKey.trim(),
      openAiApiKey: openAiKey.trim(),
      aiProvider: selectedProvider,
      deepModel: selectedModel
    });
    onClose();
  };

  const handleTestKey = async () => {
    setTesting(true);
    setTestResult(null);

    try {
      if (selectedProvider === 'gemini') {
        if (!geminiKey.trim()) return;
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey.trim()}`;
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Hello' }] }] })
        });
        if (response.ok) {
          setTestResult({ success: true, message: 'Google Gemini Deep Learning API Key verified!' });
        } else {
          setTestResult({ success: false, message: 'Gemini Key invalid or quota exceeded.' });
        }
      } else if (selectedProvider === 'openai') {
        if (!openAiKey.trim()) return;
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${openAiKey.trim()}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: 'Hi' }],
            max_tokens: 5
          })
        });
        if (response.ok) {
          setTestResult({ success: true, message: 'OpenAI GPT-4o API Key verified!' });
        } else {
          setTestResult({ success: false, message: 'OpenAI Key invalid or missing credit.' });
        }
      }
    } catch (e) {
      setTestResult({ success: false, message: 'Network error verifying key.' });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-200">
        
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">AI/ML Deep Learning API Settings</h3>
              <p className="text-xs text-slate-500 font-medium">Select Deep Transformer Models & API Keys</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-4 space-y-4">
          
          {/* Provider Selector Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-2xl">
            <button
              onClick={() => { setSelectedProvider('gemini'); setSelectedModel('gemini-1.5-flash'); }}
              className={`py-2 rounded-xl text-xs font-bold transition-all ${
                selectedProvider === 'gemini' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Gemini AI
            </button>

            <button
              onClick={() => { setSelectedProvider('openai'); setSelectedModel('gpt-4o-mini'); }}
              className={`py-2 rounded-xl text-xs font-bold transition-all ${
                selectedProvider === 'openai' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              OpenAI GPT-4o
            </button>

            <button
              onClick={() => { setSelectedProvider('local'); setSelectedModel('deepseek'); }}
              className={`py-2 rounded-xl text-xs font-bold transition-all ${
                selectedProvider === 'local' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Serverless AI
            </button>
          </div>

          {/* Model Selector Dropdown */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Deep Learning Architecture / Model:
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-white focus:border-indigo-500"
            >
              {selectedProvider === 'gemini' && (
                <>
                  <option value="gemini-1.5-flash">Google Gemini 1.5 Flash (Fast Multimodal Transformer)</option>
                  <option value="gemini-1.5-pro">Google Gemini 1.5 Pro (Deep NLU Reasoning)</option>
                  <option value="gemini-2.0-flash-exp">Google Gemini 2.0 Flash (Next-Gen AI)</option>
                </>
              )}
              {selectedProvider === 'openai' && (
                <>
                  <option value="gpt-4o-mini">OpenAI GPT-4o Mini (High-Speed Multimodal)</option>
                  <option value="gpt-4o">OpenAI GPT-4o Flagship (Advanced Deep Learning)</option>
                </>
              )}
              {selectedProvider === 'local' && (
                <>
                  <option value="deepseek">DeepSeek R1 / Llama 3.3 (Serverless Deep Learning)</option>
                  <option value="mistral">Mistral 7B Instruct (Serverless NLU)</option>
                </>
              )}
            </select>
          </div>

          {selectedProvider === 'gemini' && (
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Google Gemini API Key (Free)
              </label>
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-sm font-mono transition-all"
              />
              <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
                <a 
                  href="https://aistudio.google.com/app/apikey" 
                  target="_blank" 
                  rel="noreferrer"
                  className="text-indigo-600 font-bold hover:underline flex items-center gap-1"
                >
                  Get Free Gemini Key <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          {selectedProvider === 'openai' && (
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                OpenAI ChatGPT API Key (sk-...)
              </label>
              <input
                type="password"
                value={openAiKey}
                onChange={(e) => setOpenAiKey(e.target.value)}
                placeholder="sk-proj-..."
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-sm font-mono transition-all"
              />
              <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
                <a 
                  href="https://platform.openai.com/api-keys" 
                  target="_blank" 
                  rel="noreferrer"
                  className="text-indigo-600 font-bold hover:underline flex items-center gap-1"
                >
                  Get OpenAI Key <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          {testResult && (
            <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              testResult.success 
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}>
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {testResult.message}
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> API Keys stored securely in local browser
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
          {selectedProvider !== 'local' && (
            <button
              onClick={handleTestKey}
              disabled={testing}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all disabled:opacity-50"
            >
              {testing ? 'Testing...' : 'Test API Key'}
            </button>
          )}

          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md shadow-indigo-500/20"
          >
            Save Model Preference
          </button>
        </div>

      </div>
    </div>
  );
}
