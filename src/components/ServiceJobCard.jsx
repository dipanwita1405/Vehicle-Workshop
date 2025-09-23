
import React, { useState, useEffect } from 'react';
import { AlertCircle, Calendar, MapPin, Gauge, FileText, Wrench } from 'lucide-react';
import { useVehicle } from '../contexts/VehicleContext';

const ServiceJobCard = () => {
  const [serviceJobCardData, setServiceJobCardData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { vehicleData } = useVehicle();

  // Dynamic API URL from environment variables
  const API_BASE_URL = `${import.meta.env.VITE_ERPNEXT_BASE_URL}/api/resource/Vehicle%20Service%20Job%20Card`;

  // Fetch service job card data when vehicle changes
  useEffect(() => {
    const headerVehicleNo = vehicleData?.licenseNo;
    console.log("service job card data for vehicle: " + headerVehicleNo);
    if (headerVehicleNo && headerVehicleNo !== 'N/A') {
      fetchServiceJobCardData(headerVehicleNo);
    } else {
      setServiceJobCardData([]);
    }
  }, [vehicleData]);

  // Enhanced fetch function with SID authentication
  const fetchServiceJobCardData = async (vehicleNo) => {
    setLoading(true);
    setError(null);

    try {
      // Get session data for authentication
      const sessionString = localStorage.getItem('erpnext_session');
      
      if (!sessionString) {
        throw new Error('No session found. Please login again.');
      }
      
      const session = JSON.parse(sessionString);
      console.log('Session data for service job card:', session);

      const filters = JSON.stringify([["vehicle_registration_number", "=", vehicleNo]]);
      const fields = JSON.stringify([
        "name", 
        "date",
        "document_status",
        "vehicle_quotation_no", 
        "km_reading",
        "customer"
      ]);

      console.log('🔍 Using header vehicle number:', vehicleNo);

      // Method 1: Using SID as Query Parameter (PRIMARY METHOD) ✅
      if (session.sessionId) {
        try {
          console.log('🔄 Using SID for service job card authentication...');
          
          const apiUrl = `${API_BASE_URL}?filters=${encodeURIComponent(filters)}&fields=${encodeURIComponent(fields)}&order_by=creation%20desc&limit_page_length=10&sid=${session.sessionId}`;
          
          console.log('🔗 Vehicle Service Job Card API URL:', apiUrl);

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
            console.log('✅ Success with SID for service job card!', result);
            
            if (result.data && result.data.length > 0) {
              const mappedData = result.data.map(serviceJobCard => mapServiceJobCardData(serviceJobCard));
              setServiceJobCardData(mappedData);
            } else {
              setServiceJobCardData([]);
            }
            return; // Success, exit function
          } else {
            const errorText = await response.text();
            console.log('❌ SID failed for service job card:', response.status, errorText);
            
            if (response.status === 401 || response.status === 403) {
              throw new Error('Authentication failed. Please login again.');
            }
          }
        } catch (error) {
          console.log('❌ SID error for service job card:', error.message);
          if (error.message.includes('Authentication failed')) {
            throw error; // Re-throw authentication errors
          }
        }
      }

      // Fallback Method 2: API Key:Secret (if SID fails)
      if (session.apiKey && session.apiSecret) {
        try {
          console.log('🔄 Falling back to API Key:Secret for service job card...');
          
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
            console.log('✅ Success with API Key:Secret for service job card!', result);
            
            if (result.data && result.data.length > 0) {
              const mappedData = result.data.map(serviceJobCard => mapServiceJobCardData(serviceJobCard));
              setServiceJobCardData(mappedData);
            } else {
              setServiceJobCardData([]);
            }
            return; // Success, exit function
          } else {
            const errorText = await response.text();
            console.log('❌ API Key:Secret failed for service job card:', response.status, errorText);
            
            if (response.status === 401 || response.status === 403) {
              throw new Error('Authentication failed. Please login again.');
            }
          }
        } catch (error) {
          console.log('❌ API Key:Secret error for service job card:', error.message);
          if (error.message.includes('Authentication failed')) {
            throw error;
          }
        }
      }

      // Fallback Method 3: Cookies only
      try {
        console.log('🔄 Falling back to cookies only for service job card...');
        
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
          console.log('✅ Success with cookies only for service job card!', result);
          
          if (result.data && result.data.length > 0) {
            const mappedData = result.data.map(serviceJobCard => mapServiceJobCardData(serviceJobCard));
            setServiceJobCardData(mappedData);
          } else {
            setServiceJobCardData([]);
          }
        } else {
          const errorText = await response.text();
          console.log('❌ Cookies only failed for service job card:', response.status, errorText);
          
          if (response.status === 401 || response.status === 403) {
            throw new Error('Authentication failed. Please login again.');
          }
          
          if (response.status === 404) {
            throw new Error(`No service job card data found for vehicle ${vehicleNo}.`);
          }
          
          throw new Error(`API Error: ${response.status} - ${errorText}`);
        }
      } catch (error) {
        console.log('❌ Cookies only error for service job card:', error.message);
        throw error;
      }

    } catch (err) {
      console.error('❌ Error fetching service job card data:', err);
      setError(err.message);
      
      // Handle authentication errors
      if (err.message.includes('Authentication failed') || 
          err.message.includes('Session expired') || 
          err.message.includes('login again')) {
        
        console.error('🚨 Authentication error detected in service job card');
        localStorage.removeItem('erpnext_session');
        
        // Dispatch custom event for parent components to handle
        window.dispatchEvent(new CustomEvent('auth-expired', { 
          detail: { message: err.message, component: 'ServiceJobCard' } 
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  // Enhanced mapping function with better error handling
  const mapServiceJobCardData = (erpData) => {
    if (!erpData) {
      console.warn('No service job card data provided to mapServiceJobCardData');
      return null;
    }

    return {
      name: erpData.name || 'N/A',
      date: erpData.date || 'N/A',
      documentStatus: erpData.document_status || 'N/A',
      vehicleQuotationNo: erpData.vehicle_quotation_no || 'N/A',
      kmReading: erpData.km_reading || '0',
      customer: erpData.customer || 'N/A'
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

  // Enhanced format KM reading
  const formatKmReading = (reading) => {
    if (!reading || reading === 'N/A' || reading === '0') return '0 km';
    try {
      const numReading = parseInt(reading);
      if (isNaN(numReading)) return reading;
      return `${numReading.toLocaleString('en-IN')} km`;
    } catch {
      return reading;
    }
  };

  // Get status badge color
  const getStatusBadgeColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'submitted':
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'draft':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'in progress':
      case 'working':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Retry function for failed requests
  const retryFetchServiceJobCard = () => {
    if (vehicleData?.licenseNo && vehicleData.licenseNo !== 'N/A') {
      fetchServiceJobCardData(vehicleData.licenseNo);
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
              <span className="text-gray-600">Loading service job card information...</span>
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
              {vehicleData ? `${vehicleData.company} ${vehicleData.model} - Service Job Cards` : 'Vehicle Service Job Card Information'}
            </h1>
            {serviceJobCardData.length > 0 && (
              <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                {serviceJobCardData.length} Job Card{serviceJobCardData.length > 1 ? 's' : ''} Found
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
                Please search for a vehicle to view service job card information.
              </p>
            </div>
          )}

          {/* No Service Job Card Data Message */}
          {vehicleData && serviceJobCardData.length === 0 && !loading && !error && (
            <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-600 text-sm">
                No service job card records found for vehicle <strong>{vehicleData.licenseNo}</strong>.
              </p>
            </div>
          )}
        </div>

        {/* Content - Service Job Card Table */}
        <div className="px-8 py-6">
          {vehicleData && serviceJobCardData.length > 0 && (
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Wrench className="w-5 h-5 mr-2" />
                Service Job Card Records (Last 10 records)
              </h3>
              
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-300 rounded-lg">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Job Card ID</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Service Date</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Document Status</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Vehicle Quotation No</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">KM Reading</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Customer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {serviceJobCardData.map((serviceJobCard, index) => (
                      <tr key={serviceJobCard.name || index} className="hover:bg-gray-50 border-b border-gray-200">
                        <td className="px-4 py-3 text-sm text-gray-900">{serviceJobCard.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{formatDate(serviceJobCard.date)}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeColor(serviceJobCard.documentStatus)}`}>
                            {serviceJobCard.documentStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">{serviceJobCard.vehicleQuotationNo}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{formatKmReading(serviceJobCard.kmReading)}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{serviceJobCard.customer}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Service Summary */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-lg border">
                  <p className="text-sm text-gray-500">Total Job Cards</p>
                  <p className="text-xl font-semibold text-gray-900">{serviceJobCardData.length}</p>
                </div>
                <div className="bg-white p-4 rounded-lg border">
                  <p className="text-sm text-gray-500">Latest Service</p>
                  <p className="text-sm font-medium text-gray-900">
                    {serviceJobCardData.length > 0 ? formatDate(serviceJobCardData[0].date) : 'N/A'}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-lg border">
                  <p className="text-sm text-gray-500">Latest KM Reading</p>
                  <p className="text-sm font-medium text-gray-900">
                    {serviceJobCardData.length > 0 ? formatKmReading(serviceJobCardData[0].kmReading) : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Error Message with Retry */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                  <p className="text-red-600 text-sm">Error loading service job card data: {error}</p>
                </div>
                <button 
                  onClick={retryFetchServiceJobCard}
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

export default ServiceJobCard;
