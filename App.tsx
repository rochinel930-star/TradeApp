
import React, { useState, useCallback } from 'react';
import { ASSET_LIST } from './assets';
import { Asset, ChartUpload, AnalysisState, Timeframe } from './types';
import AssetSelector from './components/AssetSelector';
import ChartUploader from './components/ChartUploader';
import { analyzeCharts } from './services/geminiService';

const App: React.FC = () => {
  const [selectedAsset, setSelectedAsset] = useState<Asset>(ASSET_LIST[0]);
  const [uploads, setUploads] = useState<Record<Timeframe, ChartUpload>>({
    M30: { timeframe: 'M30', file: null, preview: null },
    M15: { timeframe: 'M15', file: null, preview: null },
    M5: { timeframe: 'M5', file: null, preview: null },
  });
  const [analysis, setAnalysis] = useState<AnalysisState>({
    loading: false,
    result: null,
    error: null,
  });

  const handleUpload = useCallback((tf: Timeframe, file: File) => {
    const preview = URL.createObjectURL(file);
    setUploads(prev => ({
      ...prev,
      [tf]: { ...prev[tf], file, preview }
    }));
  }, []);

  const handleRemove = useCallback((tf: Timeframe) => {
    if (uploads[tf].preview) URL.revokeObjectURL(uploads[tf].preview!);
    setUploads(prev => ({
      ...prev,
      [tf]: { ...prev[tf], file: null, preview: null }
    }));
  }, [uploads]);

  const canAnalyze = uploads.M30.file && uploads.M15.file && uploads.M5.file && !analysis.loading;

  const performAnalysis = async () => {
    if (!canAnalyze) return;

    setAnalysis({ loading: true, result: null, error: null });
    try {
      const result = await analyzeCharts(
        selectedAsset.symbol,
        uploads.M30.file!,
        uploads.M15.file!,
        uploads.M5.file!
      );
      setAnalysis({ loading: false, result, error: null });
    } catch (err: any) {
      setAnalysis({ loading: false, result: null, error: err.message });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-500/20">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">MTF Copilot <span className="text-slate-500 font-normal">v3.0</span></h1>
              <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Advanced Chart Intelligence</p>
            </div>
          </div>
          
          <div className="flex-1 max-w-xl">
             <AssetSelector 
              selectedSymbol={selectedAsset.symbol} 
              onSelect={setSelectedAsset} 
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Upload Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(['M30', 'M15', 'M5'] as Timeframe[]).map((tf) => (
            <ChartUploader
              key={tf}
              timeframe={tf}
              preview={uploads[tf].preview}
              onUpload={(file) => handleUpload(tf, file)}
              onRemove={() => handleRemove(tf)}
            />
          ))}
        </div>

        {/* Action Button */}
        <div className="flex flex-col items-center justify-center gap-4">
          <button
            onClick={performAnalysis}
            disabled={!canAnalyze}
            className={`group relative overflow-hidden px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 transform active:scale-95 ${
              canAnalyze 
                ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-xl shadow-blue-600/20 cursor-pointer' 
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <div className="flex items-center gap-3 relative z-10">
              {analysis.loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Computing Multi-Timeframe Strategy...</span>
                </>
              ) : (
                <>
                  <svg className="w-6 h-6 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Execute AI Analysis</span>
                </>
              )}
            </div>
            {canAnalyze && !analysis.loading && (
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            )}
          </button>
          {!canAnalyze && !analysis.loading && (
            <p className="text-xs text-slate-600 animate-pulse">
              Please upload all three charts (M30, M15, M5) to enable analysis.
            </p>
          )}
        </div>

        {/* Results Section */}
        {analysis.error && (
          <div className="bg-red-900/20 border border-red-500/50 p-4 rounded-xl flex items-start gap-4 animate-in fade-in slide-in-from-bottom-2">
            <div className="p-2 bg-red-500 rounded-lg">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-red-400">Analysis Interrupted</h3>
              <p className="text-sm text-red-400/80">{analysis.error}</p>
            </div>
          </div>
        )}

        {analysis.result && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-500">
            <div className="border-b border-slate-800 px-6 py-4 flex items-center justify-between bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <h2 className="font-bold text-slate-100">Trade Intelligence Report</h2>
              </div>
              <button 
                onClick={() => window.print()}
                className="text-xs text-slate-400 hover:text-white transition-colors flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                Export Report
              </button>
            </div>
            <div className="p-6 prose prose-invert prose-blue max-w-none prose-headings:text-blue-400 prose-strong:text-white prose-p:text-slate-300">
              <AnalysisDisplay content={analysis.result} />
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-7xl mx-auto px-4 py-12 border-t border-slate-900 text-center">
        <p className="text-slate-600 text-xs">
          This AI trading assistant is for analysis support only. Trading carries significant risk. Always use proper risk management.
        </p>
      </footer>
    </div>
  );
};

// Simple Markdown-style display (using standard elements since we can't add external libs easily in this prompt)
const AnalysisDisplay: React.FC<{ content: string }> = ({ content }) => {
  // Parsing simple markdown patterns for the UI
  const lines = content.split('\n');
  
  return (
    <div className="space-y-4">
      {lines.map((line, idx) => {
        if (line.startsWith('### ')) {
          return <h3 key={idx} className="text-xl font-bold text-blue-400 mt-6 mb-2 border-b border-slate-800 pb-2">{line.replace('### ', '')}</h3>;
        }
        if (line.startsWith('- ')) {
          return (
            <div key={idx} className="flex gap-2 ml-4 mb-1">
              <span className="text-blue-500">•</span>
              <span className="text-slate-300">{line.replace('- ', '')}</span>
            </div>
          );
        }
        if (line.trim() === '') return <div key={idx} className="h-2" />;
        
        return <p key={idx} className="text-slate-300 leading-relaxed">{line}</p>;
      })}
    </div>
  );
};

export default App;
