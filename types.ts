
export type AssetCategory = 'CRYPTO' | 'FOREX_MAJOR' | 'FOREX_MINOR' | 'METALS' | 'INDICES' | 'COMMODITIES';

export interface Asset {
  symbol: string;
  label: string;
  category: AssetCategory;
}

export type Timeframe = 'M30' | 'M15' | 'M5';

export interface ChartUpload {
  timeframe: Timeframe;
  file: File | null;
  preview: string | null;
}

export interface AnalysisState {
  loading: boolean;
  result: string | null;
  error: string | null;
}
