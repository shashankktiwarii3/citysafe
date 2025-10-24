import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TopNavBar } from './components/TopNavBar';
import { Sidebar } from './components/Sidebar';
import { HomePage } from './pages/HomePage';
import { ApiDocsPage } from './pages/ApiDocsPage';
import LeafletMap from './components/LeafletMap';
import { NewsPage } from './pages/NewsPage';
import { EventReportForm } from './components/EventReportForm';
import { AuthModal } from './components/AuthModal';
import { RoutePlanner } from './components/RoutePlanner';
import { NewsArticleModal } from './components/NewsArticleModal';
import { NewsListModal } from './components/NewsListModal';
import { SentimentHeatmap } from './components/SentimentHeatmap';
import { SentimentHeatmapControls } from './components/SentimentHeatmapControls';
import { AreaAnalysisModal } from './components/AreaAnalysisModal';
import { mockSentimentData } from './data/mockSentimentData';
import { FilterOptions, Article, CityEvent, EventData } from './types';
import { useEvents, useUserLocation } from './hooks/useLocalStorage';
import { sentimentService } from './services/sentimentAnalysis';
import { getAuth, login, logout, addEvent } from './services/localStorage';
import { Plus, User, LogOut, ArrowLeft } from 'lucide-react';
import civicData from '../civic_with_locations.json';
import crimeData from '../crime_with_locations.json';
import safestRoutesData from './data/safest_routes.json';

// Polyline decoding function from OSRM
function decode(str: string, precision: number) {
  let index = 0,
      lat = 0,
      lng = 0,
      coordinates = [],
      shift = 0,
      result = 0,
      byte = null,
      latitude_change,
      longitude_change,
      factor = Math.pow(10, precision || 5);

  // Coordinates have variable length when encoded, so just keep
  // track of whether we've hit the end of the string. In each
  // loop iteration, a single coordinate is decoded.
  while (index < str.length) {

      // Reset shift, result, and byte
      byte = null;
      shift = 0;
      result = 0;

      do {
          byte = str.charCodeAt(index++) - 63;
          result |= (byte & 0x1f) << shift;
          shift += 5;
      } while (byte >= 0x20);

      latitude_change = ((result & 1) ? ~(result >> 1) : (result >> 1));

      shift = result = 0;

      do {
          byte = str.charCodeAt(index++) - 63;
          result |= (byte & 0x1f) << shift;
          shift += 5;
      } while (byte >= 0x20);

      longitude_change = ((result & 1) ? ~(result >> 1) : (result >> 1));

      lat += latitude_change;
      lng += longitude_change;

      coordinates.push([lat / factor, lng / factor]);
  }

  return coordinates;
};

const haversineDistance = (coords1: {lat: number, lon: number}, coords2: {lat: number, lon: number}) => {
  const toRad = (x: number) => x * Math.PI / 180;

  const R = 6371; // km
  const dLat = toRad(coords2.lat - coords1.lat);
  const dLon = toRad(coords2.lon - coords1.lon);
  const lat1 = toRad(coords1.lat);
  const lat2 = toRad(coords2.lat);

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;

  return d;
}

function Dashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentView, setCurrentView] = useState<'dashboard' | 'news'>('dashboard');
  const [showReportForm, setShowReportForm] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [user, setUser] = useState(getAuth());
  const [filters, setFilters] = useState<FilterOptions>({
    category: '',
    severity: '',
    timeRange: '',
  });
  const [originalRoute, setOriginalRoute] = useState<[number, number][] | null>(null);
  const [safestRoute, setSafestRoute] = useState<[number, number][] | null>(null);
  const [routeBounds, setRouteBounds] = useState<[[number, number], [number, number]] | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [isArticleLoading, setIsArticleLoading] = useState(false);
  const [nearbyEvents, setNearbyEvents] = useState<CityEvent[]>([]);
  const [safetyPercentage, setSafetyPercentage] = useState(0);
  const [showRoutePlanner, setShowRoutePlanner] = useState(false);
  const [showSentimentHeatmap, setShowSentimentHeatmap] = useState(false);
  const [sentimentData, setSentimentData] = useState<any[]>([]);
  const [isSentimentLoading, setIsSentimentLoading] = useState(false);
  const [sentimentFilters, setSentimentFilters] = useState({});
  const [selectedSentimentArea, setSelectedSentimentArea] = useState<any | null>(null);
  const [showAreaAnalysisModal, setShowAreaAnalysisModal] = useState(false);
  const [areaAnalysisData, setAreaAnalysisData] = useState<{ positives: string[]; negatives: string[]; summary: string; location: { lat: number, lng: number } } | null>(null);
  const [isAreaAnalysisLoading, setIsAreaAnalysisLoading] = useState(false);

  const { events, loading: eventsLoading } = useEvents();

  useEffect(() => {
    setUser(getAuth());
  }, []);

  const handleReportSubmit = (eventId: string) => {
    setShowReportForm(false);
    // Optionally show success message or navigate to the new event
    console.log('Event reported successfully:', eventId);
  };

  const handleAuthSuccess = () => {
    login({ displayName: 'Test User', email: 'test@example.com' });
    setUser(getAuth());
    setShowAuthModal(false);
  };

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  const handleToggleSentimentHeatmap = () => {
    // If we are currently showing the heatmap, just hide it.
    if (showSentimentHeatmap) {
      setShowSentimentHeatmap(false);
      return;
    }

    // If we are not showing it, start the fake loading process.
    setIsSentimentLoading(true);
    setTimeout(() => {
      setIsSentimentLoading(false);
      setShowSentimentHeatmap(true);
    }, 10000); // 10 seconds
  };

  const handleClearRoute = () => {
    setOriginalRoute(null);
    setSafestRoute(null);
    setRouteBounds(null);
  };

  useEffect(() => {
    if (showSentimentHeatmap) {
      setSentimentData(mockSentimentData);
    }
  }, [showSentimentHeatmap]);

  const handleMapDoubleClick = async (lat: number, lng: number) => {
    setShowAreaAnalysisModal(true);
    setIsAreaAnalysisLoading(true);
    setAreaAnalysisData(null);

    // This service call uses the mock API
    const analysis = await sentimentService.getPositivesAndNegativesForCoordinate(lat, lng);
    
    setAreaAnalysisData(analysis);
    setIsAreaAnalysisLoading(false);
  };

  const handleFindRoute = async (start: string, end: string) => {
    setOriginalRoute(null);
    setSafestRoute(null);

    // Check for a fully hardcoded route first
    const hardcodedRoute = safestRoutesData.find(
      (r: any) => r.start.toLowerCase() === start.toLowerCase() && r.end.toLowerCase() === end.toLowerCase()
    );

    if (hardcodedRoute && hardcodedRoute.originalRoutePolyline) {
      console.log("Using hardcoded routes.");
      const route = hardcodedRoute.originalRoutePolyline as [number, number][];
      setOriginalRoute(route);
      setSafestRoute(hardcodedRoute.safestRoutePolyline as [number, number][]);
      const bounds = route.reduce((acc, coord) => {
        return [[Math.min(acc[0][0], coord[0]), Math.min(acc[0][1], coord[1])], [Math.max(acc[1][0], coord[0]), Math.max(acc[1][1], coord[1])]];
      }, [[Infinity, Infinity], [-Infinity, -Infinity]]);
      setRouteBounds(bounds as [[number, number], [number, number]]);
      return;
    }

    try {
      // 1. Geocode start and end locations
      const geocodeUrl = (location: string) => `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(location)}&format=json&limit=1`;

      const startRes = await fetch(geocodeUrl(start + ', Hyderabad'));
      const startData = await startRes.json();
      const endRes = await fetch(geocodeUrl(end + ', Hyderabad'));
      const endData = await endRes.json();

      if (startData.length === 0 || endData.length === 0) {
        alert('Could not find one or both locations. Please be more specific.');
        return;
      }

      const startCoord = [startData[0].lat, startData[0].lon];
      const endCoord = [endData[0].lat, endData[0].lon];

      // 2. Get route from OSRM
      const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${startCoord[1]},${startCoord[0]};${endCoord[1]},${endCoord[0]}?overview=full&geometries=polyline`;
      const routeRes = await fetch(osrmUrl);
      const routeData = await routeRes.json();

      if (routeData.code !== 'Ok') {
        alert('Could not find a route. Please try different locations.');
        return;
      }

      // 3. Decode polyline and set route
      const decodedRoute = decode(routeData.routes[0].geometry, 5);
      setOriginalRoute(decodedRoute as [number, number][]);

      // 4. Calculate and set bounds
      const bounds = decodedRoute.reduce((acc, coord) => {
        return [
          [Math.min(acc[0][0], coord[0]), Math.min(acc[0][1], coord[1])],
          [Math.max(acc[1][0], coord[0]), Math.max(acc[1][1], coord[1])]
        ];
      }, [[Infinity, Infinity], [-Infinity, -Infinity]]);
      setRouteBounds(bounds as [[number, number], [number, number]]);

      // 5. Check for a hardcoded safest route
      const safeRouteData = safestRoutesData.find(
        r => r.start.toLowerCase() === start.toLowerCase() && r.end.toLowerCase() === end.toLowerCase()
      );
      if (safeRouteData) {
        setSafestRoute(safeRouteData.safestRoutePolyline as [number, number][]);
      }

    } catch (error) {
      console.error('Error finding route:', error);
      alert('An error occurred while finding the route.');
    }
  };

  const handleEventClick = async (eventId: string) => {
    setIsArticleLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/article/${eventId}`);
      if (!res.ok) {
        throw new Error('Failed to fetch article');
      }
      const article = await res.json();
      setSelectedArticle(article);
    } catch (error) {
      console.error('Error fetching article:', error);
      alert('Failed to load article.');
    }
    setIsArticleLoading(false);
  };

  const handleMarkerClick = (lat: number, lon: number) => {
    const clickedCoords = { lat, lon };
    const allEvents: EventData[] = [...civicData, ...crimeData];
    const nearby = allEvents.filter(event => {
      const eventCoords = { lat: event.coordinates.lat, lon: event.coordinates.lon };
      return haversineDistance(clickedCoords, eventCoords) <= 5;
    });

    const crimeEvents = nearby.filter(event => event.new_category.toLowerCase() === 'crime');
    
    let percentage = 100;
    if (nearby.length > 0) {
      percentage = (1 - (crimeEvents.length / nearby.length)) * 100;
    }

    setSafetyPercentage(percentage);

    const formattedNearbyEvents: CityEvent[] = nearby.map(event => ({
      id: event.id,
      title: event.title,
      description: event.description,
      category: event.new_category.toLowerCase() as 'traffic' | 'civic' | 'celebration',
      severity: 'low', // Default value from data
      location: {
        name: event.location_name,
        coordinates: { lat: event.coordinates.lat, lng: event.coordinates.lon }
      },
      timestamp: new Date(), // Default value as data does not have timestamp
      status: 'active', // Default value
      rating: event.rating,
    }));

    const sortedEvents = formattedNearbyEvents.sort((a, b) => {
      if (a.category === 'crime' && b.category !== 'crime') {
        return -1; // a (crime) comes first
      }
      if (a.category !== 'crime' && b.category === 'crime') {
        return 1; // b (crime) comes first
      }
      return 0; // maintain original order for same categories
    });
    setNearbyEvents(sortedEvents);
  };

  const markers = useMemo(() => {
    let allEvents: EventData[] = [...civicData, ...crimeData];

    if (filters.category) {
      allEvents = allEvents.filter(event => event.new_category.toLowerCase() === filters.category);
    }

    return allEvents.map(item => ({
      position: [item.coordinates.lat, item.coordinates.lon] as [number, number],
      popupContent: `<b>${item.title}</b><br>${item.description}<br>Rating: ${item.rating}`,
      rating: item.rating,
      id: item.id,
    }));
  }, [filters.category]);

  if (currentView === 'news') {
    return (
      <div className="h-screen flex flex-col bg-gray-50">
        <TopNavBar onViewChange={setCurrentView} currentView={currentView} onToggleSidebar={() => {}} isSidebarOpen={false} searchQuery={''} setSearchQuery={() => {}} filters={{category: '', severity: '', timeRange: ''}} setFilters={() => {}} onToggleSentimentHeatmap={() => {}} isRouteActive={false} onClearRoute={() => {}} onToggleRoutePlanner={() => {}} />
        <NewsPage />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <TopNavBar
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isSidebarOpen={isSidebarOpen}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filters={filters}
        setFilters={setFilters}
        onViewChange={setCurrentView}
        currentView={currentView}
        showSentimentHeatmap={showSentimentHeatmap}
        onToggleSentimentHeatmap={handleToggleSentimentHeatmap}
        isRouteActive={!!originalRoute}
        onClearRoute={handleClearRoute}
        onToggleRoutePlanner={() => setShowRoutePlanner(prev => !prev)}
      />
      
      <div className="flex-1 flex relative overflow-hidden">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          searchQuery={searchQuery}
          filters={filters}
          onEventClick={handleEventClick}
        />
        
        <motion.main
          className="flex-1 relative z-10 overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <LeafletMap 
            center={[17.3850, 78.4867]}
            zoom={12}
            markers={showSentimentHeatmap ? [] : markers}
            originalRoute={originalRoute}
            safestRoute={safestRoute}
            routeBounds={routeBounds}
            onMarkerClick={handleMarkerClick}
            onMapDoubleClick={handleMapDoubleClick}
          >
            {showSentimentHeatmap && <SentimentHeatmap sentimentData={sentimentData} filters={sentimentFilters} isLoading={isSentimentLoading} onAreaSelect={setSelectedSentimentArea} />}
          </LeafletMap>
          {showSentimentHeatmap && (
            <SentimentHeatmapControls 
              sentimentData={sentimentData}
              isLoading={isSentimentLoading}
              onRefresh={() => setSentimentData(mockSentimentData)} // Re-load mock data on refresh
              onFilterChange={setSentimentFilters}
              selectedArea={selectedSentimentArea}
              onClearSelectedArea={() => setSelectedSentimentArea(null)}
            />
          )}
        </motion.main>
      </div>

      {/* Sentiment Loading Overlay */}
      <AnimatePresence>
        {isSentimentLoading && (
          <motion.div
            className="absolute inset-0 bg-gray-900 bg-opacity-80 z-[10000] flex flex-col items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mb-4"></div>
            <p className="text-white text-lg font-medium">Fetching AI sentiment data...</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 right-6 space-y-3 z-40">
        {/* Report Event Button */}
        <motion.button
          onClick={() => setShowReportForm(true)}
          className="w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 flex items-center justify-center z-[1001]"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          title="Report Event"
        >
          <Plus className="h-6 w-6" />
        </motion.button>

        {/* Logout Button (only show if user is logged in) */}
        {user && (
          <motion.button
            onClick={handleLogout}
            className="w-12 h-12 bg-red-50 text-red-600 rounded-full shadow-lg hover:bg-red-100 flex items-center justify-center border border-red-200 z-[1001]"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            title="Logout"
          >
            <LogOut className="h-5 w-5" />
          </motion.button>
        )}
      </div>

      {/* Loading indicator */}
      {eventsLoading && (
        <div className="absolute top-20 right-4 bg-white rounded-lg shadow-lg p-3 z-50">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span className="text-sm text-gray-600">Loading events...</span>
          </div>
        </div>
      )}

      {isArticleLoading && (
        <div className="absolute top-20 right-4 bg-white rounded-lg shadow-lg p-3 z-50">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span className="text-sm text-gray-600">Loading article...</span>
          </div>
        </div>
      )}

      {/* User info indicator */}
      {user && (
        <div className="absolute top-20 left-4 bg-white rounded-lg shadow-lg p-3 z-50">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-xs font-medium text-blue-600">
                {user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}
              </span>
            </div>
            <span className="text-sm text-gray-700">
              {user.displayName || user.email}
            </span>
          </div>
        </div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {showReportForm && (
          <motion.div
            key="report-form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          >
            <EventReportForm
              onSubmit={handleReportSubmit}
              onCancel={() => setShowReportForm(false)}
            />
          </motion.div>
        )}

        {showAuthModal && (
          <AuthModal
            key="auth-modal"
            isOpen={showAuthModal}
            onClose={() => setShowAuthModal(false)}
            onSuccess={handleAuthSuccess}
          />
        )}

        {showRoutePlanner && (
          <RoutePlanner
            key="route-planner"
            onFindRoute={handleFindRoute}
            onClose={() => setShowRoutePlanner(false)}
          />
        )}

        {selectedArticle && (
          <NewsArticleModal 
            key="news-article-modal"
            article={selectedArticle} 
            onClose={() => setSelectedArticle(null)} 
          />
        )}

        {nearbyEvents.length > 0 && (
          <NewsListModal 
            key="news-list-modal"
            events={nearbyEvents} 
            onClose={() => setNearbyEvents([])} 
            onEventClick={handleEventClick}
            safetyPercentage={safetyPercentage}
          />
        )}

        {showAreaAnalysisModal && (
          <AreaAnalysisModal
            isOpen={showAreaAnalysisModal}
            onClose={() => setShowAreaAnalysisModal(false)}
            data={areaAnalysisData}
            isLoading={isAreaAnalysisLoading}
          />
        )}

      </AnimatePresence>
    </div>
  );
}

function App() {
  const [view, setView] = useState<'home' | 'dashboard' | 'api'>('home');

  if (view === 'home') {
    return <HomePage onLaunch={() => setView('dashboard')} onApiDocsClick={() => setView('api')} />;
  }

  if (view === 'api') {
    return <ApiDocsPage onBack={() => setView('home')} />;
  }

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
        <Dashboard /> 
      </motion.div>
    </AnimatePresence>
  );
}

export default App;