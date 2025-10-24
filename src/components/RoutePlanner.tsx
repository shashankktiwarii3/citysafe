import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Navigation, X } from 'lucide-react';

interface RoutePlannerProps {
  onFindRoute: (start: string, end: string) => void;
  onClose: () => void;
}

export const RoutePlanner: React.FC<RoutePlannerProps> = ({ onFindRoute, onClose }) => {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

  const handleFindRoute = () => {
    if (start && end) {
      onFindRoute(start, end);
      onClose();
    }
  };

  return (
    <motion.div
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white rounded-t-lg shadow-2xl p-4 z-[10000]"
      initial={{ y: '100%' }}
      animate={{ y: '0%' }}
      exit={{ y: '100%' }}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-bold text-gray-800 flex items-center">
          <Navigation className="h-6 w-6 mr-2 text-blue-600" />
          Show Routes in Hyderabad
        </h3>
        <button
          onClick={onClose}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="flex space-x-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Start Location</label>
          <input
            type="text"
            placeholder="e.g., Charminar"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">End Location</label>
          <input
            type="text"
            placeholder="e.g., Golconda Fort"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      <div className="mt-4">
        <button
          onClick={handleFindRoute}
          className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
          disabled={!start || !end}
        >
          Find Route
        </button>
      </div>
    </motion.div>
  );
};