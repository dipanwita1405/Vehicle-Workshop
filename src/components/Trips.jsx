
import React, { useState, useEffect } from 'react';
import { AlertCircle, Calendar, MapPin, Gauge, FileText, Navigation } from 'lucide-react';
import { useVehicle } from '../contexts/VehicleContext';

const Trips = () => {
  const [tripData, setTripData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { vehicleData } = useVehicle();

  // Dynamic API URL from environment variables
  const API_BASE_URL = `${import.meta.env.VITE_ERPNEXT_BASE_URL}/api/resource/Vehicle%20Log`;

  // Fetch trip data when vehicle changes
  useEffect(() => {
    const headerVehicleNo = vehicleData?.licenseNo;
    console.log("trip data" + headerVehicleNo);
    if (headerVehicleNo && headerVehicleNo !== 'N/A') {
      fetchTripData(headerVehicleNo);
    } else {
      setTripData([]);
    }
  }, [vehicleData]);

  // Enhanced fetch function with SID authentication
  const fetchTripData = async (vehicleNo) => {
    setLoading(true);
    setError(null);

    try {
      // Get session data for authentication
      const sessionString = localStorage.getItem('erpnext_session');
      
      if (!sessionString) {
        throw new Error('No session found. Please login again.');
      }
      
      const session = JSON.parse(sessionString);
      console.log('Session data for trips:', session);

      const filters = JSON.stringify([["vehicle", "=", vehicleNo]]);
      const fields = JSON.stringify([
        "name", 
        "source", 
        "destination", 
        "purpose_of_travel", 
        "trip_requested_by",
        "driver_name",
        "trip_start_time", 
        "trip_end_time"
      ]);

      console.log('🔍 Using header vehicle number:', vehicleNo);

      // Method 1: Using SID as Query Parameter (PRIMARY METHOD) ✅
      if (session.sessionId) {
        try {
          console.log('🔄 Using SID for trips authentication...');
          
          const apiUrl = `${API_BASE_URL}?filters=${encodeURIComponent(filters)}&fields=${encodeURIComponent(fields)}&order_by=creation%20desc&limit_page_length=10&sid=${session.sessionId}`;
          
          console.log('🔗 Vehicle Log API URL:', apiUrl);

          const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            },
            credentials: 'include'
          });

          console.log('SID Response status:', response.status);

          if (response.ok) {
            const result = await response.json();
            console.log('✅ Success with SID for trips!', result);
            
            if (result.data && result.data.length > 0) {
              const mappedData = result.data.map(trip => mapTripData(trip));
              setTripData(mappedData);
            } else {
              setTripData([]);
            }
            return; // Success, exit function
          } else {
            const errorText = await response.text();
            console.log('❌ SID failed for trips:', response.status, errorText);
            
            if (response.status === 401 || response.status === 403) {
              throw new Error('Authentication failed. Please login again.');
            }
          }
        } catch (error) {
          console.log('❌ SID error for trips:', error.message);
          if (error.message.includes('Authentication failed')) {
            throw error; // Re-throw authentication errors
          }
        }
      }

      // Fallback Method 2: API Key:Secret (if SID fails)
      if (session.apiKey && session.apiSecret) {
        try {
          console.log('🔄 Falling back to API Key:Secret for trips...');
          
          const apiUrl = `${API_BASE_URL}?filters=${encodeURIComponent(filters)}&fields=${encodeURIComponent(fields)}&order_by=creation%20desc&limit_page_length=10`;

          const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
              'Authorization': `token ${session.apiKey}:${session.apiSecret}`,
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            },
            credentials: 'include'
          });

          if (response.ok) {
            const result = await response.json();
            console.log('✅ Success with API Key:Secret for trips!', result);
            
            if (result.data && result.data.length > 0) {
              const mappedData = result.data.map(trip => mapTripData(trip));
              setTripData(mappedData);
            } else {
              setTripData([]);
            }
            return; // Success, exit function
          } else {
            const errorText = await response.text();
            console.log('❌ API Key:Secret failed for trips:', response.status, errorText);
            
            if (response.status === 401 || response.status === 403) {
              throw new Error('Authentication failed. Please login again.');
            }
          }
        } catch (error) {
          console.log('❌ API Key:Secret error for trips:', error.message);
          if (error.message.includes('Authentication failed')) {
            throw error;
          }
        }
      }

      // Fallback Method 3: Cookies only
      try {
        console.log('🔄 Falling back to cookies only for trips...');
        
        const apiUrl = `${API_BASE_URL}?filters=${encodeURIComponent(filters)}&fields=${encodeURIComponent(fields)}&order_by=creation%20desc&limit_page_length=10`;

        const response = await fetch(apiUrl, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          credentials: 'include'
        });

        if (response.ok) {
          const result = await response.json();
          console.log('✅ Success with cookies only for trips!', result);
          
          if (result.data && result.data.length > 0) {
            const mappedData = result.data.map(trip => mapTripData(trip));
            setTripData(mappedData);
          } else {
            setTripData([]);
          }
        } else {
          const errorText = await response.text();
          console.log('❌ Cookies only failed for trips:', response.status, errorText);
          
          if (response.status === 401 || response.status === 403) {
            throw new Error('Authentication failed. Please login again.');
          }
          
          if (response.status === 404) {
            throw new Error(`No trip data found for vehicle ${vehicleNo}.`);
          }
          
          throw new Error(`API Error: ${response.status} - ${errorText}`);
        }
      } catch (error) {
        console.log('❌ Cookies only error for trips:', error.message);
        throw error;
      }

    } catch (err) {
      console.error('❌ Error fetching trip data:', err);
      setError(err.message);
      
      // Handle authentication errors
      if (err.message.includes('Authentication failed') || 
          err.message.includes('Session expired') || 
          err.message.includes('login again')) {
        
        console.error('🚨 Authentication error detected in trips');
        localStorage.removeItem('erpnext_session');
        
        // Dispatch custom event for parent components to handle
        window.dispatchEvent(new CustomEvent('auth-expired', { 
          detail: { message: err.message, component: 'Trips' } 
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  // Enhanced mapping function with better error handling
  const mapTripData = (erpData) => {
    if (!erpData) {
      console.warn('No trip data provided to mapTripData');
      return null;
    }

    return {
      name: erpData.name || 'N/A',
      source: erpData.source || 'N/A',
      destination: erpData.destination || 'N/A',
      // purposeOfTravel: erpData.purpose_of_travel || 'N/A',
      driver_name:erpData.driver_name ||'N/A',
      trip_requested_by:erpData.trip_requested_by ||'N/A',
      tripStartTime: erpData.trip_start_time || 'N/A',
      tripEndTime: erpData.trip_end_time || 'N/A'
    };
  };

  // Enhanced format date and time function
  const formatDateTime = (dateTimeString) => {
    if (!dateTimeString || dateTimeString === 'N/A') return 'N/A';
    try {
      const date = new Date(dateTimeString);
      if (isNaN(date.getTime())) return dateTimeString;
      
      return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateTimeString;
    }
  };

  // Enhanced trip duration calculation
  const calculateTripDuration = (startTime, endTime) => {
    if (!startTime || !endTime || startTime === 'N/A' || endTime === 'N/A') return 'N/A';
    try {
      const start = new Date(startTime);
      const end = new Date(endTime);
      
      if (isNaN(start.getTime()) || isNaN(end.getTime())) return 'N/A';
      
      const durationMs = end.getTime() - start.getTime();
      
      if (durationMs < 0) return 'Invalid';
      
      const hours = Math.floor(durationMs / (1000 * 60 * 60));
      const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
      
      if (hours === 0 && minutes === 0) return '< 1m';
      if (hours === 0) return `${minutes}m`;
      
      return `${hours}h ${minutes}m`;
    } catch {
      return 'N/A';
    }
  };

  // Retry function for failed requests
  const retryFetchTrips = () => {
    if (vehicleData?.licenseNo && vehicleData.licenseNo !== 'N/A') {
      fetchTripData(vehicleData.licenseNo);
    }
  };

  // Loading state with enhanced UI
  if (loading) {
    return (
      <section className="bg-gray-50 py-8 px-4 min-h-screen font-sans">
        <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-8 py-8">
            <div className="flex items-center justify-center py-12">
              <div className="inline-flex items-center justify-center w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mr-4"></div>
              <span className="text-gray-600">Loading trip information...</span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-gray-50 py-8 px-4 min-h-screen font-sans">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
        
        {/* Header */}
        <div className="px-8 pt-8 pb-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-semibold text-gray-900">
              {vehicleData ? `${vehicleData.company} ${vehicleData.model} - Trip Details` : 'Vehicle Trip Information'}
            </h1>
            {tripData.length > 0 && (
              <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                {tripData.length} Trip{tripData.length > 1 ? 's' : ''} Found
              </span>
            )}
          </div>

          {/* Vehicle Info Badge */}
          {/* {vehicleData && (
            <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-blue-700 text-sm">
                <strong>Vehicle:</strong> {vehicleData.licenseNo} | 
                <strong className="ml-2">Fleet No:</strong> {vehicleData.fleetNo}
              </p>
            </div>
          )} */}

          {/* No Vehicle Selected Message */}
          {!vehicleData && !loading && (
            <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-600 text-sm">
                Please search for a vehicle to view trip information.
              </p>
            </div>
          )}

          {/* No Trip Data Message */}
          {vehicleData && tripData.length === 0 && !loading && !error && (
            <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-600 text-sm">
                No trip records found for vehicle <strong>{vehicleData.licenseNo}</strong>.
              </p>
            </div>
          )}
        </div>

        {/* Content - Trip Table */}
        <div className="px-8 py-6">
          {vehicleData && tripData.length > 0 && (
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Navigation className="w-5 h-5 mr-2" />
                Trip Records (Last 10 trips)
              </h3>
              
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-300 rounded-lg">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Trip ID</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Source</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Destination</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Driver Name</th>
                       <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Trip_requested_by</th>
                      {/* <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Purpose of Travel</th> */}
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Trip Start Time</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Trip End Time</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tripData.map((trip, index) => (
                      <tr key={trip.name || index} className="hover:bg-gray-50 border-b border-gray-200">
                        <td className="px-4 py-3 text-sm text-gray-900">{trip.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{trip.source}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{trip.destination}</td>
                       <td className="px-4 py-3 text-sm text-gray-900">{trip.driver_name}</td>
                        {/* <td className="px-4 py-3 text-sm text-gray-900">{trip.purposeOfTravel}</td> */}
                        <td className="px-4 py-3 text-sm text-gray-900">{trip.trip_requested_by}</td>

                        <td className="px-4 py-3 text-sm text-gray-900">{formatDateTime(trip.tripStartTime)}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{formatDateTime(trip.tripEndTime)}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {calculateTripDuration(trip.tripStartTime, trip.tripEndTime)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Enhanced Error Message with Retry */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                  <p className="text-red-600 text-sm">Error loading trip data: {error}</p>
                </div>
                <button 
                  onClick={retryFetchTrips}
                  className="px-3 py-1 bg-red-100 text-red-700 text-sm rounded hover:bg-red-200 transition-colors duration-200"
                >
                  Retry
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Trips;
