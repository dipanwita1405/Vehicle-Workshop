
import { createContext, useContext, useState, useCallback } from 'react';
import { fetchVehicleData, mapVehicleData, validateVehicleNumber, formatVehicleNumber } from '../services/vehicleApi';

const VehicleContext = createContext();

export const useVehicle = () => {
  const context = useContext(VehicleContext);
  if (!context) {
    throw new Error('useVehicle must be used within a VehicleProvider');
  }
  return context;
};

export const VehicleProvider = ({ children }) => {
  const [vehicleData, setVehicleData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastSearchedVehicle, setLastSearchedVehicle] = useState('');
  const [vehicleCache, setVehicleCache] = useState(new Map());

  // Enhanced search function with validation and caching
  const searchVehicle = useCallback(async (vehicleNumber) => {
    // Input validation
    if (!vehicleNumber?.trim()) {
      setError('Vehicle number is required');
      return;
    }

    if (!validateVehicleNumber(vehicleNumber)) {
      setError('Please enter a valid vehicle number');
      return;
    }

    const formattedVehicleNumber = formatVehicleNumber(vehicleNumber);
    
    // Prevent duplicate searches
    if (loading || lastSearchedVehicle === formattedVehicleNumber) {
      console.log('Duplicate search prevented');
      return;
    }

    // Check cache first
    if (vehicleCache.has(formattedVehicleNumber)) {
      console.log('Loading vehicle data from cache...');
      setVehicleData(vehicleCache.get(formattedVehicleNumber));
      setLastSearchedVehicle(formattedVehicleNumber);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    setLastSearchedVehicle(formattedVehicleNumber);
    
    try {
      console.log(`🔍 Searching for vehicle: ${formattedVehicleNumber}`);
      
      const rawData = await fetchVehicleData(formattedVehicleNumber);
      
      if (!rawData) {
        throw new Error(`Vehicle ${formattedVehicleNumber} not found`);
      }
      
      const mappedData = mapVehicleData(rawData);
      
      if (!mappedData) {
        throw new Error('Failed to process vehicle data');
      }

      // Cache the successful result
      setVehicleCache(prev => new Map(prev.set(formattedVehicleNumber, mappedData)));
      setVehicleData(mappedData);
      
      console.log('✅ Vehicle data loaded successfully:', mappedData);
      
    } catch (err) {
      console.error('❌ Vehicle search error:', err);
      setError(err.message);
      setVehicleData(null);
      
      // Handle authentication errors
      if (err.message.includes('Authentication failed') || 
          err.message.includes('Session expired') || 
          err.message.includes('login again')) {
        
        console.error('🚨 Authentication error detected - user should be logged out');
        
        // Clear session data
        localStorage.removeItem('erpnext_session');
        
        // You can emit a custom event or use a callback to trigger logout
        // For now, we'll just set a specific error message
        setError('Your session has expired. Please login again.');
        
        // Optional: Dispatch custom event for parent components to handle
        window.dispatchEvent(new CustomEvent('auth-expired', { 
          detail: { message: err.message } 
        }));
      }
    } finally {
      setLoading(false);
    }
  }, [loading, lastSearchedVehicle, vehicleCache]);

  // Clear vehicle data and reset state
  const clearVehicleData = useCallback(() => {
    setVehicleData(null);
    setError(null);
    setLastSearchedVehicle('');
  }, []);

  // Clear cache (useful for refresh functionality)
  const clearCache = useCallback(() => {
    setVehicleCache(new Map());
    console.log('Vehicle cache cleared');
  }, []);

  // Retry last search (useful for error recovery)
  const retryLastSearch = useCallback(async () => {
    if (lastSearchedVehicle) {
      // Remove from cache to force fresh fetch
      setVehicleCache(prev => {
        const newCache = new Map(prev);
        newCache.delete(lastSearchedVehicle);
        return newCache;
      });
      
      setLastSearchedVehicle(''); // Reset to allow re-search
      await searchVehicle(lastSearchedVehicle);
    }
  }, [lastSearchedVehicle, searchVehicle]);

  // Get cached vehicle data (useful for offline scenarios)
  const getCachedVehicle = useCallback((vehicleNumber) => {
    const formattedNumber = formatVehicleNumber(vehicleNumber);
    return vehicleCache.get(formattedNumber) || null;
  }, [vehicleCache]);

  const contextValue = {
    // State
    vehicleData,
    loading,
    error,
    lastSearchedVehicle,
    
    // Actions
    searchVehicle,
    clearVehicleData,
    clearCache,
    retryLastSearch,
    getCachedVehicle,
    
    // Utilities
    isVehicleValid: validateVehicleNumber,
    formatVehicle: formatVehicleNumber,
    
    // Cache info (for debugging)
    cacheSize: vehicleCache.size,
    cachedVehicles: Array.from(vehicleCache.keys())
  };

  return (
    <VehicleContext.Provider value={contextValue}>
      {children}
    </VehicleContext.Provider>
  );
};


export { VehicleContext };



