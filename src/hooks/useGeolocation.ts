import { useState, useCallback } from 'react';
import type { Location } from '../types/event';

interface GeolocationState {
  location: Location | null;
  isLoading: boolean;
  error: string | null;
}

export const useGeolocation = () => {
  const [state, setState] = useState<GeolocationState>({
    location: null,
    isLoading: false,
    error: null,
  });

  const reverseGeocode = useCallback(
    async (latitude: number, longitude: number): Promise<string> => {
      try {
        // Using OpenStreetMap Nominatim for reverse geocoding (free, no API key needed)
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
          {
            headers: {
              'User-Agent': 'EventCreator/1.0',
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch address');
        }

        const data = await response.json();
        return data.display_name || `${latitude}, ${longitude}`;
      } catch (error) {
        console.error('Reverse geocoding error:', error);
        return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
      }
    },
    []
  );

  const getCurrentLocation = useCallback(async (): Promise<Location | null> => {
    if (!navigator.geolocation) {
      setState({
        location: null,
        isLoading: false,
        error: 'Geolocation is not supported by your browser',
      });
      return null;
    }

    setState({ location: null, isLoading: true, error: null });

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          const formattedAddress = await reverseGeocode(latitude, longitude);

          const location: Location = {
            address: formattedAddress,
            latitude,
            longitude,
            formattedAddress,
          };

          setState({ location, isLoading: false, error: null });
          resolve(location);
        },
        (error) => {
          let errorMessage = 'Failed to get location';

          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location permission denied';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information unavailable';
              break;
            case error.TIMEOUT:
              errorMessage = 'Location request timed out';
              break;
          }

          setState({ location: null, isLoading: false, error: errorMessage });
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  }, [reverseGeocode]);

  const setLocation = useCallback((location: Location) => {
    setState({ location, isLoading: false, error: null });
  }, []);

  const clearLocation = useCallback(() => {
    setState({ location: null, isLoading: false, error: null });
  }, []);

  return {
    ...state,
    getCurrentLocation,
    setLocation,
    clearLocation,
  };
};

