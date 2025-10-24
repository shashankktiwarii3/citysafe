
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L, { LatLngExpression, LatLngBoundsExpression, Children } from 'leaflet';
import { useEffect } from 'react';

interface LeafletMapProps {
  center: LatLngExpression;
  zoom: number;
  markers: { position: LatLngExpression; popupContent: string; rating: number; id: string }[];
  originalRoute?: [number, number][];
  safestRoute?: [number, number][];
  routeBounds?: LatLngBoundsExpression;
  onMarkerClick: (lat: number, lng: number) => void;
  onMapDoubleClick: (lat: number, lng: number) => void;
  children?: React.ReactNode;
}

const getColor = (rating: number) => {
  if (rating >= 5) return '#d50000'; // red
  if (rating >= 4) return '#f57c00'; // orange
  if (rating >= 3) return '#ffeb3b'; // yellow
  if (rating >= 2) return '#7cb342'; // light green
  return '#4caf50'; // green
};

const getIcon = (rating: number) => {
  const color = getColor(rating);
  let animationStyle = '';

  if (rating >= 5) {
    animationStyle = `animation: blink-animation 0.8s infinite;`;
  } else if (rating >= 4) {
    animationStyle = `animation: blink-animation 1.5s infinite;`;
  } else if (rating >= 3) {
    animationStyle = `animation: blink-animation 2.5s infinite;`;
  }

  return L.divIcon({
    className: 'custom-div-icon',
    html: `<svg width="24" height="24" viewBox="0 0 24 24" class="marker-svg">
             <circle 
               cx="12" 
               cy="12" 
               r="8" 
               fill="${color}" 
               style="${animationStyle}"
             />
           </svg>`,
    iconSize: [24, 24], // The size of the icon
    iconAnchor: [12, 12], // Point of the icon which will correspond to marker's location
    popupAnchor: [0, -12] // Point from which the popup should open relative to the iconAnchor
  });
};

const MapEventsController = ({ 
  routeBounds, 
  onDoubleClick 
}: { 
  routeBounds?: LatLngBoundsExpression,
  onDoubleClick: (lat: number, lng: number) => void;
}) => {
  const map = useMap();
  useEffect(() => {
    if (routeBounds) {
      map.fitBounds(routeBounds);
    }
  }, [routeBounds, map]);

  map.on('dblclick', (e) => onDoubleClick(e.latlng.lat, e.latlng.lng));

  return null;
};

const Legend = () => {
  const grades = [1, 2, 3, 4, 5];
  const labels = ['Low', '', '', '', 'High'];
  const routeColors = [
    { color: 'blue', label: 'Fastest Route' },
    { color: 'green', label: 'Safest Route' },
  ];

  return (
    <div className="leaflet-top leaflet-right leaflet-middle">
      <div className="legend bg-white p-2 rounded-md shadow-lg">
        <div className="flex items-center mb-1">
          <h4 className="font-bold text-sm">Event Rating</h4>
        </div>
        <div className="flex flex-col">
          {grades.map((grade, index) => (
            <div key={grade} className="flex items-center">
              <i style={{ background: getColor(grade), width: '18px', height: '18px', marginRight: '5px' }}></i>
              <span className="text-xs">{labels[index]}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col mt-2 pt-2 border-t">
          {routeColors.map(({ color, label }) => (
            <div key={label} className="flex items-center">
              <i style={{ background: color, width: '18px', height: '18px', marginRight: '5px' }}></i>
              <span className="text-xs">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const LeafletMap = ({ center, zoom, markers, originalRoute, safestRoute, routeBounds, onMarkerClick, onMapDoubleClick, children }: LeafletMapProps) => {
  return (
    <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%', zIndex: 40 }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {markers.map((marker, idx) => (
        <Marker 
          key={idx} 
          position={marker.position} 
          icon={getIcon(marker.rating)}
          eventHandlers={{
            click: () => {
              if (Array.isArray(marker.position)) {
                onMarkerClick(marker.position[0], marker.position[1]);
              }
            },
          }}
        >
          <Popup>{marker.popupContent}</Popup>
        </Marker>
      ))}
      {originalRoute && <Polyline positions={originalRoute} color="blue" weight={5} opacity={0.7} />}
      {safestRoute && <Polyline positions={safestRoute} color="green" weight={5} opacity={0.9} dashArray="10, 5" />}
      <MapEventsController routeBounds={routeBounds} onDoubleClick={onMapDoubleClick} />
      {children}
      <Legend />
    </MapContainer>
  );
};

export default LeafletMap;
