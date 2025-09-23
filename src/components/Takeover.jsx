
import React, { useState, useEffect } from 'react';
import { AlertCircle, Calendar, MapPin, Gauge, FileText } from 'lucide-react';
import { useVehicle } from '../contexts/VehicleContext';

const Takeover = () => {
  const [takeoverData, setTakeoverData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { vehicleData } = useVehicle();

  // Dynamic API URL from environment variables
  const API_BASE_URL = `${import.meta.env.VITE_ERPNEXT_BASE_URL}/api/resource/Vehicle%20Takeover`;

  // Fetch takeover data when vehicle changes
  useEffect(() => {
    const headerVehicleNo = vehicleData?.licenseNo;
    console.log("takeover data for vehicle: " + headerVehicleNo);
    if (headerVehicleNo && headerVehicleNo !== 'N/A') {
      fetchTakeoverData(headerVehicleNo);
    } else {
      setTakeoverData([]);
    }
  }, [vehicleData]);

  // Enhanced fetch function with SID authentication
  const fetchTakeoverData = async (vehicleNo) => {
    setLoading(true);
    setError(null);

    try {
      // Get session data for authentication
      const sessionString = localStorage.getItem('erpnext_session');
      
      if (!sessionString) {
        throw new Error('No session found. Please login again.');
      }
      
      const session = JSON.parse(sessionString);
      console.log('Session data for takeover:', session);

      const filters = JSON.stringify([["license_plate", "=", vehicleNo]]);
      const fields = JSON.stringify([
        "name", 
        "date", 
        "license_plate", 
        "creation", 
        "current_odo_meter",
        "fuel_level"
      ]);

      console.log('🔍 Using header vehicle number:', vehicleNo);

      // Method 1: Using SID as Query Parameter (PRIMARY METHOD) ✅
      if (session.sessionId) {
        try {
          console.log('🔄 Using SID for takeover authentication...');
          
          const apiUrl = `${API_BASE_URL}?filters=${encodeURIComponent(filters)}&fields=${encodeURIComponent(fields)}&order_by=creation%20desc&limit_page_length=10&sid=${session.sessionId}`;
          
          console.log('🔗 Takeover API URL:', apiUrl);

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
            console.log('✅ Success with SID for takeover!', result);
            
            if (result.data && result.data.length > 0) {
              const mappedData = result.data.map(takeover => mapTakeoverData(takeover));
              setTakeoverData(mappedData);
            } else {
              setTakeoverData([]);
            }
            return; // Success, exit function
          } else {
            const errorText = await response.text();
            console.log('❌ SID failed for takeover:', response.status, errorText);
            
            if (response.status === 401 || response.status === 403) {
              throw new Error('Authentication failed. Please login again.');
            }
          }
        } catch (error) {
          console.log('❌ SID error for takeover:', error.message);
          if (error.message.includes('Authentication failed')) {
            throw error; // Re-throw authentication errors
          }
        }
      }

      // Fallback Method 2: API Key:Secret (if SID fails)
      if (session.apiKey && session.apiSecret) {
        try {
          console.log('🔄 Falling back to API Key:Secret for takeover...');
          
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
            console.log('✅ Success with API Key:Secret for takeover!', result);
            
            if (result.data && result.data.length > 0) {
              const mappedData = result.data.map(takeover => mapTakeoverData(takeover));
              setTakeoverData(mappedData);
            } else {
              setTakeoverData([]);
            }
            return; // Success, exit function
          } else {
            const errorText = await response.text();
            console.log('❌ API Key:Secret failed for takeover:', response.status, errorText);
            
            if (response.status === 401 || response.status === 403) {
              throw new Error('Authentication failed. Please login again.');
            }
          }
        } catch (error) {
          console.log('❌ API Key:Secret error for takeover:', error.message);
          if (error.message.includes('Authentication failed')) {
            throw error;
          }
        }
      }

      // Fallback Method 3: Cookies only
      try {
        console.log('🔄 Falling back to cookies only for takeover...');
        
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
          console.log('✅ Success with cookies only for takeover!', result);
          
          if (result.data && result.data.length > 0) {
            const mappedData = result.data.map(takeover => mapTakeoverData(takeover));
            setTakeoverData(mappedData);
          } else {
            setTakeoverData([]);
          }
        } else {
          const errorText = await response.text();
          console.log('❌ Cookies only failed for takeover:', response.status, errorText);
          
          if (response.status === 401 || response.status === 403) {
            throw new Error('Authentication failed. Please login again.');
          }
          
          if (response.status === 404) {
            throw new Error(`No takeover data found for vehicle ${vehicleNo}.`);
          }
          
          throw new Error(`API Error: ${response.status} - ${errorText}`);
        }
      } catch (error) {
        console.log('❌ Cookies only error for takeover:', error.message);
        throw error;
      }

    } catch (err) {
      console.error('❌ Error fetching takeover data:', err);
      setError(err.message);
      
      // Handle authentication errors
      if (err.message.includes('Authentication failed') || 
          err.message.includes('Session expired') || 
          err.message.includes('login again')) {
        
        console.error('🚨 Authentication error detected in takeover');
        localStorage.removeItem('erpnext_session');
        
        // Dispatch custom event for parent components to handle
        window.dispatchEvent(new CustomEvent('auth-expired', { 
          detail: { message: err.message, component: 'Takeover' } 
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  // Enhanced mapping function with better error handling
  const mapTakeoverData = (erpData) => {
    if (!erpData) {
      console.warn('No takeover data provided to mapTakeoverData');
      return null;
    }

    return {
      name: erpData.name || 'N/A',
      date: erpData.date || 'N/A',
      licensePlate: erpData.license_plate || 'N/A',
      creation: erpData.creation || 'N/A',
      currentOdoMeter: erpData.current_odo_meter || '0',
      fuelLevel: erpData.fuel_level || '0'
    };
  };

  // Enhanced format date function
  const formatDate = (dateString) => {
    if (!dateString || dateString === 'N/A') return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      
      return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  // Enhanced format odometer reading
  const formatOdometer = (reading) => {
    if (!reading || reading === 'N/A' || reading === '0') return '0 km';
    try {
      const numReading = parseInt(reading);
      if (isNaN(numReading)) return reading;
      return `${numReading.toLocaleString('en-IN')} km`;
    } catch {
      return reading;
    }
  };

  // Format fuel level function - without percentage sign
  const formatFuelLevel = (fuelLevel) => {
    if (!fuelLevel || fuelLevel === 'N/A' || fuelLevel === '0') return '0';
    try {
      const numLevel = parseFloat(fuelLevel);
      if (isNaN(numLevel)) return fuelLevel;
      
      // If the value is between 0-1, convert to percentage (multiply by 100)
      if (numLevel >= 0 && numLevel <= 1) {
        return (numLevel * 100).toFixed(1);
      }
      // If the value is greater than 1, return as is
      else {
        return numLevel.toFixed(1);
      }
    } catch {
      return fuelLevel;
    }
  };

  // Retry function for failed requests
  const retryFetchTakeover = () => {
    if (vehicleData?.licenseNo && vehicleData.licenseNo !== 'N/A') {
      fetchTakeoverData(vehicleData.licenseNo);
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
              <span className="text-gray-600">Loading takeover information...</span>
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
              {vehicleData ? `${vehicleData.company} ${vehicleData.model} - Takeover Details` : 'Vehicle Takeover Information'}
            </h1>
            {takeoverData.length > 0 && (
              <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                {takeoverData.length} Takeover{takeoverData.length > 1 ? 's' : ''} Found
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
                Please search for a vehicle to view takeover information.
              </p>
            </div>
          )}

          {/* No Takeover Data Message */}
          {vehicleData && takeoverData.length === 0 && !loading && !error && (
            <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-600 text-sm">
                No takeover records found for vehicle <strong>{vehicleData.licenseNo}</strong>.
              </p>
            </div>
          )}
        </div>

        {/* Content - Takeover Table */}
        <div className="px-8 py-6">
          {vehicleData && takeoverData.length > 0 && (
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Takeover Records (Last 10 records)
              </h3>
              
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-300 rounded-lg">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Takeover ID</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Takeover Date</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">License Plate</th>
                      {/* <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Record Created</th> */}
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Odometer Reading</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Fuel Level</th>
                    </tr>
                  </thead>
                  <tbody>
                    {takeoverData.map((takeover, index) => (
                      <tr key={takeover.name || index} className="hover:bg-gray-50 border-b border-gray-200">
                        <td className="px-4 py-3 text-sm text-gray-900">{takeover.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{formatDate(takeover.date)}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{takeover.licensePlate}</td>
                        {/* <td className="px-4 py-3 text-sm text-gray-900">{formatDate(takeover.creation)}</td> */}
                        <td className="px-4 py-3 text-sm text-gray-900">{formatOdometer(takeover.currentOdoMeter)}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{formatFuelLevel(takeover.fuelLevel)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Additional Info */}
              <div className="mt-4 text-sm text-gray-500">
                <p>Showing {takeoverData.length} takeover record{takeoverData.length > 1 ? 's' : ''} for vehicle {vehicleData?.licenseNo}</p>
              </div>
            </div>
          )}

          {/* Enhanced Error Message with Retry */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                  <p className="text-red-600 text-sm">Error loading takeover data: {error}</p>
                </div>
                <button 
                  onClick={retryFetchTakeover}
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

export default Takeover;
