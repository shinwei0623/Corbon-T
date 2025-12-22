import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SurveyForm } from './components/SurveyForm';
import { RecordList } from './components/RecordList';
import { Dashboard } from './components/Dashboard';
import { TreeRecord, ViewState } from './types';
import { Key, Sprout, Loader2 } from 'lucide-react';

const STORAGE_KEY = 'forest_carbon_survey_data';

const App: React.FC = () => {
  const [currentView, setView] = useState<ViewState>(ViewState.FORM);
  const [records, setRecords] = useState<TreeRecord[]>([]);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [isCheckingKey, setIsCheckingKey] = useState<boolean>(true);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setRecords(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved records", e);
      }
    }
  }, []);

  // Check API Key
  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio) {
        try {
          const has = await window.aistudio.hasSelectedApiKey();
          setHasApiKey(has);
        } catch (e) {
          console.error("Error checking API key:", e);
          setHasApiKey(false);
        }
      } else {
        // Fallback for environments without aistudio (e.g. local dev)
        setHasApiKey(true);
      }
      setIsCheckingKey(false);
    };
    checkKey();
  }, []);

  // Save to local storage whenever records change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  const handleSaveRecord = (record: TreeRecord) => {
    setRecords(prev => [record, ...prev]);
    // We stay on the form view to allow continuous entry.
    // The SurveyForm component will handle the success notification and scroll-to-top.
  };

  const handleDeleteRecord = (id: string) => {
    setRecords(prev => prev.filter(r => r.id !== id));
  };

  const handleSelectKey = async () => {
    if (window.aistudio) {
      try {
        await window.aistudio.openSelectKey();
        setHasApiKey(true);
      } catch (e) {
        console.error("Failed to select key:", e);
      }
    }
  };

  if (isCheckingKey) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-forest-50">
        <Loader2 className="w-8 h-8 text-forest-600 animate-spin mb-2" />
        <span className="text-forest-800 font-medium">系統載入中...</span>
      </div>
    );
  }

  if (!hasApiKey) {
    return (
      <div className="min-h-screen bg-forest-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center border border-forest-100">
          <div className="bg-forest-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sprout className="w-8 h-8 text-forest-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">歡迎使用森林碳匯調查 App</h1>
          <p className="text-gray-600 mb-6 text-sm leading-relaxed">
            本應用程式結合 <strong>Gemini AI</strong> 進行樹種辨識、尺寸測量與碳匯估算。
            <br />
            為了啟用 AI 功能，請先連結您的 Google API 金鑰。
          </p>
          
          <button 
            onClick={handleSelectKey}
            className="w-full flex items-center justify-center px-4 py-3 border border-transparent text-base font-medium rounded-md text-white bg-forest-600 hover:bg-forest-700 md:text-lg transition-all shadow-md hover:shadow-lg transform active:scale-95"
          >
            <Key className="w-5 h-5 mr-2" />
            連結 Google API Key
          </button>
          
          <div className="mt-6 text-xs text-gray-400 border-t pt-4">
             <p>需要使用付費專案的 API Key 以確保服務穩定。</p>
             <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-forest-600 mt-1 inline-block">
               查看計費說明
             </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header currentView={currentView} setView={setView} />
      
      <main className="flex-grow">
        {currentView === ViewState.FORM && (
          <SurveyForm onSave={handleSaveRecord} records={records} />
        )}
        {currentView === ViewState.LIST && (
          <RecordList records={records} onDelete={handleDeleteRecord} />
        )}
        {currentView === ViewState.DASHBOARD && (
          <Dashboard records={records} />
        )}
      </main>
    </div>
  );
};

export default App;