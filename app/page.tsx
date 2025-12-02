'use client';

import { useState, useEffect, useRef } from 'react';

interface WeighbridgeRecord {
  id: number;
  checkNumber: string;
  plateNumber: string;
  yukBilan: number;
  yuksiz: number;
  sofVazin: number;
  sana: string;
  summa: number;
}

export default function Home() {
  const [records, setRecords] = useState<WeighbridgeRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showAlarm, setShowAlarm] = useState(false);
  const alarmAudioRef = useRef<HTMLAudioElement | null>(null);

  const [formData, setFormData] = useState({
    checkNumber: '',
    plateNumber: '',
    yukBilan: '',
    yuksiz: '',
    sana: new Date().toISOString().split('T')[0],
    summa: '30000'
  });

  useEffect(() => {
    const savedRecords = localStorage.getItem('weighbridgeRecords');
    if (savedRecords) {
      setRecords(JSON.parse(savedRecords));
    }
  }, []);

  useEffect(() => {
    if (records.length > 0) {
      localStorage.setItem('weighbridgeRecords', JSON.stringify(records));
    }
  }, [records]);

  const calculateSofVazin = (yukBilan: number, yuksiz: number) => {
    return yukBilan - yuksiz;
  };

  const handleAdd = () => {
    if (!formData.plateNumber || !formData.yukBilan || !formData.yuksiz) {
      playAlarm();
      return;
    }

    const yukBilan = parseFloat(formData.yukBilan);
    const yuksiz = parseFloat(formData.yuksiz);
    const sofVazin = calculateSofVazin(yukBilan, yuksiz);
    const summa = parseFloat(formData.summa);

    const newRecord: WeighbridgeRecord = {
      id: Date.now(),
      checkNumber: formData.checkNumber || `CHK-${Date.now().toString().slice(-6)}`,
      plateNumber: formData.plateNumber,
      yukBilan,
      yuksiz,
      sofVazin,
      sana: formData.sana,
      summa
    };

    setRecords([newRecord, ...records]);
    resetForm();
  };

  const handleEdit = (id: number) => {
    const record = records.find(r => r.id === id);
    if (record) {
      setFormData({
        checkNumber: record.checkNumber,
        plateNumber: record.plateNumber,
        yukBilan: record.yukBilan.toString(),
        yuksiz: record.yuksiz.toString(),
        sana: record.sana,
        summa: record.summa.toString()
      });
      setEditingId(id);
    }
  };

  const handleUpdate = () => {
    if (editingId === null) return;

    const yukBilan = parseFloat(formData.yukBilan);
    const yuksiz = parseFloat(formData.yuksiz);
    const sofVazin = calculateSofVazin(yukBilan, yuksiz);
    const summa = parseFloat(formData.summa);

    setRecords(records.map(record =>
      record.id === editingId
        ? {
            ...record,
            checkNumber: formData.checkNumber,
            plateNumber: formData.plateNumber,
            yukBilan,
            yuksiz,
            sofVazin,
            sana: formData.sana,
            summa
          }
        : record
    ));
    resetForm();
    setEditingId(null);
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this record?')) {
      setRecords(records.filter(record => record.id !== id));
    }
  };

  const resetForm = () => {
    setFormData({
      checkNumber: '',
      plateNumber: '',
      yukBilan: '',
      yuksiz: '',
      sana: new Date().toISOString().split('T')[0],
      summa: '30000'
    });
    setEditingId(null);
  };

  const handleReload = () => {
    window.location.reload();
  };

  const handlePrint = () => {
    window.print();
  };

  const playAlarm = () => {
    setShowAlarm(true);
    if (alarmAudioRef.current) {
      alarmAudioRef.current.play();
    }
    setTimeout(() => setShowAlarm(false), 3000);
  };

  const filteredRecords = records.filter(record =>
    record.plateNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.checkNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.sana.includes(searchQuery)
  );

  const highlightText = (text: string) => {
    if (!searchQuery) return text;
    const parts = text.toString().split(new RegExp(`(${searchQuery})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === searchQuery.toLowerCase()
        ? <span key={i} className="bg-red-500 text-white px-1 rounded">{part}</span>
        : part
    );
  };

  const sofVazinDisplay = formData.yukBilan && formData.yuksiz
    ? calculateSofVazin(parseFloat(formData.yukBilan), parseFloat(formData.yuksiz))
    : 0;

  return (
    <div
      className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} transition-colors duration-300`}
      style={{
        backgroundImage: 'url(https://images.unsplash.com/photo-1591608971362-f08b2a75731a?q=80&w=2070)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      <audio ref={alarmAudioRef} src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSp+zPDaizsIGGS56+OYSw0PVKzn77BdGAg+ltrzxnMpBSh4y/DajTwKFV6y6+mnVBMKRp/h8sFuJAUqfszw3Is8CBlksuvjm0sNDlSr5++xXBgIPpbZ88dzKgUoecrw2ow8ChVesuunVRMLRp/h8sFuJAUqfszw3Is8CBlksuvjm0sNDlSr5++xXBgIPpbZ88dzKgUoecrw2ow8ChVesuunVRMLRp/h8sFuJAUqfszw3Is8CBlksuvjm0sNDlSr5++xXBgIPpbZ88dzKgUoecrw2ow8ChVesuunVRMLRp/h8sFuJAUqfszw3Is8CBlksuvjm0sNDlSr5++xXBgIPpbZ88dzKgUoecrw2ow8ChVesuunVRMLRp/h8sFuJAUqfszw3Is8CBlksuvjm0sNDlSr5++xXBgIPpbZ88dzKgUoecrw2ow8ChVesuunVRMLRp/h8sFuJAUqfszw3Is8CBlksuvjm0sNDlSr5++xXBgIPpbZ88dzKgUoecrw2ow8ChVesuunVRMLRp/h8sFuJAUqfszw3Is8CBlksuvjm0sNDlSr5++xXBgIPpbZ88dzKgUoecrw2ow8ChVesuunVRMLRp/h8sFuJAUqfszw3Is8CBlksuvjm0sNDlSr5++xXBgIPpbZ88dzKgUoecrw2ow8ChVesuunVRMLRp/h8sFuJAUqfszw"></audio>

      <div className="backdrop-blur-sm bg-white/30 dark:bg-gray-900/30 min-h-screen">
        {/* Alarm Indicator */}
        {showAlarm && (
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
            <div className="relative">
              <div className="absolute inset-0 bg-red-500 rounded-full pulse-ring"></div>
              <div className="relative bg-red-500 text-white px-8 py-6 rounded-full shadow-2xl text-2xl font-bold animate-pulse">
                ⚠️ ALERT! Fill all fields!
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className={`${darkMode ? 'bg-gray-800/90' : 'bg-white/90'} backdrop-blur-md shadow-lg print:shadow-none`}>
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="text-4xl">🐪🐫🐪</div>
                <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                  Camel Weighbridge System
                </h1>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-gray-200 text-gray-700'} hover:opacity-80 transition-opacity`}
                >
                  {darkMode ? '🌙' : '☀️'}
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="Search by plate number, check number, or date..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`flex-1 px-4 py-2 rounded-lg border ${
                  darkMode
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                } focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
              <button
                onClick={() => setSearchQuery('')}
                className={`px-4 py-2 rounded-lg ${
                  darkMode ? 'bg-gray-700 text-white' : 'bg-gray-200 text-gray-700'
                } hover:opacity-80`}
              >
                Clear
              </button>
            </div>
          </div>
        </div>

        {/* Data Entry Form */}
        <div className="max-w-7xl mx-auto px-4 py-6 print:hidden">
          <div className={`${darkMode ? 'bg-gray-800/90' : 'bg-white/90'} backdrop-blur-md rounded-lg shadow-lg p-6`}>
            <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              {editingId ? 'Edit Record' : 'Add New Record'}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Check Number
                </label>
                <input
                  type="text"
                  value={formData.checkNumber}
                  onChange={(e) => setFormData({...formData, checkNumber: e.target.value})}
                  placeholder="Auto-generated if empty"
                  className={`w-full px-3 py-2 rounded border ${
                    darkMode
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Plate Number *
                </label>
                <input
                  type="text"
                  value={formData.plateNumber}
                  onChange={(e) => setFormData({...formData, plateNumber: e.target.value})}
                  className={`w-full px-3 py-2 rounded border ${
                    darkMode
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  required
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Yuk bilan (Kg) *
                </label>
                <input
                  type="number"
                  value={formData.yukBilan}
                  onChange={(e) => setFormData({...formData, yukBilan: e.target.value})}
                  className={`w-full px-3 py-2 rounded border ${
                    darkMode
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  required
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Yuksiz (Kg) *
                </label>
                <input
                  type="number"
                  value={formData.yuksiz}
                  onChange={(e) => setFormData({...formData, yuksiz: e.target.value})}
                  className={`w-full px-3 py-2 rounded border ${
                    darkMode
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  required
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Sof Vazin (Kg)
                </label>
                <input
                  type="number"
                  value={sofVazinDisplay}
                  disabled
                  className={`w-full px-3 py-2 rounded border ${
                    darkMode
                      ? 'bg-gray-600 border-gray-500 text-gray-300'
                      : 'bg-gray-100 border-gray-300 text-gray-600'
                  } cursor-not-allowed`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Date
                </label>
                <input
                  type="date"
                  value={formData.sana}
                  onChange={(e) => setFormData({...formData, sana: e.target.value})}
                  className={`w-full px-3 py-2 rounded border ${
                    darkMode
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Summa
                </label>
                <select
                  value={formData.summa}
                  onChange={(e) => setFormData({...formData, summa: e.target.value})}
                  className={`w-full px-3 py-2 rounded border ${
                    darkMode
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                >
                  <option value="30000">30,000</option>
                  <option value="40000">40,000</option>
                </select>
              </div>
            </div>

            <div className="flex space-x-3">
              {editingId ? (
                <>
                  <button
                    onClick={handleUpdate}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                  >
                    Update
                  </button>
                  <button
                    onClick={resetForm}
                    className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={handleAdd}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Add Record
                </button>
              )}
              <button
                onClick={handleReload}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
              >
                Reload
              </button>
              <button
                onClick={handlePrint}
                className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
              >
                Print
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="max-w-7xl mx-auto px-4 pb-6">
          <div className={`${darkMode ? 'bg-gray-800/90' : 'bg-white/90'} backdrop-blur-md rounded-lg shadow-lg overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className={`${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                  <tr>
                    <th className={`px-4 py-3 text-left text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                      Check Number
                    </th>
                    <th className={`px-4 py-3 text-left text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                      Plate Number
                    </th>
                    <th className={`px-4 py-3 text-left text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                      Yuk bilan (Kg)
                    </th>
                    <th className={`px-4 py-3 text-left text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                      Yuksiz (Kg)
                    </th>
                    <th className={`px-4 py-3 text-left text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                      Sof Vazin (Kg)
                    </th>
                    <th className={`px-4 py-3 text-left text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                      Sana (Date)
                    </th>
                    <th className={`px-4 py-3 text-left text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                      Summa
                    </th>
                    <th className={`px-4 py-3 text-left text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'} print:hidden`}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className={`${darkMode ? 'divide-gray-700' : 'divide-gray-200'} divide-y`}>
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan={8} className={`px-4 py-8 text-center ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        No records found
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((record) => (
                      <tr key={record.id} className={`${darkMode ? 'hover:bg-gray-700/50' : 'hover:bg-gray-50'} transition-colors`}>
                        <td className={`px-4 py-3 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>
                          {highlightText(record.checkNumber)}
                        </td>
                        <td className={`px-4 py-3 text-sm font-medium ${darkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                          {highlightText(record.plateNumber)}
                        </td>
                        <td className={`px-4 py-3 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>
                          {record.yukBilan.toLocaleString()}
                        </td>
                        <td className={`px-4 py-3 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>
                          {record.yuksiz.toLocaleString()}
                        </td>
                        <td className={`px-4 py-3 text-sm font-semibold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                          {record.sofVazin.toLocaleString()}
                        </td>
                        <td className={`px-4 py-3 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>
                          {highlightText(record.sana)}
                        </td>
                        <td className={`px-4 py-3 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>
                          {record.summa.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-sm print:hidden">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleEdit(record.id)}
                              className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition-colors text-xs font-medium"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(record.id)}
                              className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors text-xs font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body {
            background: white !important;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
