import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Key, Map, BarChart3, Navigation, Shield, AlertTriangle, CheckCircle } from 'lucide-react';

interface ApiDocsPageProps {
  onBack: () => void;
}

const CodeBlock: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <pre className="bg-gray-800 text-white p-4 rounded-lg overflow-x-auto text-sm">
    <code>{children}</code>
  </pre>
);

export const ApiDocsPage: React.FC<ApiDocsPageProps> = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      <header className="bg-white shadow-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Shield className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">City Pulse API Documentation</h1>
          </div>
          <motion.button
            onClick={onBack}
            className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </motion.button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <section id="introduction" className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4 border-b pb-2">Introduction</h2>
            <p className="text-gray-700 leading-relaxed">
              Welcome to the City Pulse API. Our mission is to provide businesses with real-time, actionable urban data to enhance safety, efficiency, and customer experience. This API is perfect for logistics companies, delivery services (like Zomato or Swiggy), ride-sharing apps, and real estate platforms looking to integrate a layer of safety and awareness into their services.
            </p>
          </section>

          <section id="authentication" className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4 border-b pb-2">Authentication</h2>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-start space-x-4">
                <Key className="h-8 w-8 text-yellow-500 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-xl font-semibold mb-2">API Key</h3>
                  <p className="text-gray-700 mb-4">
                    All API requests must be authenticated with an API key. Your key should be included in the `Authorization` header of your requests.
                  </p>
                  <CodeBlock>
                    {'Authorization: Bearer YOUR_API_KEY'}
                  </CodeBlock>
                </div>
              </div>
            </div>
          </section>

          <section id="endpoints" className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4 border-b pb-2">API Endpoints</h2>

            {/* Events Endpoint */}
            <div id="events" className="bg-white p-6 rounded-lg shadow-sm mb-8">
              <div className="flex items-center space-x-3 mb-4">
                <Map className="h-6 w-6 text-blue-500" />
                <h3 className="text-2xl font-semibold">Events</h3>
              </div>
              <p className="text-gray-600 mb-4">Retrieve crime, civic, and traffic events within a specified geographical area.</p>
              
              <div className="mb-4">
                <span className="bg-green-600 text-white text-sm font-bold px-3 py-1 rounded-md">GET</span>
                <span className="ml-3 font-mono text-gray-700">/api/v1/events</span>
              </div>

              <h4 className="font-semibold mb-2">Query Parameters:</h4>
              <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
                <li>`lat` (float, required): Latitude of the center point.</li>
                <li>`lng` (float, required): Longitude of the center point.</li>
                <li>`radius` (integer, required): Radius in kilometers.</li>
                <li>`category` (string, optional): Filter by 'crime', 'civic', or 'traffic'.</li>
              </ul>

              <h4 className="font-semibold mb-2">Example Response:</h4>
              <CodeBlock>
{`{
  "data": [
    {
      "id": "crime-123",
      "title": "Robbery reported near Hitec City",
      "category": "crime",
      "severity": "high",
      "location": {
        "name": "Hitec City",
        "coordinates": { "lat": 17.448, "lng": 78.38 }
      },
      "timestamp": "2023-10-27T10:00:00Z",
      "rating": 5
    }
  ]
}`}
              </CodeBlock>
            </div>

            {/* Route Hazard Analysis Endpoint */}
            <div id="route-analysis" className="bg-white p-6 rounded-lg shadow-sm mb-8">
              <div className="flex items-center space-x-3 mb-4">
                <AlertTriangle className="h-6 w-6 text-red-500" />
                <h3 className="text-2xl font-semibold">Route Hazard Analysis</h3>
              </div>
              <p className="text-gray-600 mb-4">Submit a route polyline to get a detailed analysis of potential hazards (crime, traffic, etc.) along the path.</p>
              
              <div className="mb-4">
                <span className="bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded-md">POST</span>
                <span className="ml-3 font-mono text-gray-700">/api/v1/routes/analyze</span>
              </div>

              <h4 className="font-semibold mb-2">Request Body:</h4>
              <CodeBlock>
{`{
  "polyline": "encoded_polyline_string"
}`}
              </CodeBlock>

              <h4 className="font-semibold mt-4 mb-2">Example Response:</h4>
              <CodeBlock>
{`{
  "route_safety_score": 78,
  "hazard_count": 3,
  "hazards": [
    {
      "event_id": "crime-456",
      "title": "Chain snatching incident",
      "category": "crime",
      "severity": "medium",
      "location": { "lat": 17.431, "lng": 78.410 }
    },
    {
      "event_id": "traffic-789",
      "title": "Major traffic jam due to waterlogging",
      "category": "traffic",
      "severity": "high",
      "location": { "lat": 17.435, "lng": 78.421 }
    }
  ],
  "summary": "Route is mostly clear but has one high-severity traffic jam and one medium-severity crime event."
}`}
              </CodeBlock>
            </div>

            {/* Safest Route Endpoint */}
            <div id="safest-route" className="bg-white p-6 rounded-lg shadow-sm mb-8">
              <div className="flex items-center space-x-3 mb-4">
                <Navigation className="h-6 w-6 text-green-500" />
                <h3 className="text-2xl font-semibold">Safest Route</h3>
              </div>
              <p className="text-gray-600 mb-4">Calculate and compare the fastest route with the safest alternative, based on real-time event data.</p>
              
              <div className="mb-4">
                <span className="bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded-md">POST</span>
                <span className="ml-3 font-mono text-gray-700">/api/v1/routes/safest</span>
              </div>

              <h4 className="font-semibold mb-2">Request Body:</h4>
              <CodeBlock>
{`{
  "start": { "lat": 17.4943, "lng": 78.3955 },
  "end": { "lat": 17.315, "lng": 78.400 }
}`}
              </CodeBlock>

              <h4 className="font-semibold mt-4 mb-2">Example Response:</h4>
              <CodeBlock>
{`{
  "fastest_route": {
    "polyline": "encoded_polyline_string_1",
    "duration_minutes": 25,
    "safety_score": 65
  },
  "safest_route": {
    "polyline": "encoded_polyline_string_2",
    "duration_minutes": 32,
    "safety_score": 92
  }
}`}
              </CodeBlock>
            </div>

            {/* Sentiment Endpoint */}
            <div id="sentiment" className="bg-white p-6 rounded-lg shadow-sm mb-8">
              <div className="flex items-center space-x-3 mb-4">
                <BarChart3 className="h-6 w-6 text-purple-500" />
                <h3 className="text-2xl font-semibold">Area Sentiment</h3>
              </div>
              <p className="text-gray-600 mb-4">Get the aggregated public sentiment for a specific area.</p>
              
              <div className="mb-4">
                <span className="bg-green-600 text-white text-sm font-bold px-3 py-1 rounded-md">GET</span>
                <span className="ml-3 font-mono text-gray-700">/api/v1/sentiment</span>
              </div>

              <h4 className="font-semibold mb-2">Query Parameters:</h4>
              <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
                <li>`lat` (float, required): Latitude of the center point.</li>
                <li>`lng` (float, required): Longitude of the center point.</li>
                <li>`radius` (integer, required): Radius in kilometers.</li>
              </ul>

              <h4 className="font-semibold mb-2">Example Response:</h4>
              <CodeBlock>
{`{
  "area_name": "Gachibowli",
  "sentiment": {
    "score": -0.6,
    "classification": "negative",
    "confidence": 0.92
  },
  "trending_keywords": ["traffic", "construction", "delays"],
  "mood_summary": "High frustration due to heavy traffic and ongoing construction."
}`}
              </CodeBlock>
            </div>

            {/* Area Safety Score Endpoint */}
            <div id="safety-score" className="bg-white p-6 rounded-lg shadow-sm mb-8">
              <div className="flex items-center space-x-3 mb-4">
                <CheckCircle className="h-6 w-6 text-teal-500" />
                <h3 className="text-2xl font-semibold">Area Safety Score</h3>
              </div>
              <p className="text-gray-600 mb-4">Get a real-time safety score for a specific geographic point.</p>
              
              <div className="mb-4">
                <span className="bg-green-600 text-white text-sm font-bold px-3 py-1 rounded-md">GET</span>
                <span className="ml-3 font-mono text-gray-700">/api/v1/safety-score</span>
              </div>

              <h4 className="font-semibold mb-2">Query Parameters:</h4>
              <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
                <li>`lat` (float, required): Latitude of the point.</li>
                <li>`lng` (float, required): Longitude of the point.</li>
              </ul>

              <h4 className="font-semibold mb-2">Example Response:</h4>
              <CodeBlock>
{`{
  "safety_score": 88,
  "assessment": "Good",
  "contributing_factors": {
    "recent_crime_events": 2,
    "recent_traffic_incidents": 5,
    "positive_sentiment_score": 0.65
  }
}`}
              </CodeBlock>
            </div>

          </section>
        </motion.div>
      </main>
    </div>
  );
};

export default ApiDocsPage;