import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import GeminiChatView from './components/GeminiChatView';
import FileUpload from './components/FileUpload';
import DocumentPreview from './components/DocumentPreview';

import GenerationSettings from './components/GenerationSettings';
import PracticeMode from './components/PracticeMode';
import TypeformQuizMode from './components/TypeformQuizMode';
import ExamMode from './components/ExamMode';

import FlashcardsView from './components/FlashcardsView';
import ExportModal from './components/ExportModal';
import ApiKeyModal from './components/ApiKeyModal';
import SavedHistory from './components/SavedHistory';

import { parseUploadedDocument, extractTopicsFromText } from './services/fileParser';
import { generateMCQs } from './services/aiGenerator';
import { SAMPLE_DOCUMENTS } from './data/sampleDocuments';
import { Sparkles, Info, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function App() {
  // Navigation & View State
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'practice' | 'exam' | 'flashcards' | 'history'

  // Document State
  const [document, setDocument] = useState(null);
  const [extractedTopics, setExtractedTopics] = useState([]);
  const [isParsing, setIsParsing] = useState(false);
  const [parsingProgress, setParsingProgress] = useState(0);
  const [parsingMessage, setParsingMessage] = useState('');

  // MCQ Generation State
  const [questions, setQuestions] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationEngineNotice, setGenerationEngineNotice] = useState('');

  // API Keys & Provider Settings
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('mcqhub_gemini_api_key') || '');
  const [openAiApiKey, setOpenAiApiKey] = useState(() => localStorage.getItem('mcqhub_openai_api_key') || '');
  const [aiProvider, setAiProvider] = useState(() => localStorage.getItem('mcqhub_ai_provider') || 'gemini');
  const [deepModel, setDeepModel] = useState(() => localStorage.getItem('mcqhub_deep_model') || 'gemini-1.5-flash');
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Saved Tests History
  const [savedTests, setSavedTests] = useState(() => {
    try {
      const saved = localStorage.getItem('mcqhub_saved_tests');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Toast Notification State
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSaveApiKeys = ({ apiKey: gKey, openAiApiKey: oKey, aiProvider: provider, deepModel: model }) => {
    setApiKey(gKey);
    setOpenAiApiKey(oKey);
    setAiProvider(provider);
    setDeepModel(model);
    localStorage.setItem('mcqhub_gemini_api_key', gKey);
    localStorage.setItem('mcqhub_openai_api_key', oKey);
    localStorage.setItem('mcqhub_ai_provider', provider);
    localStorage.setItem('mcqhub_deep_model', model);

    showToast(`AI Model set to: ${model || provider}`, 'success');
  };



  // Document Loader Handler
  const handleDocumentLoaded = async (fileOrDoc, type = 'file') => {
    try {
      if (type === 'parsed') {
        setDocument(fileOrDoc);
        const topics = extractTopicsFromText(fileOrDoc.content);
        setExtractedTopics(topics);
        showToast(`Loaded "${fileOrDoc.title}" (${fileOrDoc.wordCount} words)`, 'success');
      } else {
        setIsParsing(true);
        setParsingProgress(10);
        setParsingMessage('Initiating file reader...');

        const parsedDoc = await parseUploadedDocument(fileOrDoc, (pct, msg) => {
          setParsingProgress(pct);
          setParsingMessage(msg);
        });

        setDocument(parsedDoc);
        const topics = extractTopicsFromText(parsedDoc.content);
        setExtractedTopics(topics);
        showToast(`Parsed ${parsedDoc.slidesCount} slides/pages successfully!`, 'success');
      }
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Error parsing uploaded file.', 'error');
    } finally {
      setIsParsing(false);
    }
  };

  // MCQ Generation Handler
  const handleGenerateMCQs = async (settings, options = {}) => {
    if (!document || !document.content) {
      showToast('Please upload or select a document first.', 'error');
      return;
    }

    setIsGenerating(true);
    setGenerationEngineNotice('');

    try {
      const result = await generateMCQs({
        documentText: document.content,
        docTitle: document.title,
        settings,
        apiKey,
        openAiApiKey,
        aiProvider,
        deepModel
      });

      setQuestions(result.questions);

      if (result.engineNotice) {
        setGenerationEngineNotice(result.engineNotice);
      }

      showToast(`Generated ${result.questions.length} Exam MCQs via ${result.engine}!`, 'success');

      // Auto-navigate to Typeform-style Quiz Mode unless staying in AI Chat
      if (!options.stayInChat) {
        setActiveTab('typeform');
      }
    } catch (err) {
      console.error('Generation Error:', err);
      showToast(`Generation failed: ${err.message}`, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  // Save Test Result to LocalStorage
  const handleSaveTestToHistory = (testResult) => {
    const nextSaved = [testResult, ...savedTests.slice(0, 19)]; // Keep latest 20
    setSavedTests(nextSaved);
    localStorage.setItem('mcqhub_saved_tests', JSON.stringify(nextSaved));
    showToast('Test results saved to history!', 'success');
  };

  const handleLoadSavedTest = (testSet) => {
    setQuestions(testSet.questions || []);
    if (!document) {
      setDocument({
        title: testSet.title,
        fileType: 'saved',
        slidesCount: 1,
        wordCount: 500,
        content: `Loaded saved test set: ${testSet.title}`
      });
    }
    setActiveTab('practice');
    showToast(`Loaded test "${testSet.title}"`, 'info');
  };

  const handleDeleteSavedTest = (index) => {
    const nextSaved = savedTests.filter((_, i) => i !== index);
    setSavedTests(nextSaved);
    localStorage.setItem('mcqhub_saved_tests', JSON.stringify(nextSaved));
    showToast('Removed test from history.', 'info');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
      
      {/* Toast Notification Banner */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 animate-in slide-in-from-top-5 duration-200">
          <div className={`px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold flex items-center gap-2 ${
            toast.type === 'success' ? 'bg-emerald-600 text-white border-emerald-500' :
            toast.type === 'error' ? 'bg-rose-600 text-white border-rose-500' :
            'bg-slate-900 text-white border-slate-800'
          }`}>
            {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <Info className="w-4 h-4 shrink-0" />}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        hasGeneratedQuestions={questions.length > 0}
        hasDocument={!!document}
        apiKey={apiKey}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        savedTestsCount={savedTests.length}
      />

      {/* Main Page Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Engine Notice Banner if fallback occurred */}
        {generationEngineNotice && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{generationEngineNotice}</span>
          </div>
        )}

        {/* TAB 0: GEMINI AI CHAT CLONE MODE */}
        {activeTab === 'gemini-chat' && (
          <GeminiChatView
            document={document}
            questions={questions}
            extractedTopics={extractedTopics}
            onGenerate={(settings) => handleGenerateMCQs(settings, { stayInChat: true })}
            isGenerating={isGenerating}
            onUploadClick={() => setActiveTab('upload')}
            onOpenFlashcards={() => setActiveTab('flashcards')}
            docTitle={document?.title}
            apiKey={apiKey}
            openAiApiKey={openAiApiKey}
            aiProvider={aiProvider}
            deepModel={deepModel}
          />
        )}

        {/* TAB 1: UPLOAD & GENERATE */}
        {activeTab === 'upload' && (

          <div className="space-y-8">
            
            {/* Hero Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-8 sm:p-10 text-white relative overflow-hidden shadow-xl border border-slate-800">
              <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-indigo-300 text-xs font-bold backdrop-blur-md">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Real University Exam MCQs
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                  Turn PPT Slides & PDFs into <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-blue-300 to-purple-300">University MCQs</span>
                </h1>
                <p className="text-sm text-slate-300 font-medium leading-relaxed">
                  Upload your lecture presentations, course notes, or syllabus. MCQ Hub AI extracts core concepts, functional dependencies, code traces, and rules to generate high-distractor exam MCQs.
                </p>
              </div>
            </div>

            {/* Document Loader Component */}
            <FileUpload
              onDocumentLoaded={handleDocumentLoaded}
              isParsing={isParsing}
              parsingProgress={parsingProgress}
              parsingMessage={parsingMessage}
            />

            {/* Document Preview Card if document loaded */}
            {document && (
              <DocumentPreview
                document={document}
                extractedTopics={extractedTopics}
                onChangeDocument={() => setDocument(null)}
              />
            )}

            {/* Generation Settings Panel */}
            {document && (
              <GenerationSettings
                extractedTopics={extractedTopics}
                onGenerate={handleGenerateMCQs}
                isGenerating={isGenerating}
                apiKey={apiKey}
                aiProvider={aiProvider}
                onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
              />
            )}


          </div>
        )}

        {/* TAB 2: TYPEFORM QUIZ MODE */}
        {activeTab === 'typeform' && (
          <TypeformQuizMode
            questions={questions}
            docTitle={document?.title}
            onOpenExportModal={() => setIsExportModalOpen(true)}
          />
        )}

        {/* TAB 3: PRACTICE MODE */}
        {activeTab === 'practice' && (
          <PracticeMode
            questions={questions}
            docTitle={document?.title}
          />
        )}


        {/* TAB 3: TIMED EXAM MODE */}
        {activeTab === 'exam' && (
          <ExamMode
            questions={questions}
            docTitle={document?.title}
            onSaveTestToHistory={handleSaveTestToHistory}
          />
        )}

        {/* TAB 4: FLASHCARDS VIEW */}
        {activeTab === 'flashcards' && (
          <FlashcardsView
            document={document}
            questions={questions}
          />
        )}

        {/* TAB 5: SAVED HISTORY */}
        {activeTab === 'history' && (
          <SavedHistory
            savedTests={savedTests}
            onLoadTest={handleLoadSavedTest}
            onDeleteTest={handleDeleteSavedTest}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-6 text-center text-xs text-slate-400 font-medium no-print">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 MCQ Hub AI. Designed for University Exam Excellence.</p>
          <div className="flex items-center gap-4">
            <button onClick={() => setIsApiKeyModalOpen(true)} className="hover:text-indigo-600 font-semibold transition-colors">
              Gemini API Settings
            </button>
            <span>•</span>
            <span className="flex items-center gap-1 text-emerald-600 font-bold">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% Browser Local Parser
            </span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        apiKey={apiKey}
        openAiApiKey={openAiApiKey}
        aiProvider={aiProvider}
        deepModel={deepModel}
        onSaveApiKeys={handleSaveApiKeys}
      />



      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        questions={questions}
        docTitle={document?.title}
      />

    </div>
  );
}
