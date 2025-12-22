import React, { useState, useEffect } from 'react';
import { TreeRecord, GeoLocationData } from '../types';
import { GPSPanel } from './GPSPanel';
import { PhotoInput } from './PhotoInput';
import { identifyTreeSpecies, analyzeTreeData, estimateTreeDimensions } from '../services/geminiService';
import { MAX_DBH_WARNING, MAX_HEIGHT_WARNING, MANUAL_REFERENCE } from '../constants';
import { Save, Wand2, AlertCircle, Sprout, Loader2, Ruler, ClipboardCheck, Download, Database, CheckCircle2 } from 'lucide-react';

const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

interface SurveyFormProps {
  onSave: (record: TreeRecord) => void;
  records: TreeRecord[];
}

export const SurveyForm: React.FC<SurveyFormProps> = ({ onSave, records }) => {
  const [sampleId, setSampleId] = useState('');
  const [location, setLocation] = useState<GeoLocationData>({
    latitude: null, longitude: null, elevation: null, accuracy: null, timestamp: null
  });
  const [species, setSpecies] = useState('');
  const [dbh, setDbh] = useState<string>('');
  const [height, setHeight] = useState<string>('');
  const [featurePhoto, setFeaturePhoto] = useState<string | null>(null);
  const [fullPhoto, setFullPhoto] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  
  // Analysis States
  const [carbonCo2e, setCarbonCo2e] = useState<number | null>(null);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [isIdentifying, setIsIdentifying] = useState(false);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);

  // Auto-generate sample ID based on time
  const generateSampleId = () => {
    const date = new Date();
    return `S-${date.getFullYear()}${(date.getMonth()+1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}-${date.getHours()}${date.getMinutes()}`;
  };

  useEffect(() => {
    if (!sampleId) setSampleId(generateSampleId());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAIIdentify = async () => {
    if (!featurePhoto) {
      alert("請先拍攝樹種特徵照片");
      return;
    }
    setIsIdentifying(true);
    const result = await identifyTreeSpecies(featurePhoto);
    if (result && result !== "辨識失敗") {
      setSpecies(result);
    } else {
        alert("AI 無法辨識，請手動輸入");
    }
    setIsIdentifying(false);
  };

  const handleAIMeasure = async () => {
    if (!fullPhoto) {
      alert("請先拍攝林木全景照片");
      return;
    }
    setIsMeasuring(true);
    const result = await estimateTreeDimensions(fullPhoto);
    if (result.dbh !== null && result.height !== null) {
      setDbh(result.dbh.toString());
      setHeight(result.height.toString());
    } else {
      alert("AI 無法有效估算尺寸，請確認照片清晰度或手動輸入。");
    }
    setIsMeasuring(false);
  };

  const handleExpertAnalysis = async () => {
    if (!species || !dbh || !height) {
      alert("請先填寫樹種、DBH 與樹高");
      return;
    }
    
    setIsAnalyzing(true);
    const result = await analyzeTreeData(species, parseFloat(dbh), parseFloat(height), notes);
    
    setCarbonCo2e(result.carbonCo2e);
    setAiAdvice(result.advice);
    setIsAnalyzing(false);
  };

  const exportData = () => {
    if (records.length === 0) {
        alert("目前尚無資料可匯出");
        return;
    }
    // Flatten data for CSV
    const headers = ["ID", "SampleID", "Timestamp", "Lat", "Lon", "Elevation", "Species", "DBH(cm)", "Height(m)", "Carbon(kgCO2e)", "ExpertAdvice", "Notes"];
    const csvContent = [
      headers.join(","),
      ...records.map(r => [
        r.id,
        r.sampleId,
        r.timestamp,
        r.location.latitude,
        r.location.longitude,
        r.location.elevation,
        r.species,
        r.dbh,
        r.height,
        r.carbonCo2e || "N/A",
        `"${(r.aiAdvice || '').replace(/"/g, '""')}"`,
        `"${r.notes.replace(/"/g, '""')}"`
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `forest_survey_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = [];
    
    if (!sampleId) validationErrors.push("樣區/林木編號 為必填");
    if (!location.latitude) validationErrors.push("請等待 GPS 定位完成");
    if (!species) validationErrors.push("樹種名稱 為必填");
    if (!dbh) validationErrors.push("胸高直徑 (DBH) 為必填");
    if (!height) validationErrors.push("樹高 (H) 為必填");

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      window.scrollTo(0, 0);
      return;
    }

    const newRecord: TreeRecord = {
      id: generateUUID(),
      sampleId,
      timestamp: new Date().toISOString(),
      location,
      species,
      dbh: parseFloat(dbh),
      height: parseFloat(height),
      carbonCo2e,
      aiAdvice,
      featurePhoto,
      fullPhoto,
      notes
    };

    onSave(newRecord);
    
    // Reset form for next entry
    setSampleId(generateSampleId()); // Auto gen next ID
    setSpecies('');
    setDbh('');
    setHeight('');
    setFeaturePhoto(null);
    setFullPhoto(null);
    setNotes('');
    setCarbonCo2e(null);
    setAiAdvice(null);
    setErrors([]);
    
    // UI Feedback
    setShowSuccess(true);
    window.scrollTo(0, 0);
    setTimeout(() => setShowSuccess(false), 4000);
  };

  const dbhVal = parseFloat(dbh);
  const hVal = parseFloat(height);

  return (
    <form onSubmit={handleSubmit} className="pb-24 max-w-md mx-auto">
      
      {/* Success Notification */}
      {showSuccess && (
        <div className="bg-green-50 border-l-4 border-green-600 p-4 m-4 rounded shadow-md animate-bounce-in">
          <div className="flex">
            <CheckCircle2 className="h-6 w-6 text-green-600" />
            <div className="ml-3">
              <h3 className="text-lg font-bold text-green-800">儲存成功！</h3>
              <p className="text-sm text-green-700 font-medium">資料已存入本機，您可以繼續填寫下一筆，或點擊「匯出 CSV」下載備份。</p>
            </div>
          </div>
        </div>
      )}

      {/* Error Summary */}
      {errors.length > 0 && (
        <div className="bg-red-50 border-l-4 border-red-600 p-4 m-4 rounded shadow-sm">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-red-600" />
            </div>
            <div className="ml-3">
              <h3 className="text-base font-bold text-red-800">資料未填寫完整</h3>
              <ul className="mt-2 text-sm text-red-700 list-disc list-inside font-medium">
                {errors.map((err, idx) => <li key={idx}>{err}</li>)}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 space-y-8">
        {/* Backup Status Bar */}
        <div className="flex items-center justify-between bg-blue-50 px-4 py-3 rounded-lg border border-blue-200 shadow-sm">
            <div className="flex items-center">
                <Database className="w-4 h-4 text-blue-600 mr-2" />
                <span className="text-sm font-bold text-blue-900">
                    本機已存 <span className="text-blue-700 text-lg mx-1">{records.length}</span> 筆資料
                </span>
            </div>
            <button
                type="button"
                onClick={exportData}
                disabled={records.length === 0}
                title="儲存資料後即可匯出"
                className={`flex items-center text-xs font-bold border px-3 py-1.5 rounded transition-colors
                    ${records.length === 0 
                        ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed' 
                        : 'bg-white text-blue-700 border-blue-200 hover:bg-blue-100'}`}
            >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                {records.length === 0 ? '無資料可匯出' : '立即匯出 CSV'}
            </button>
        </div>

        {/* Section 1: Location & ID */}
        <div className="space-y-4">
            <h2 className="text-xl font-black text-gray-800 border-b-2 border-forest-200 pb-2 flex items-center">
                <span className="bg-forest-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs mr-2">1</span>
                地點與時間資訊
            </h2>
            
            <div>
              <label className="block text-base font-bold text-gray-900 mb-1">樣區/林木編號 <span className="text-red-600">*</span></label>
              <input 
                type="text" 
                value={sampleId} 
                onChange={e => setSampleId(e.target.value)}
                style={{ backgroundColor: '#ffffff', color: '#000000' }}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-forest-500 focus:ring-forest-500 p-3 text-lg font-medium border bg-white text-black"
              />
            </div>

            <GPSPanel location={location} setLocation={setLocation} />
        </div>

        {/* Section 2: Tree Info */}
        <div className="space-y-5">
            <h2 className="text-xl font-black text-gray-800 border-b-2 border-forest-200 pb-2 flex items-center">
                 <span className="bg-forest-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs mr-2">2</span>
                林木資源調查
            </h2>
            
            {/* Step 1: Species Identification */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-md">
                <h3 className="text-base font-bold text-forest-800 mb-3 flex items-center">
                    <ClipboardCheck className="w-4 h-4 mr-2" />
                    樹種辨識資料
                </h3>
                <PhotoInput 
                    label="特徵照片 (葉/花/果)" 
                    imageSrc={featurePhoto} 
                    onChange={setFeaturePhoto} 
                />
                
                <div className="flex space-x-2 items-end">
                    <div className="flex-grow">
                        <label className="block text-base font-bold text-gray-900 mb-1">樹種名稱 <span className="text-red-600">*</span></label>
                        <input 
                            type="text" 
                            value={species} 
                            onChange={e => setSpecies(e.target.value)}
                            placeholder="例如：柳杉"
                            style={{ backgroundColor: '#ffffff', color: '#000000' }}
                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-forest-500 focus:ring-forest-500 p-3 text-lg font-bold border bg-white text-black"
                        />
                    </div>
                    <button 
                        type="button"
                        onClick={handleAIIdentify}
                        disabled={!featurePhoto || isIdentifying}
                        className={`mb-[2px] px-4 py-3 rounded-md text-white text-base font-bold flex items-center shadow-md min-w-[110px] justify-center transition-all active:scale-95 ${!featurePhoto ? 'bg-gray-400' : 'bg-purple-600 hover:bg-purple-700'}`}
                    >
                        <Wand2 className={`w-5 h-5 mr-1.5 ${isIdentifying ? 'animate-spin' : ''}`} />
                        {isIdentifying ? '辨識中' : 'AI 辨識'}
                    </button>
                </div>
            </div>

            {/* Step 2: Measurements */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-md">
                <h3 className="text-base font-bold text-forest-800 mb-3 flex items-center">
                    <Ruler className="w-4 h-4 mr-2" />
                    測量數據資料
                </h3>
                
                <PhotoInput 
                    label="全景照片 (用於測量)" 
                    imageSrc={fullPhoto} 
                    onChange={setFullPhoto} 
                />

                <div className="mb-5">
                     <button 
                        type="button"
                        onClick={handleAIMeasure}
                        disabled={!fullPhoto || isMeasuring}
                        className={`w-full py-3 px-4 rounded-md text-white text-base font-bold flex items-center justify-center shadow-md transition-all active:scale-95 ${!fullPhoto ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}`}
                    >
                        <Ruler className={`w-5 h-5 mr-2 ${isMeasuring ? 'animate-spin' : ''}`} />
                        {isMeasuring ? 'AI 視覺運算中...' : 'AI 視覺測量 (DBH & 樹高)'}
                    </button>
                    <p className="text-xs font-bold text-gray-500 mt-2 text-center bg-gray-100 p-1 rounded">
                        * AI 僅供輔助，請依實際測量結果修正
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-base font-bold text-gray-900 mb-1">DBH (cm) <span className="text-red-600">*</span></label>
                        <div className="relative mt-1 rounded-md shadow-sm">
                            <input 
                                type="number" 
                                step="0.1"
                                value={dbh} 
                                onChange={e => setDbh(e.target.value)}
                                style={{ backgroundColor: '#ffffff', color: '#000000' }}
                                className="block w-full rounded-md border-gray-300 focus:border-forest-500 focus:ring-forest-500 p-3 text-xl font-bold border pr-10 text-center bg-white text-black"
                            />
                        </div>
                        {dbhVal > MAX_DBH_WARNING && <p className="text-xs font-bold text-amber-600 mt-1 p-1 bg-amber-50 rounded">數值偏大請確認</p>}
                    </div>
                    <div>
                        <label className="block text-base font-bold text-gray-900 mb-1">樹高 (m) <span className="text-red-600">*</span></label>
                        <div className="relative mt-1 rounded-md shadow-sm">
                            <input 
                                type="number" 
                                step="0.1"
                                value={height} 
                                onChange={e => setHeight(e.target.value)}
                                style={{ backgroundColor: '#ffffff', color: '#000000' }}
                                className="block w-full rounded-md border-gray-300 focus:border-forest-500 focus:ring-forest-500 p-3 text-xl font-bold border pr-10 text-center bg-white text-black"
                            />
                        </div>
                        {hVal > MAX_HEIGHT_WARNING && <p className="text-xs font-bold text-amber-600 mt-1 p-1 bg-amber-50 rounded">數值偏大請確認</p>}
                    </div>
                </div>
            </div>

            <div>
                <label className="block text-base font-bold text-gray-900 mb-1">備註 (特殊狀況)</label>
                <textarea 
                    value={notes} 
                    onChange={e => setNotes(e.target.value)}
                    rows={2}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-forest-500 focus:ring-forest-500 p-3 text-base font-medium border bg-white text-black"
                ></textarea>
            </div>

            {/* AI Analysis Section */}
            <div className="bg-gradient-to-br from-forest-50 to-emerald-50 rounded-xl p-5 border-2 border-forest-200 shadow-inner">
                <div className="flex justify-between items-center mb-3 border-b border-forest-200 pb-2">
                    <h3 className="text-forest-900 font-black text-lg flex items-center">
                        <Sprout className="w-5 h-5 mr-2 text-forest-600" /> 
                        專家系統與碳匯估算
                    </h3>
                </div>
                
                {!carbonCo2e && !aiAdvice ? (
                    <button
                        type="button"
                        onClick={handleExpertAnalysis}
                        disabled={isAnalyzing || !species || !dbh || !height}
                        className={`w-full py-3 px-4 rounded-lg text-base font-bold flex justify-center items-center shadow-md transition-all active:scale-95
                            ${(!species || !dbh || !height) ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
                    >
                        {isAnalyzing ? (
                            <>
                                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                專家系統分析中...
                            </>
                        ) : (
                            "開始計算碳匯 & 取得建議"
                        )}
                    </button>
                ) : (
                    <div className="space-y-4 animate-fadeIn">
                        <div className="flex justify-between items-center bg-white p-4 rounded-lg border-2 border-emerald-100 shadow-sm">
                            <span className="text-sm font-bold text-gray-600">估算碳儲存量 (CO2e)</span>
                            <span className="font-black text-emerald-700 text-2xl">
                                {carbonCo2e !== null ? `${carbonCo2e}` : "無法估算"} <span className="text-sm font-bold text-emerald-500">kg</span>
                            </span>
                        </div>
                        <div className="bg-white p-4 rounded-lg border-l-4 border-l-emerald-500 border border-gray-100 shadow-sm">
                            <span className="text-sm font-black text-emerald-800 block mb-2 pb-1 border-b border-gray-100">
                                專家建議 (依據林業叢刊305號)
                            </span>
                            <p className="text-base text-gray-900 font-medium whitespace-pre-line leading-7">
                                {aiAdvice}
                            </p>
                        </div>
                        <button 
                            type="button"
                            onClick={handleExpertAnalysis}
                            disabled={isAnalyzing}
                            className={`text-sm font-bold underline text-center w-full py-1 flex justify-center items-center
                                ${isAnalyzing ? 'text-gray-400 cursor-wait' : 'text-emerald-700 hover:text-emerald-800'}`}
                        >
                            {isAnalyzing ? (
                                <><Loader2 className="w-3 h-3 mr-1 animate-spin" /> 分析中...</>
                            ) : (
                                "重新分析"
                            )}
                        </button>
                    </div>
                )}
            </div>
        </div>

        <div className="text-xs font-bold text-gray-400 text-center pt-2">
            計算依據：{MANUAL_REFERENCE}
        </div>
      </div>

      {/* Sticky Submit Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-10 max-w-md mx-auto">
        <button 
            type="submit"
            className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-lg shadow-md text-lg font-bold text-white bg-forest-600 hover:bg-forest-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-forest-500 transition-colors active:bg-forest-800"
        >
            <Save className="w-5 h-5 mr-2" />
            儲存調查資料
        </button>
      </div>
    </form>
  );
};