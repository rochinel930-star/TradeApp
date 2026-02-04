
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { ASSET_LIST } from '../assets';
import { Asset, AssetCategory } from '../types';

interface AssetSelectorProps {
  onSelect: (asset: Asset) => void;
  selectedSymbol: string;
}

const CATEGORY_LABELS: Record<AssetCategory, string> = {
  CRYPTO: 'Crypto',
  FOREX_MAJOR: 'Forex Majors',
  FOREX_MINOR: 'Forex Minors',
  METALS: 'Metals',
  INDICES: 'Indices',
  COMMODITIES: 'Commodities',
};

const AssetSelector: React.FC<AssetSelectorProps> = ({ onSelect, selectedSymbol }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredAssets = useMemo(() => {
    return ASSET_LIST.filter(asset =>
      asset.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.label.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  const groupedAssets = useMemo(() => {
    const groups: Partial<Record<AssetCategory, Asset[]>> = {};
    filteredAssets.forEach(asset => {
      if (!groups[asset.category]) groups[asset.category] = [];
      groups[asset.category]!.push(asset);
    });
    return groups;
  }, [filteredAssets]);

  const selectedAsset = useMemo(() => 
    ASSET_LIST.find(a => a.symbol === selectedSymbol) || ASSET_LIST[0]
  , [selectedSymbol]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
        Asset Selection
      </label>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-3 text-left flex justify-between items-center hover:border-blue-500/50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/20"
      >
        <div className="flex items-center gap-3">
          <span className="font-mono font-bold text-blue-400">{selectedAsset.symbol}</span>
          <span className="text-sm text-slate-400 border-l border-slate-700 pl-3">{selectedAsset.label}</span>
        </div>
        <svg
          className={`w-5 h-5 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-2 w-full bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
          <div className="p-3 border-b border-slate-800">
            <input
              autoFocus
              type="text"
              placeholder="Search symbol or name..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="max-h-80 overflow-y-auto p-2 space-y-4">
            {(Object.keys(groupedAssets) as AssetCategory[]).map(category => (
              <div key={category}>
                <div className="px-3 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-800/50 rounded mb-1">
                  {CATEGORY_LABELS[category]}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
                  {groupedAssets[category]?.map(asset => (
                    <button
                      key={asset.symbol}
                      onClick={() => {
                        onSelect(asset);
                        setIsOpen(false);
                        setSearchTerm('');
                      }}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                        selectedSymbol === asset.symbol 
                          ? 'bg-blue-600/20 text-blue-300' 
                          : 'hover:bg-slate-800 text-slate-300'
                      }`}
                    >
                      <span className="font-mono font-medium">{asset.symbol}</span>
                      <span className="text-xs text-slate-500 truncate ml-2">{asset.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {filteredAssets.length === 0 && (
              <div className="p-8 text-center text-slate-500 text-sm">
                No assets found matching "{searchTerm}"
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetSelector;
