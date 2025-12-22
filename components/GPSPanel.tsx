import React, { useEffect, useState } from 'react';
import { GeoLocationData } from '../types';
import { MapPin, RefreshCw, AlertTriangle } from 'lucide-react';
import { MIN_GPS_ACCURACY } from '../constants';

interface GPSPanelProps {
  location: GeoLocationData;
  setLocation: (loc: GeoLocationData) => void;
}

export const GPSPanel: React.FC<GPSPanelProps> = ({ location, setLocation }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLocation = () => {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError("此裝置不支援 GPS");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          elevation: position.coords.altitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        });
        setLoading(false);
      },
      (err) => {
        setError(`GPS 錯誤: ${err.message}`);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    // Auto-fetch on mount if empty
    if (!location.latitude) {
      fetchLocation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isAccuracyLow = location.accuracy && location.accuracy > MIN_GPS_ACCURACY;

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-4 border-l-4 border-forest-600">
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-forest-900 font-bold text-lg flex items-center">
          <MapPin className="w-5 h-5 mr-1.5" /> 地理定位資訊 (GPS)
        </h3>
        <button
          onClick={fetchLocation}
          disabled={loading}
          className="text-sm font-bold bg-forest-100 text-forest-800 px-3 py-1.5 rounded-md flex items-center hover:bg-forest-200 border border-forest-200 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
          {loading ? '定位中...' : '更新座標'}
        </button>
      </div>

      {error ? (
        <div className="text-red-700 font-bold text-sm bg-red-100 p-3 rounded border border-red-200">{error}</div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col bg-gray-100 p-2.5 rounded border border-gray-300">
            <span className="text-gray-700 text-xs font-bold uppercase mb-1">經度 (Longitude)</span>
            <span className="font-mono text-xl font-black text-gray-900 tracking-tight">
              {location.longitude?.toFixed(6) || '--'}
            </span>
          </div>
          <div className="flex flex-col bg-gray-100 p-2.5 rounded border border-gray-300">
            <span className="text-gray-700 text-xs font-bold uppercase mb-1">緯度 (Latitude)</span>
            <span className="font-mono text-xl font-black text-gray-900 tracking-tight">
              {location.latitude?.toFixed(6) || '--'}
            </span>
          </div>
          <div className="flex flex-col bg-gray-100 p-2.5 rounded border border-gray-300">
            <span className="text-gray-700 text-xs font-bold uppercase mb-1">海拔 (Elevation)</span>
            <span className="font-mono text-lg font-bold text-gray-900">
              {location.elevation ? `${location.elevation.toFixed(1)} m` : '--'}
            </span>
          </div>
          <div className="flex flex-col bg-gray-100 p-2.5 rounded border border-gray-300">
            <span className="text-gray-700 text-xs font-bold uppercase mb-1">定位精度 (Accuracy)</span>
            <span className={`font-mono text-lg font-bold ${isAccuracyLow ? 'text-red-600' : 'text-green-700'}`}>
              {location.accuracy ? `±${location.accuracy.toFixed(1)} m` : '--'}
            </span>
          </div>
        </div>
      )}

      {isAccuracyLow && (
        <div className="mt-3 flex items-start text-sm font-bold text-amber-800 bg-amber-100 p-3 rounded border border-amber-200">
          <AlertTriangle className="w-5 h-5 mr-2 flex-shrink-0" />
          <span>警告：GPS 精度低於標準 ({MIN_GPS_ACCURACY}m)，建議移動至開闊處以提升準確度。</span>
        </div>
      )}
    </div>
  );
};