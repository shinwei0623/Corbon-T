import React from 'react';
import { TreeRecord } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Leaf, Trees, Ruler } from 'lucide-react';

interface DashboardProps {
  records: TreeRecord[];
}

export const Dashboard: React.FC<DashboardProps> = ({ records }) => {
  // Calculate basic stats
  const totalTrees = records.length;
  const avgDbh = totalTrees > 0 ? (records.reduce((sum, r) => sum + r.dbh, 0) / totalTrees).toFixed(1) : 0;
  const avgHeight = totalTrees > 0 ? (records.reduce((sum, r) => sum + r.height, 0) / totalTrees).toFixed(1) : 0;
  
  // Calculate Total Carbon
  const totalCarbon = records.reduce((sum, r) => sum + (r.carbonCo2e || 0), 0);

  // Prepare data for chart (Count by Species)
  const speciesCount: {[key: string]: number} = {};
  records.forEach(r => {
    speciesCount[r.species] = (speciesCount[r.species] || 0) + 1;
  });
  
  const chartData = Object.keys(speciesCount).map(species => ({
    name: species,
    count: speciesCount[species]
  }));

  return (
    <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
      <h2 className="text-xl font-black text-forest-900 border-l-4 border-forest-500 pl-3">調查概況看板</h2>
      
      {/* Carbon Hero Card */}
      <div className="bg-gradient-to-br from-forest-700 to-forest-600 rounded-xl p-6 text-white shadow-xl ring-1 ring-forest-800/50">
          <div className="flex items-center mb-3">
              <div className="bg-white/20 p-1.5 rounded-full mr-3">
                 <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="text-base font-bold text-forest-50">總估算碳儲存量 (Total CO2e)</span>
          </div>
          <div className="flex items-baseline">
              <span className="text-5xl font-black tracking-tight drop-shadow-sm">
                {totalCarbon.toLocaleString()}
              </span>
              <span className="ml-2 text-xl font-medium text-forest-100">kg</span>
          </div>
          <div className="mt-4 pt-3 border-t border-forest-500/50 text-xs font-medium text-forest-100 flex items-center">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-300 mr-2"></span>
              依據《林業叢刊第305號》異速生長方程式推算
          </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200 flex flex-col items-center">
          <div className="bg-blue-50 p-2 rounded-full mb-2">
            <Trees className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl font-black text-gray-900">{totalTrees}</div>
          <div className="text-xs font-bold text-gray-600 mt-1">總樣本數</div>
        </div>
        
        <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200 flex flex-col items-center">
           <div className="bg-green-50 p-2 rounded-full mb-2">
            <Ruler className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-3xl font-black text-gray-900">{avgDbh}</div>
          <div className="text-xs font-bold text-gray-600 mt-1">平均 DBH (cm)</div>
        </div>
        
        <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200 flex flex-col items-center">
          <div className="bg-purple-50 p-2 rounded-full mb-2">
            <Ruler className="w-5 h-5 text-purple-600 rotate-90" />
          </div>
          <div className="text-3xl font-black text-gray-900">{avgHeight}</div>
          <div className="text-xs font-bold text-gray-600 mt-1">平均樹高 (m)</div>
        </div>
      </div>

      <div className="bg-white p-5 rounded-xl shadow-md border border-gray-200">
        <h3 className="text-lg font-bold mb-5 text-gray-800 flex items-center">
            <span className="w-2 h-6 bg-forest-500 rounded-sm mr-2"></span>
            樹種分佈統計
        </h3>
        <div className="h-64 w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{top: 5, right: 20, left: -20, bottom: 5}}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis 
                    dataKey="name" 
                    tick={{fontSize: 11, fontWeight: 600, fill: '#374151'}} 
                    interval={0} 
                    axisLine={{stroke: '#9ca3af'}}
                />
                <YAxis 
                    allowDecimals={false} 
                    tick={{fontSize: 11, fill: '#6b7280'}}
                    axisLine={false}
                />
                <Tooltip 
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}}
                    cursor={{fill: '#f3f4f6'}}
                />
                <Bar 
                    dataKey="count" 
                    fill="#26905b" 
                    name="數量" 
                    radius={[4, 4, 0, 0]}
                    barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
              <Trees className="w-8 h-8 mb-2 opacity-50" />
              <span className="font-medium">暫無樹種分佈數據</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};