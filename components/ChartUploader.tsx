
import React, { useRef } from 'react';
import { Timeframe } from '../types';

interface ChartUploaderProps {
  timeframe: Timeframe;
  preview: string | null;
  onUpload: (file: File) => void;
  onRemove: () => void;
}

const ChartUploader: React.FC<ChartUploaderProps> = ({ timeframe, preview, onUpload, onRemove }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUpload(file);
  };

  const getLabel = () => {
    switch(timeframe) {
      case 'M30': return 'M30 - Macro Context';
      case 'M15': return 'M15 - Confluence';
      case 'M5': return 'M5 - Execution';
    }
  };

  const getDescription = () => {
    switch(timeframe) {
      case 'M30': return 'Market regime & directional bias';
      case 'M15': return 'Validation & confluence zones';
      case 'M5': return 'Timing, entries & triggers';
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-end px-1">
        <div>
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide">{getLabel()}</h4>
          <p className="text-[10px] text-slate-500">{getDescription()}</p>
        </div>
        {preview && (
          <button 
            onClick={onRemove}
            className="text-[10px] text-red-400 hover:text-red-300 transition-colors uppercase font-bold"
          >
            Clear
          </button>
        )}
      </div>
      
      <div 
        onClick={() => !preview && inputRef.current?.click()}
        className={`relative aspect-video rounded-xl border-2 border-dashed transition-all cursor-pointer overflow-hidden flex flex-col items-center justify-center gap-2 ${
          preview 
            ? 'border-slate-700 bg-slate-900 cursor-default' 
            : 'border-slate-800 bg-slate-900/50 hover:border-blue-500/50 hover:bg-slate-800/50'
        }`}
      >
        {preview ? (
          <>
            <img src={preview} alt={`${timeframe} chart`} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
               <button 
                onClick={(e) => {
                  e.stopPropagation();
                  inputRef.current?.click();
                }}
                className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg text-sm font-semibold text-white hover:bg-white/20 transition-all"
               >
                Replace Image
               </button>
            </div>
          </>
        ) : (
          <>
            <div className="p-3 bg-slate-800 rounded-full text-slate-400">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <span className="text-sm font-medium text-slate-500">Upload {timeframe} Chart</span>
          </>
        )}
        <input 
          ref={inputRef}
          type="file" 
          accept="image/*" 
          className="hidden" 
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
};

export default ChartUploader;
