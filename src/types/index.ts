export interface EventData {
  id: string;
  title: string;
  description: string;
  url: string;
  new_category: string;
  location_name: string;
  coordinates: {
    lat: number;
    lon: number;
  };
  rating: number;
}

export interface CityEvent {
  id: string;
  title: string;
  description: string;
  category: 'traffic' | 'civic' | 'celebration';
  severity: 'low' | 'medium' | 'high';
  location: {
    name: string;
    coordinates: { lat: number; lng: number };
  };
  timestamp: Date;
  status: 'active' | 'resolved' | 'monitoring';
  rating: number;
}

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  updatedOn: string;
  image: string;
  caption: string;
  tags: string[];
  description: string;
  url: string;
}