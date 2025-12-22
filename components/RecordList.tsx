import React from 'react';
import { TreeRecord } from '../types';
import { Download, Trash2, MapPin, Leaf, Ruler } from 'lucide-react';

interface RecordListProps {
  records: TreeRecord[];
  onDelete: (id: string) => void;
}

export const RecordList: React.FC<RecordListProps> = ({ records, onDelete }) => {
  
  const exportData = () => {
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

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-600 font-medium">
        <Leaf className="w-12 h-12 text-gray-300 mb-2" />
        <p className="text-lg">尚無調查資料</p>
        <p className="text-sm text-gray-500">請切換至填寫頁面開始調查</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-4 pb-24">
      <div className="flex justify-between items-center mb-4 bg-gray-100 p-3 rounded-lg border border-gray-200">
        <h2 className="text-lg font-black text-gray-800">已儲存資料 ({records.length})</h2>
        <button 
          onClick={exportData}
          className="flex items-center text-sm font-bold bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 shadow-sm transition-transform active:scale-95"
        >
          <Download className="w-4 h-4 mr-1.5" /> 匯出 CSV
        </button>
      </div>

      <div className="space-y-4">
        {records.map(record => (
          <div key={record.id} className="bg-white p-4 rounded-xl shadow-md border-2 border-gray-100 hover:border-forest-200 transition-colors relative overflow-hidden">
            <div className="flex justify-between items-start gap-3">
              <div className="flex-1">
                {/* Header Tags */}
                <div className="flex flex-wrap gap-2 mb-2">
                    <span className="inline-block bg-forest-700 text-white text-xs px-2.5 py-1 rounded-md font-bold tracking-wide">
                      {record.sampleId}
                    </span>
                    {record.carbonCo2e ? (
                        <span className="inline-flex items-center text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-md border border-emerald-200">
                            <Leaf className="w-3 h-3 mr-1" />
                            {record.carbonCo2e} kg CO2e
                        </span>
                    ) : (
                        <span className="inline-block bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded-md font-bold">
                            未估算碳匯
                        </span>
                    )}
                </div>
                
                {/* Main Content */}
                <h3 className="font-black text-xl text-gray-900 mb-2">{record.species}</h3>
                
                <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-200 grid grid-cols-2 gap-2 mb-3">
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-500 font-bold uppercase">DBH (胸徑)</span>
                    <span className="text-gray-900 font-bold text-lg">{record.dbh} <small className="text-gray-600 text-xs">cm</small></span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-500 font-bold uppercase">Height (樹高)</span>
                    <span className="text-gray-900 font-bold text-lg">{record.height} <small className="text-gray-600 text-xs">m</small></span>
                  </div>
                </div>
                
                {/* AI Advice Snippet */}
                {record.aiAdvice && (
                    <div className="mt-2 text-sm text-amber-900 bg-amber-50 border border-amber-200 p-2.5 rounded-lg font-medium relative">
                        <span className="absolute top-2 left-2 w-1 h-full bg-amber-400 rounded-full opacity-50 hidden"></span>
                        <span className="block text-xs font-bold text-amber-600 mb-1">專家建議摘要：</span>
                        <p className="line-clamp-2 leading-relaxed">{record.aiAdvice}</p>
                    </div>
                )}

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                  <div className="text-xs font-medium text-gray-500 flex items-center bg-gray-100 px-2 py-1 rounded">
                    <MapPin className="w-3 h-3 mr-1 text-gray-600" />
                    {record.location.latitude?.toFixed(5)}, {record.location.longitude?.toFixed(5)}
                  </div>
                  <div className="text-xs font-bold text-gray-400">
                    {new Date(record.timestamp).toLocaleDateString()} {new Date(record.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col items-center space-y-3">
                {record.featurePhoto ? (
                  <div className="w-16 h-16 rounded-lg border-2 border-gray-200 overflow-hidden bg-gray-100">
                    <img src={record.featurePhoto} alt="feature" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50">
                    <Leaf className="w-6 h-6 text-gray-300" />
                  </div>
                )}
                <button 
                  onClick={() => {
                    if(confirm('確定要刪除此筆資料嗎?')) onDelete(record.id);
                  }}
                  className="text-gray-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-full transition-all"
                  aria-label="Delete"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};