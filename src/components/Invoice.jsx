
import React, { useState, useEffect } from 'react';
import { AlertCircle, Calendar, MapPin, Gauge, FileText } from 'lucide-react';
import { useVehicle } from '../contexts/VehicleContext';

const Invoice = () => {
  const [invoiceData, setInvoiceData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { vehicleData } = useVehicle();

  // Dynamic API URL from environment variables
  const API_BASE_URL = `${import.meta.env.VITE_ERPNEXT_BASE_URL}/api/resource/Sales%20Invoice`;

  // Fetch invoice data when vehicle changes
  useEffect(() => {
    const headerVehicleNo = vehicleData?.licenseNo;
    console.log("invoice data for vehicle: " + headerVehicleNo);
    if (headerVehicleNo && headerVehicleNo !== 'N/A') {
      fetchInvoiceData(headerVehicleNo);
    } else {
      setInvoiceData([]);
    }
  }, [vehicleData]);

  // Enhanced fetch function with SID authentication
  const fetchInvoiceData = async (vehicleNo) => {
    setLoading(true);
    setError(null);

    try {
      // Get session data for authentication
      const sessionString = localStorage.getItem('erpnext_session');
      
      if (!sessionString) {
        throw new Error('No session found. Please login again.');
      }
      
      const session = JSON.parse(sessionString);
      console.log('Session data for invoice:', session);

      const filters = JSON.stringify([["customer", "=", vehicleNo]]);
      const fields = JSON.stringify([
        "name", 
        "customer"
      ]);

      console.log('🔍 Using header vehicle number:', vehicleNo);

      // Method 1: Using SID as Query Parameter (PRIMARY METHOD) ✅
      if (session.sessionId) {
        try {
          console.log('🔄 Using SID for invoice authentication...');
          
          const apiUrl = `${API_BASE_URL}?filters=${encodeURIComponent(filters)}&fields=${encodeURIComponent(fields)}&order_by=creation%20desc&limit_page_length=10&sid=${session.sessionId}`;
          
          console.log('🔗 Invoice API URL:', apiUrl);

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
            console.log('✅ Success with SID for invoice!', result);
            
            if (result.data && result.data.length > 0) {
              const mappedData = result.data.map(invoice => mapInvoiceData(invoice));
              setInvoiceData(mappedData);
            } else {
              setInvoiceData([]);
            }
            return; // Success, exit function
          } else {
            const errorText = await response.text();
            console.log('❌ SID failed for invoice:', response.status, errorText);
            
            if (response.status === 401 || response.status === 403) {
              throw new Error('Authentication failed. Please login again.');
            }
          }
        } catch (error) {
          console.log('❌ SID error for invoice:', error.message);
          if (error.message.includes('Authentication failed')) {
            throw error; // Re-throw authentication errors
          }
        }
      }

      // Fallback Method 2: API Key:Secret (if SID fails)
      if (session.apiKey && session.apiSecret) {
        try {
          console.log('🔄 Falling back to API Key:Secret for invoice...');
          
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
            console.log('✅ Success with API Key:Secret for invoice!', result);
            
            if (result.data && result.data.length > 0) {
              const mappedData = result.data.map(invoice => mapInvoiceData(invoice));
              setInvoiceData(mappedData);
            } else {
              setInvoiceData([]);
            }
            return; // Success, exit function
          } else {
            const errorText = await response.text();
            console.log('❌ API Key:Secret failed for invoice:', response.status, errorText);
            
            if (response.status === 401 || response.status === 403) {
              throw new Error('Authentication failed. Please login again.');
            }
          }
        } catch (error) {
          console.log('❌ API Key:Secret error for invoice:', error.message);
          if (error.message.includes('Authentication failed')) {
            throw error;
          }
        }
      }

      // Fallback Method 3: Cookies only
      try {
        console.log('🔄 Falling back to cookies only for invoice...');
        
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
          console.log('✅ Success with cookies only for invoice!', result);
          
          if (result.data && result.data.length > 0) {
            const mappedData = result.data.map(invoice => mapInvoiceData(invoice));
            setInvoiceData(mappedData);
          } else {
            setInvoiceData([]);
          }
        } else {
          const errorText = await response.text();
          console.log('❌ Cookies only failed for invoice:', response.status, errorText);
          
          if (response.status === 401 || response.status === 403) {
            throw new Error('Authentication failed. Please login again.');
          }
          
          if (response.status === 404) {
            throw new Error(`No invoice data found for vehicle ${vehicleNo}.`);
          }
          
          throw new Error(`API Error: ${response.status} - ${errorText}`);
        }
      } catch (error) {
        console.log('❌ Cookies only error for invoice:', error.message);
        throw error;
      }

    } catch (err) {
      console.error('❌ Error fetching invoice data:', err);
      setError(err.message);
      
      // Handle authentication errors
      if (err.message.includes('Authentication failed') || 
          err.message.includes('Session expired') || 
          err.message.includes('login again')) {
        
        console.error('🚨 Authentication error detected in invoice');
        localStorage.removeItem('erpnext_session');
        
        // Dispatch custom event for parent components to handle
        window.dispatchEvent(new CustomEvent('auth-expired', { 
          detail: { message: err.message, component: 'Invoice' } 
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  // Same pattern as your mapVehicleData function
  const mapInvoiceData = (erpData) => {
    return {
      name: erpData.name || 'N/A',
      customer: erpData.customer || 'N/A'
    };
  };

  // Retry function for failed requests
  const retryFetchInvoice = () => {
    if (vehicleData?.licenseNo && vehicleData.licenseNo !== 'N/A') {
      fetchInvoiceData(vehicleData.licenseNo);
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
              <span className="text-gray-600">Loading invoice information...</span>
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
              {vehicleData ? `${vehicleData.company} ${vehicleData.model} - Invoice Details` : 'Vehicle Invoice Information'}
            </h1>
            {invoiceData.length > 0 && (
              <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                {invoiceData.length} Invoice{invoiceData.length > 1 ? 's' : ''} Found
              </span>
            )}
          </div>

          {/* No Vehicle Selected Message */}
          {!vehicleData && !loading && (
            <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-600 text-sm">
                Please search for a vehicle to view invoice information.
              </p>
            </div>
          )}

          {/* No Invoice Data Message */}
          {vehicleData && invoiceData.length === 0 && !loading && !error && (
            <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-600 text-sm">
                No invoice records found for vehicle <strong>{vehicleData.licenseNo}</strong>.
              </p>
            </div>
          )}
        </div>

        {/* Content - Invoice Table */}
        <div className="px-8 py-6">
          {vehicleData && invoiceData.length > 0 && (
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Invoice Records
              </h3>

              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-300 rounded-lg">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Invoice ID</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Customer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceData.map((invoice, index) => (
                      <tr key={invoice.name || index} className="hover:bg-gray-50 border-b border-gray-200">
                        <td className="px-4 py-3 text-sm text-gray-900">{invoice.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{invoice.customer}</td>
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
                  <p className="text-red-600 text-sm">Error loading invoice data: {error}</p>
                </div>
                <button 
                  onClick={retryFetchInvoice}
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

export default Invoice;
