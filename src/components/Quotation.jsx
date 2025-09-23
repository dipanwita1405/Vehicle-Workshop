
import React, { useState, useEffect } from 'react';
import { AlertCircle, Calendar, MapPin, Gauge, FileText } from 'lucide-react';
import { useVehicle } from '../contexts/VehicleContext';

const Quotation = () => {
  const [quotationData, setQuotationData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { vehicleData } = useVehicle();

  // Dynamic API URL from environment variables
  const API_BASE_URL = `${import.meta.env.VITE_ERPNEXT_BASE_URL}/api/resource/Quotation`;

  // Fetch quotation data when vehicle changes
  useEffect(() => {
    const headerVehicleNo = vehicleData?.licenseNo;
    console.log("quotation data for vehicle: " + headerVehicleNo);
    if (headerVehicleNo && headerVehicleNo !== 'N/A') {
      fetchQuotationData(headerVehicleNo);
    } else {
      setQuotationData([]);
    }
  }, [vehicleData]);

  // Enhanced fetch function with SID authentication
  const fetchQuotationData = async (vehicleNo) => {
    setLoading(true);
    setError(null);

    try {
      // Get session data for authentication
      const sessionString = localStorage.getItem('erpnext_session');
      
      if (!sessionString) {
        throw new Error('No session found. Please login again.');
      }
      
      const session = JSON.parse(sessionString);
      console.log('Session data for quotation:', session);

      const filters = JSON.stringify([["rego_no", "=", vehicleNo]]);
      const fields = JSON.stringify([
        "name", 
        "rego_no",
        "customer_name",
        "selest_your_dm_to_recommend_this_ipo",
        "warehouse",
        "total"
      ]);

      console.log('🔍 Using header vehicle number:', vehicleNo);

      // Method 1: Using SID as Query Parameter (PRIMARY METHOD) ✅
      if (session.sessionId) {
        try {
          console.log('🔄 Using SID for quotation authentication...');
          
          const apiUrl = `${API_BASE_URL}?filters=${encodeURIComponent(filters)}&fields=${encodeURIComponent(fields)}&order_by=creation%20desc&limit_page_length=10&sid=${session.sessionId}`;
          
          console.log('🔗 Quotation API URL:', apiUrl);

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
            console.log('✅ Success with SID for quotation!', result);
            
            if (result.data && result.data.length > 0) {
              const mappedData = result.data.map(quotation => mapQuotationData(quotation));
              setQuotationData(mappedData);
            } else {
              setQuotationData([]);
            }
            return; // Success, exit function
          } else {
            const errorText = await response.text();
            console.log('❌ SID failed for quotation:', response.status, errorText);
            
            if (response.status === 401 || response.status === 403) {
              throw new Error('Authentication failed. Please login again.');
            }
          }
        } catch (error) {
          console.log('❌ SID error for quotation:', error.message);
          if (error.message.includes('Authentication failed')) {
            throw error; // Re-throw authentication errors
          }
        }
      }

      // Fallback Method 2: API Key:Secret (if SID fails)
      if (session.apiKey && session.apiSecret) {
        try {
          console.log('🔄 Falling back to API Key:Secret for quotation...');
          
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
            console.log('✅ Success with API Key:Secret for quotation!', result);
            
            if (result.data && result.data.length > 0) {
              const mappedData = result.data.map(quotation => mapQuotationData(quotation));
              setQuotationData(mappedData);
            } else {
              setQuotationData([]);
            }
            return; // Success, exit function
          } else {
            const errorText = await response.text();
            console.log('❌ API Key:Secret failed for quotation:', response.status, errorText);
            
            if (response.status === 401 || response.status === 403) {
              throw new Error('Authentication failed. Please login again.');
            }
          }
        } catch (error) {
          console.log('❌ API Key:Secret error for quotation:', error.message);
          if (error.message.includes('Authentication failed')) {
            throw error;
          }
        }
      }

      // Fallback Method 3: Cookies only
      try {
        console.log('🔄 Falling back to cookies only for quotation...');
        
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
          console.log('✅ Success with cookies only for quotation!', result);
          
          if (result.data && result.data.length > 0) {
            const mappedData = result.data.map(quotation => mapQuotationData(quotation));
            setQuotationData(mappedData);
          } else {
            setQuotationData([]);
          }
        } else {
          const errorText = await response.text();
          console.log('❌ Cookies only failed for quotation:', response.status, errorText);
          
          if (response.status === 401 || response.status === 403) {
            throw new Error('Authentication failed. Please login again.');
          }
          
          if (response.status === 404) {
            throw new Error(`No quotation data found for vehicle ${vehicleNo}.`);
          }
          
          throw new Error(`API Error: ${response.status} - ${errorText}`);
        }
      } catch (error) {
        console.log('❌ Cookies only error for quotation:', error.message);
        throw error;
      }

    } catch (err) {
      console.error('❌ Error fetching quotation data:', err);
      setError(err.message);
      
      // Handle authentication errors
      if (err.message.includes('Authentication failed') || 
          err.message.includes('Session expired') || 
          err.message.includes('login again')) {
        
        console.error('🚨 Authentication error detected in quotation');
        localStorage.removeItem('erpnext_session');
        
        // Dispatch custom event for parent components to handle
        window.dispatchEvent(new CustomEvent('auth-expired', { 
          detail: { message: err.message, component: 'Quotation' } 
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  // Same pattern as your mapVehicleData function
  const mapQuotationData = (erpData) => {
    return {
      name: erpData.name || 'N/A',
      regoNo: erpData.rego_no || 'N/A',
      customerName: erpData.customer_name || 'N/A',
      dmRecommendation: erpData.selest_your_dm_to_recommend_this_ipo || 'N/A',
      warehouse: erpData.warehouse || 'N/A',
      total: erpData.total || '0'
    };
  };

  // Format total amount function
  const formatTotal = (amount) => {
    if (!amount || amount === 'N/A' || amount === '0') return '0.00';
    try {
      const numAmount = parseFloat(amount);
      if (isNaN(numAmount)) return amount;
      return numAmount.toFixed(2);
    } catch {
      return amount;
    }
  };

  // Retry function for failed requests
  const retryFetchQuotation = () => {
    if (vehicleData?.licenseNo && vehicleData.licenseNo !== 'N/A') {
      fetchQuotationData(vehicleData.licenseNo);
    }
  };

  // Loading state
  if (loading) {
    return (
      <section className="bg-gray-50 py-8 px-4 min-h-screen font-sans">
        <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-8 py-8">
            <div className="flex items-center justify-center py-12">
              <div className="inline-flex items-center justify-center w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mr-4"></div>
              <span className="text-gray-600">Loading quotation information...</span>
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
              {vehicleData ? `${vehicleData.company} ${vehicleData.model} - Quotation Details` : 'Vehicle Quotation Information'}
            </h1>
            {quotationData.length > 0 && (
              <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                {quotationData.length} Quotation{quotationData.length > 1 ? 's' : ''} Found
              </span>
            )}
          </div>

          {/* No Vehicle Selected Message */}
          {!vehicleData && !loading && (
            <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-600 text-sm">
                Please search for a vehicle to view quotation information.
              </p>
            </div>
          )}

          {/* No Quotation Data Message */}
          {vehicleData && quotationData.length === 0 && !loading && !error && (
            <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-600 text-sm">
                No quotation records found for vehicle <strong>{vehicleData.licenseNo}</strong>.
              </p>
            </div>
          )}
        </div>

        {/* Content - Quotation Table */}
        <div className="px-8 py-6">
          {vehicleData && quotationData.length > 0 && (
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Quotation Records
              </h3>
              
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-300 rounded-lg">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Quotation ID</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Registration No</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Customer Name</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">DM Recommendation</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Warehouse</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quotationData.map((quotation, index) => (
                      <tr key={quotation.name || index} className="hover:bg-gray-50 border-b border-gray-200">
                        <td className="px-4 py-3 text-sm text-gray-900">{quotation.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{quotation.regoNo}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{quotation.customerName}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{quotation.dmRecommendation}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{quotation.warehouse}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{formatTotal(quotation.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                  <p className="text-red-600 text-sm">Error loading quotation data: {error}</p>
                </div>
                <button 
                  onClick={retryFetchQuotation}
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

export default Quotation;
