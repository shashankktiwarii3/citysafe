import { CityEvent, EventData } from '../types';
import crimeData from '../../crime_with_locations.json';
import civicData from '../../civic_with_locations.json';

const EVENTS_KEY = 'cityPulseEvents';
const USER_KEY = 'cityPulseUser';

// Function to get events from localStorage
export const getEvents = (): CityEvent[] => {
  const eventsJson = localStorage.getItem(EVENTS_KEY);
  if (eventsJson) {
    const events = JSON.parse(eventsJson);
    return events.map((event: any) => ({
      ...event,
      timestamp: new Date(event.timestamp),
    }));
  }
  return [];
};

// Function to store events in localStorage
export const storeEvents = (events: CityEvent[]) => {
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
};

// Initialize localStorage with data from JSON files
export const initLocalStorage = () => {
  const events = getEvents();
  if (events.length === 0) {
    const allEvents: EventData[] = [...crimeData, ...civicData];
    const formattedEvents: CityEvent[] = allEvents.map(event => ({
      id: event.id,
      title: event.title,
      description: event.description,
      category: event.new_category.toLowerCase() as 'traffic' | 'civic' | 'celebration',
      severity: 'low', // Default value
      location: {
        name: event.location_name,
        coordinates: { lat: event.coordinates.lat, lng: event.coordinates.lon }
      },
      timestamp: new Date(), // Default value
      status: 'active' // Default value
    }));
    storeEvents(formattedEvents);
  }
};

// Mock authentication functions
export const getAuth = () => {
  const userJson = localStorage.getItem(USER_KEY);
  return userJson ? JSON.parse(userJson) : null;
};

export const login = (user: any) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const logout = () => {
  localStorage.removeItem(USER_KEY);
};

export const addEvent = (event: Omit<CityEvent, 'id'>): string => {
  const events = getEvents();
  const newEvent = {
    ...event,
    id: new Date().toISOString(), // Generate a unique ID
  };
  const updatedEvents = [newEvent, ...events];
  storeEvents(updatedEvents);
  return newEvent.id;
};