import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ThumbsUp, ThumbsDown, Loader, BrainCircuit, CheckCircle, AlertTriangle } from 'lucide-react';

interface AreaAnalysisData {
  positives: string[];
  negatives: string[];
  summary: string;
  location: { lat: number; lng: number };
}

interface AreaAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: AreaAnalysisData | null;
  isLoading: boolean;
}

export const AreaAnalysisModal: React.FC<AreaAnalysisModalProps> = ({
  isOpen,
  onClose,
  data,
  isLoading,
}) => {
  if (!isOpen) return null;

  return (
    <motion.div
      className="fixed inset-0 bg-black bg-opacity-60 z-[10002] flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <BrainCircuit className="h-7 w-7 text-blue-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">AI Area Analysis</h2>
              {data?.location && (
                <p className="text-xs text-gray-500">
                  Coordinates: {data.location.lat.toFixed(4)}, {data.location.lng.toFixed(4)}
                </p>
              )}
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-16">
              <Loader className="h-12 w-12 text-blue-600 animate-spin mb-4" />
              <p className="text-lg font-medium text-gray-700">Analyzing Area...</p>
              <p className="text-sm text-gray-500">Our AI is processing real-time data points.</p>
            </div>
          ) : data ? (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-gray-800 mb-3">AI Summary</h3>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="text-sm text-gray-700 italic">{data.summary}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Positives */}
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div className="flex items-center space-x-2 mb-3">
                    <ThumbsUp className="h-5 w-5 text-green-600" />
                    <h4 className="font-semibold text-green-800">Positives</h4>
                  </div>
                  <ul className="space-y-2 text-sm text-green-900">
                    {data.positives.map((item, index) => (
                      <motion.li 
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start"
                      >
                        <CheckCircle className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0 text-green-500" />
                        <span>{item}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                {/* Negatives */}
                <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                  <div className="flex items-center space-x-2 mb-3">
                    <ThumbsDown className="h-5 w-5 text-red-600" />
                    <h4 className="font-semibold text-red-800">Negatives & Concerns</h4>
                  </div>
                  <ul className="space-y-2 text-sm text-red-900">
                    {data.negatives.map((item, index) => (
                      <motion.li 
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start"
                      >
                        <AlertTriangle className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0 text-red-500" />
                        <span>{item}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </motion.div>
    </motion.div>
  );
};