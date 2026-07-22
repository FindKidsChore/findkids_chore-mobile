import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

export const useLiveLocation = (isSharing: boolean, emitLocation: (lat: number, lng: number) => void) => {
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [currentLocation, setCurrentLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let locationSubscription: Location.LocationSubscription | null = null;

    const startTracking = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setErrorMsg('Permission to access location was denied');
          setHasPermission(false);
          return;
        }
        setHasPermission(true);

        // Get initial location
        const initialLocation = await Location.getCurrentPositionAsync({});
        setCurrentLocation(initialLocation);
        if (isSharing) {
          emitLocation(initialLocation.coords.latitude, initialLocation.coords.longitude);
        }

        // Start watching position
        locationSubscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            distanceInterval: 10, // Update every 10 meters
            timeInterval: 10000, // Update every 10 seconds
          },
          (location) => {
            setCurrentLocation(location);
            if (isSharing) {
              emitLocation(location.coords.latitude, location.coords.longitude);
            }
          }
        );
      } catch (err) {
        console.error('Error tracking location:', err);
        setErrorMsg('Failed to start location tracking');
      }
    };

    startTracking();

    return () => {
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, [isSharing, emitLocation]);

  return {
    hasPermission,
    currentLocation,
    errorMsg,
  };
};
