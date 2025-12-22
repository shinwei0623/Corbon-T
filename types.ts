export interface GeoLocationData {
  latitude: number | null;
  longitude: number | null;
  elevation: number | null;
  accuracy: number | null;
  timestamp: number | null;
}

export interface TreeRecord {
  id: string; // UUID
  sampleId: string; // 樣區/林木編號
  timestamp: string; // ISO String
  
  // Location
  location: GeoLocationData;

  // Tree Info
  species: string; // 樹種
  dbh: number; // 胸高直徑 (cm)
  height: number; // 樹高 (m)
  
  // Analysis
  carbonCo2e: number | null; // 估算碳儲存量 (kgCO2e)
  aiAdvice: string | null; // 專家建議與分析
  
  // Photos (Base64 or URL)
  featurePhoto: string | null;
  fullPhoto: string | null;
  
  // Meta
  notes: string;
}

export enum ViewState {
  FORM = 'FORM',
  LIST = 'LIST',
  DASHBOARD = 'DASHBOARD'
}