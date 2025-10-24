import React from 'react';
import { motion } from 'framer-motion';
import { X, ShieldCheck } from 'lucide-react';
import { EventCard } from './EventCard';
import { CityEvent } from '../types';

interface NewsListModalProps {
  events: CityEvent[];
  onClose: () => void;
  onEventClick: (eventId: string) => void;
  safetyPercentage: number;
}

export const NewsListModal: React.FC<NewsListModalProps> = ({ events, onClose, onEventClick, safetyPercentage }) => {
  if (events.length === 0) return null;

  const getSafetyColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <motion.div 
        className="fixed inset-0 bg-black bg-opacity-50 z-[10001] flex items-center justify-center p-4" 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }} 
        onClick={onClose}
      >
      <motion.div
        className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
      >
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Nearby News</h2>
          <button onClick={onClose} className="p-2 text-gray-500 hover:text-gray-700 rounded-full -mr-2 -mt-2">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 mb-4 flex items-center justify-center">
          <ShieldCheck className={`h-8 w-8 mr-3 ${getSafetyColor(safetyPercentage)}`} />
          <div>
            <p className="text-lg font-bold">Area Safety</p>
            <p className={`text-2xl font-bold ${getSafetyColor(safetyPercentage)}`}>{safetyPercentage.toFixed(2)}%</p>
          </div>
        </div>
        
        <div className="space-y-4">
          {events.map((event, index) => (
            <EventCard key={event.id} event={event} index={index} onEventClick={onEventClick} />
          ))}
        </div>

      </motion.div> 
    </motion.div>
  );
};