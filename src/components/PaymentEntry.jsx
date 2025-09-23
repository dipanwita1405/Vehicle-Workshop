
import React, { useState, useEffect } from 'react';
import { AlertCircle, Calendar, MapPin, Gauge, FileText, CreditCard } from 'lucide-react';
import { useVehicle } from '../contexts/VehicleContext';

const PaymentEntry = () => {
  const [paymentData, setPaymentData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { vehicleData } = useVehicle();

  // Dynamic API URL from environment variables
  const API_BASE_URL = `${import.meta.env.VITE_ERPNEXT_BASE_URL}/api/resource/Payment%20Entry`;

  // Fetch payment data when vehicle changes
  useEffect(() => {
    const headerVehicleNo = vehicleData?.licenseNo;
    console.log("payment data for vehicle: " + headerVehicleNo);
    if (headerVehicleNo && headerVehicleNo !== 'N/A') {
      fetchPaymentData(headerVehicleNo);
    } else {
      setPaymentData([]);
    }
  }, [vehicleData]);

  // Enhanced fetch function with SID authentication
  const fetchPaymentData = async (vehicleNo) => {
    setLoading(true);
    setError(null);

    try {
      // Get session data for authentication
      const sessionString = localStorage.getItem('erpnext_session');
      
      if (!sessionString) {
        throw new Error('No session found. Please login again.');
      }
      
      const session = JSON.parse(sessionString);
      console.log('Session data for payment:', session);

      const filters = JSON.stringify([["party_name", "=", vehicleNo]]);
      const fields = JSON.stringify([
        "name", 
        "party_balance",
        "paid_from",
        "paid_to",
        "paid_from_account_balance",
        "paid_to_account_balance"
      ]);

      console.log('🔍 Using header vehicle number:', vehicleNo);

      // Method 1: Using SID as Query Parameter (PRIMARY METHOD) ✅
      if (session.sessionId) {
        try {
          console.log('🔄 Using SID for payment authentication...');
          
          const apiUrl = `${API_BASE_URL}?filters=${encodeURIComponent(filters)}&fields=${encodeURIComponent(fields)}&order_by=creation%20desc&limit_page_length=10&sid=${session.sessionId}`;
          
          console.log('🔗 Payment Entry API URL:', apiUrl);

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
            console.log('✅ Success with SID for payment!', result);
            
            if (result.data && result.data.length > 0) {
              const mappedData = result.data.map(payment => mapPaymentData(payment));
              setPaymentData(mappedData);
            } else {
              setPaymentData([]);
            }
            return; // Success, exit function
          } else {
            const errorText = await response.text();
            console.log('❌ SID failed for payment:', response.status, errorText);
            
            if (response.status === 401 || response.status === 403) {
              throw new Error('Authentication failed. Please login again.');
            }
          }
        } catch (error) {
          console.log('❌ SID error for payment:', error.message);
          if (error.message.includes('Authentication failed')) {
            throw error; // Re-throw authentication errors
          }
        }
      }

      // Fallback Method 2: API Key:Secret (if SID fails)
      if (session.apiKey && session.apiSecret) {
        try {
          console.log('🔄 Falling back to API Key:Secret for payment...');
          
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
            console.log('✅ Success with API Key:Secret for payment!', result);
            
            if (result.data && result.data.length > 0) {
              const mappedData = result.data.map(payment => mapPaymentData(payment));
              setPaymentData(mappedData);
            } else {
              setPaymentData([]);
            }
            return; // Success, exit function
          } else {
            const errorText = await response.text();
            console.log('❌ API Key:Secret failed for payment:', response.status, errorText);
            
            if (response.status === 401 || response.status === 403) {
              throw new Error('Authentication failed. Please login again.');
            }
          }
        } catch (error) {
          console.log('❌ API Key:Secret error for payment:', error.message);
          if (error.message.includes('Authentication failed')) {
            throw error;
          }
        }
      }

      // Fallback Method 3: Cookies only
      try {
        console.log('🔄 Falling back to cookies only for payment...');
        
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
          console.log('✅ Success with cookies only for payment!', result);
          
          if (result.data && result.data.length > 0) {
            const mappedData = result.data.map(payment => mapPaymentData(payment));
            setPaymentData(mappedData);
          } else {
            setPaymentData([]);
          }
        } else {
          const errorText = await response.text();
          console.log('❌ Cookies only failed for payment:', response.status, errorText);
          
          if (response.status === 401 || response.status === 403) {
            throw new Error('Authentication failed. Please login again.');
          }
          
          if (response.status === 404) {
            throw new Error(`No payment data found for vehicle ${vehicleNo}.`);
          }
          
          throw new Error(`API Error: ${response.status} - ${errorText}`);
        }
      } catch (error) {
        console.log('❌ Cookies only error for payment:', error.message);
        throw error;
      }

    } catch (err) {
      console.error('❌ Error fetching payment data:', err);
      setError(err.message);
      
      // Handle authentication errors
      if (err.message.includes('Authentication failed') || 
          err.message.includes('Session expired') || 
          err.message.includes('login again')) {
        
        console.error('🚨 Authentication error detected in payment');
        localStorage.removeItem('erpnext_session');
        
        // Dispatch custom event for parent components to handle
        window.dispatchEvent(new CustomEvent('auth-expired', { 
          detail: { message: err.message, component: 'PaymentEntry' } 
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  // Same pattern as your mapVehicleData function
  const mapPaymentData = (erpData) => {
    return {
      name: erpData.name || 'N/A',
      partyBalance: erpData.party_balance || 'N/A',
      paidFrom: erpData.paid_from || 'N/A',
      paidTo: erpData.paid_to || 'N/A',
      paidFromAccountBalance: erpData.paid_from_account_balance || 'N/A',
      paidToAccountBalance: erpData.paid_to_account_balance || 'N/A'
    };
  };

  // Format currency function
  const formatCurrency = (amount) => {
    if (!amount || amount === 'N/A' || amount === 0) return 'N/A';
    try {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
      }).format(amount);
    } catch {
      return amount;
    }
  };

  // Retry function for failed requests
  const retryFetchPayment = () => {
    if (vehicleData?.licenseNo && vehicleData.licenseNo !== 'N/A') {
      fetchPaymentData(vehicleData.licenseNo);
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
              <span className="text-gray-600">Loading payment information...</span>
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
              {vehicleData ? `${vehicleData.company} ${vehicleData.model} - Payment Details` : 'Vehicle Payment Information'}
            </h1>
            {paymentData.length > 0 && (
              <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                {paymentData.length} Payment{paymentData.length > 1 ? 's' : ''} Found
              </span>
            )}
          </div>

          {/* No Vehicle Selected Message */}
          {!vehicleData && !loading && (
            <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-600 text-sm">
                Please search for a vehicle to view payment information.
              </p>
            </div>
          )}

          {/* No Payment Data Message */}
          {vehicleData && paymentData.length === 0 && !loading && !error && (
            <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-600 text-sm">
                No payment records found for vehicle <strong>{vehicleData.licenseNo}</strong>.
              </p>
            </div>
          )}
        </div>

        {/* Content - Payment Table */}
        <div className="px-8 py-6">
          {vehicleData && paymentData.length > 0 && (
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <CreditCard className="w-5 h-5 mr-2" />
                Payment Records
              </h3>

              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-300 rounded-lg">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Payment ID</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Party Balance</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Paid From</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Paid To</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">From Balance</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">To Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentData.map((payment, index) => (
                      <tr key={payment.name || index} className="hover:bg-gray-50 border-b border-gray-200">
                        <td className="px-4 py-3 text-sm text-gray-900">{payment.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{formatCurrency(payment.partyBalance)}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{payment.paidFrom}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{payment.paidTo}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{formatCurrency(payment.paidFromAccountBalance)}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{formatCurrency(payment.paidToAccountBalance)}</td>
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
                  <p className="text-red-600 text-sm">Error loading payment data: {error}</p>
                </div>
                <button 
                  onClick={retryFetchPayment}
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

export default PaymentEntry;
