import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ThumbsUp, 
  ThumbsDown, 
  Minus, 
  TrendingUp,
  X,
  TrendingDown, 
  Activity,
  Clock,
  Users,
  MessageSquare,
  BarChart3,
  Filter,
  RefreshCw
} from 'lucide-react';

interface SentimentData {
  id: string;
  area: string;
  sentiment: {
    score: number;
    classification: 'positive' | 'neutral' | 'negative';
    confidence: number;
  };
  reportCount: number;
  lastUpdated: Date;
  topKeywords: string[];
  moodSummary: string;
  trendDirection: 'up' | 'down' | 'stable';
  sources: {
    social: number;
    userReports: number;
    civic: number;
  };
}

interface SentimentHeatmapControlsProps {
  sentimentData: SentimentData[];
  isLoading: boolean;
  onRefresh: () => void;
  onFilterChange: (filters: any) => void;
  selectedArea: SentimentData | null;
  onClearSelectedArea: () => void;
}

export const SentimentHeatmapControls: React.FC<SentimentHeatmapControlsProps> = ({
  sentimentData,
  isLoading,
  onRefresh,
  onFilterChange,
  selectedArea,
  onClearSelectedArea,
}) => {
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    sentiment: 'all',
    minReports: 0,
    timeRange: '24h'
  });

  useEffect(() => {
    if (!isLoading) {
      setLastUpdate(new Date());
    }
  }, [isLoading]);

  useEffect(() => {
    onFilterChange(filters);
  }, [filters, onFilterChange]);

  const getSentimentColor = (sentiment: SentimentData['sentiment']) => {
    const { score, classification } = sentiment;
    switch (classification) {
      case 'positive': return score > 0.5 ? '#10B981' : '#34D399';
      case 'negative': return score < -0.5 ? '#EF4444' : '#F87171';
      default: return '#6B7280';
    }
  };

  const getSentimentIcon = (classification: string, trendDirection: string) => {
    if (classification === 'positive') return trendDirection === 'up' ? <TrendingUp className="h-4 w-4" /> : <ThumbsUp className="h-4 w-4" />;
    if (classification === 'negative') return trendDirection === 'down' ? <TrendingDown className="h-4 w-4" /> : <ThumbsDown className="h-4 w-4" />;
    return <Minus className="h-4 w-4" />;
  };

  const formatTime = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <>
      {/* Controls */}
      <div className="absolute top-24 left-4 z-[1001] space-y-2">
        <div className="bg-white rounded-lg shadow-lg p-3">
          <div className="flex items-center space-x-3 mb-2">
            <Activity className="h-5 w-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">Live Sentiment</h3>
            <button
              onClick={onRefresh}
              className="p-1 rounded hover:bg-gray-100"
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 text-gray-600 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
          
          <div className="text-xs text-gray-600 mb-3">
            Last updated: {formatTime(lastUpdate)}
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>Positive</span>
              <span className="text-gray-500">
                ({sentimentData.filter(a => a.sentiment.classification === 'positive').length})
              </span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-3 h-3 rounded-full bg-gray-500"></div>
              <span>Neutral</span>
              <span className="text-gray-500">
                ({sentimentData.filter(a => a.sentiment.classification === 'neutral').length})
              </span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span>Negative</span>
              <span className="text-gray-500">
                ({sentimentData.filter(a => a.sentiment.classification === 'negative').length})
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="bg-white rounded-lg shadow-lg p-3 flex items-center space-x-2 hover:bg-gray-50 w-full"
        >
          <Filter className="h-4 w-4 text-gray-600" />
          <span className="text-sm font-medium">Filters</span>
        </button>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white rounded-lg shadow-lg p-3 space-y-3"
            >
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Sentiment
                </label>
                <select
                  value={filters.sentiment}
                  onChange={(e) => setFilters({ ...filters, sentiment: e.target.value })}
                  className="w-full text-sm border border-gray-300 rounded px-2 py-1"
                >
                  <option value="all">All</option>
                  <option value="positive">Positive</option>
                  <option value="neutral">Neutral</option>
                  <option value="negative">Negative</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Min Reports: {filters.minReports}
                </label>
                <input
                  type="range"
                  min="0"
                  max="50"
                  value={filters.minReports}
                  onChange={(e) => setFilters({ ...filters, minReports: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-[1001]">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-2" />
            <p className="text-gray-600">Analyzing sentiment data...</p>
          </div>
        </div>
      )}

      {/* Selected Area Detail Panel */}
      <AnimatePresence>
        {selectedArea && (
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="absolute top-4 right-4 bg-white rounded-lg shadow-xl p-4 w-80 z-[1002]"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">{selectedArea.area}</h3>
              <button
                onClick={onClearSelectedArea}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-full"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Sentiment Overview */}
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-center space-x-3 mb-2">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: getSentimentColor(selectedArea.sentiment) }}
                  ></div>
                  <span className="font-medium capitalize">
                    {selectedArea.sentiment.classification} Sentiment
                  </span>
                  <div className={`text-${selectedArea.sentiment.classification === 'positive' ? 'green' : selectedArea.sentiment.classification === 'negative' ? 'red' : 'gray'}-600`}>
                    {getSentimentIcon(selectedArea.sentiment.classification, selectedArea.trendDirection)}
                  </div>
                </div>
                <p className="text-sm text-gray-700">{selectedArea.moodSummary}</p>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-lg font-bold text-blue-900">
                    {(selectedArea.sentiment.score * 100).toFixed(0)}%
                  </div>
                  <div className="text-xs text-blue-600">Sentiment Score</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-lg font-bold text-green-900">
                    {(selectedArea.sentiment.confidence * 100).toFixed(0)}%
                  </div>
                  <div className="text-xs text-green-600">Confidence</div>
                </div>
              </div>

              {/* Sources Breakdown */}
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Data Sources</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center space-x-2">
                      <MessageSquare className="h-4 w-4 text-blue-600" />
                      <span>Social Media</span>
                    </span>
                    <span className="font-medium">{selectedArea.sources.social}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-green-600" />
                      <span>User Reports</span>
                    </span>
                    <span className="font-medium">{selectedArea.sources.userReports}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center space-x-2">
                      <BarChart3 className="h-4 w-4 text-purple-600" />
                      <span>Civic Data</span>
                    </span>
                    <span className="font-medium">{selectedArea.sources.civic}</span>
                  </div>
                </div>
              </div>

              {/* Keywords */}
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Trending Keywords</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedArea.topKeywords.map((keyword, i) => (
                    <span
                      key={i}
                      className="inline-block bg-gray-100 text-gray-700 text-sm px-3 py-1 rounded-full"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>

              {/* Last Updated */}
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Clock className="h-4 w-4" />
                <span>Updated {formatTime(selectedArea.lastUpdated)}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};