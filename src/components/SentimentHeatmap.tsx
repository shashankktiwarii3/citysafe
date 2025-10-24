import React, { useEffect } from 'react';
import { useMap, Rectangle, Tooltip } from 'react-leaflet';

interface SentimentData {
  id: string;
  area: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  sentiment: {
    score: number; // -1 to 1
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

interface SentimentHeatmapProps {
  sentimentData: SentimentData[];
  filters: any;
  isLoading: boolean;
  onAreaSelect: (area: SentimentData) => void;
}

export const SentimentHeatmap: React.FC<SentimentHeatmapProps> = ({ sentimentData, filters, isLoading, onAreaSelect }) => {
  const map = useMap();

  const getSentimentColor = (sentiment: SentimentData['sentiment']) => {
    const { score, classification } = sentiment;
    
    switch (classification) {
      case 'positive':
        return score > 0.5 ? '#10B981' : '#34D399'; // Green shades
      case 'negative':
        return score < -0.5 ? '#EF4444' : '#F87171'; // Red shades
      default:
        return '#6B7280'; // Gray for neutral
    }
  };

  const getSentimentOpacity = (reportCount: number, confidence: number) => {
    const baseOpacity = Math.min(reportCount / 50, 1) * 0.7; // Max 70% opacity
    return baseOpacity * confidence;
  };

  const filteredData = sentimentData.filter(area => {
    if (filters.sentiment && filters.sentiment !== 'all' && area.sentiment.classification !== filters.sentiment) {
      return false;
    }
    if (filters.minReports && area.reportCount < filters.minReports) {
      return false;
    }
    return true;
  });

  useEffect(() => {
    if (filteredData.length > 0) {
      const bounds = filteredData.map(area => [
        [area.bounds.south, area.bounds.west],
        [area.bounds.north, area.bounds.east]
      ]);
      map.fitBounds(bounds as L.LatLngBoundsExpression[]);
    }
  }, [filteredData, map]);

  if (isLoading) {
    // Optionally return a loading indicator on the map
    return null;
  }

  return (
    <>
      {filteredData.map((area) => (
        <Rectangle
          key={area.id}
          bounds={[
            [area.bounds.south, area.bounds.west],
            [area.bounds.north, area.bounds.east],
          ]}
          pathOptions={{
            fillColor: getSentimentColor(area.sentiment),
            color: getSentimentColor(area.sentiment),
            weight: 1,
            fillOpacity: getSentimentOpacity(area.reportCount, area.sentiment.confidence),
          }}
          eventHandlers={{ click: () => onAreaSelect(area) }}
        >
          <Tooltip sticky>{area.area}: {(area.sentiment.score * 100).toFixed(0)}%</Tooltip>
        </Rectangle>
      ))}
    </>
  );
};