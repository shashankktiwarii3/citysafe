import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, TrendingUp, AlertCircle, X, Rss } from 'lucide-react';
import { EventData, CityEvent, FilterOptions } from '../types';
import { EventCard } from './EventCard';
import crimeData from '../../crime_with_locations.json';
import civicData from '../../civic_with_locations.json';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  searchQuery: string;
  filters: FilterOptions;
  onEventClick: (eventId: string) => void;
}

const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  searchQuery,
  filters,
  onEventClick,
}) => {
  const [displayedEvents, setDisplayedEvents] = useState<EventData[]>([]);
  const remainingEventsRef = useRef<EventData[]>([]);
  const [isLive, setIsLive] = useState(true);

  useEffect(() => {
    const allData = [...crimeData, ...civicData];
    const shuffledData = shuffleArray(allData);

    const initialLoadCount = Math.floor(shuffledData.length * 0.7);
    const initialEvents = shuffledData.slice(0, initialLoadCount).map((event, index) => ({
      ...event,
      // Assign a slightly older, stable timestamp to initial events
      timestamp: new Date(Date.now() - (shuffledData.length - index) * 1000),
    }));
    remainingEventsRef.current = shuffledData.slice(initialLoadCount);

    setDisplayedEvents(initialEvents);

    let eventCounter = 0;

    const scheduleNextEvent = () => {
      if (remainingEventsRef.current.length === 0) {
        setIsLive(false);
        return;
      }

      const delay = 30000 + Math.random() * 30000; // 30s to 60s
      const timerId = setTimeout(() => {
        const nextEvent = remainingEventsRef.current.shift();
        if (nextEvent) {
          const newEventWithTimestamp = {
            ...nextEvent,
            // Assign a fresh, current timestamp to new events
            timestamp: new Date(Date.now() + (++eventCounter)),
          };
          setDisplayedEvents(prevEvents => [newEventWithTimestamp, ...prevEvents]);
        }
        scheduleNextEvent();
      }, delay);

      return () => clearTimeout(timerId);
    };

    return scheduleNextEvent();
  }, []);

  const formattedEvents: CityEvent[] = useMemo(() => {
    return displayedEvents.map((event: any) => ({
      id: event.id,
      title: event.title,
      description: event.description,
      category: event.new_category.toLowerCase() as 'traffic' | 'civic' | 'celebration',
      severity: 'low', // Default value from data
      location: {
        name: event.location_name,
        coordinates: { lat: event.coordinates.lat, lng: event.coordinates.lon }
      },
      timestamp: new Date(event.timestamp), // Use the timestamp we added
      status: 'active', // Default value
      rating: event.rating,
    }));
  }, [displayedEvents]);

  const filteredEvents = useMemo(() => {
    return formattedEvents
      .filter(event => {
        const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             event.location.name.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesCategory = !filters.category || event.category === filters.category;
        const matchesSeverity = !filters.severity || event.severity === filters.severity;
        
        // Time-based filtering is not supported as the data does not have a timestamp.

        return matchesSearch && matchesCategory && matchesSeverity;
      }).sort((a, b) => {
        // Primary sort: newest events first
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      });
  });

  const getEventStats = () => {
    const total = filteredEvents.length;
    return { total };
  };

  const stats = getEventStats();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Mobile Overlay */}
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          {/* Sidebar */}
          <motion.div
            className="fixed left-0 top-0 h-full bg-white shadow-xl z-40 flex flex-col lg:relative lg:shadow-none"
            initial={{ x: -400 }}
            animate={{ x: 0 }}
            exit={{ x: -400 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            style={{ width: '400px' }}
          >
            {/* Header */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">City Events</h2>
                <div className="flex items-center space-x-2">
                  <motion.button
                    onClick={onClose}
                    className="p-1 rounded-lg hover:bg-gray-100 lg:hidden"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title="Close sidebar"
                  >
                    <X className="h-5 w-5 text-gray-600" />
                  </motion.button>
                  
                  <motion.button
                    onClick={onClose}
                    className="p-1 rounded-lg hover:bg-gray-100 hidden lg:block"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title="Collapse sidebar"
                  >
                    <ChevronLeft className="h-5 w-5 text-gray-600" />
                  </motion.button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                <div className="bg-blue-50 rounded-lg p-3 text-center">
                  <div className="flex items-center justify-center mb-1">
                    <TrendingUp className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="text-lg font-semibold text-blue-900">{stats.total}</div>
                  <div className="text-xs text-blue-600">Total Events</div>
                </div>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 150px)' }}>
              <div className="p-4 space-y-3">
                {filteredEvents.length > 0 ? (
                  filteredEvents.map((event, index) => (
                    <motion.div
                      key={event.id}
                      layout
                      initial={{ opacity: 0, y: -20, scale: 0.95 }}
                      animate={{ 
                        opacity: 1, 
                        y: 0, 
                        scale: 1,
                        backgroundColor: ["#e0f2fe", "#ffffff"],
                      }}
                      transition={{ 
                        duration: 0.5, 
                        backgroundColor: { duration: 2, ease: "easeOut" } 
                      }}
                    >
                      <EventCard event={event} index={index} onEventClick={onEventClick} />
                    </motion.div>
                  ))
                ) : (
                  <motion.div
                    className="text-center py-8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <div className="text-gray-400 mb-2">
                      <AlertCircle className="h-12 w-12 mx-auto" />
                    </div>
                    <p className="text-gray-500 text-sm">No events match your criteria</p>
                    <p className="text-gray-400 text-xs mt-1">Try adjusting your search or filters</p>
                  </motion.div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-center space-x-2 text-xs text-gray-500">
                <AnimatePresence>
                  {isLive && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                      <Rss className="h-4 w-4 text-green-500 animate-pulse" />
                    </motion.div>
                  )}
                </AnimatePresence>
                <span>{isLive ? 'Live Feed' : 'Feed updated'}</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
