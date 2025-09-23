
const API_BASE_URL = `${import.meta.env.VITE_ERPNEXT_BASE_URL}/api/resource/Vehicle`;

export const fetchVehicleData = async (vehicleNumber) => {
  try {
    const sessionString = localStorage.getItem('erpnext_session');
    
    if (!sessionString) {
      throw new Error('No session found. Please login.');
    }
    
    const session = JSON.parse(sessionString);
    console.log('Session data:', session);
    console.log('Session ID:', session.sessionId);

    // Method 1: Using SID as Query Parameter (PRIMARY METHOD) ✅
    if (session.sessionId) {
      try {
        console.log('🔄 Using SID as query parameter...');
        
        const response = await fetch(`${API_BASE_URL}/${vehicleNumber}?sid=${session.sessionId}`, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          credentials: 'include'
        });

        console.log('SID Response status:', response.status);

        if (response.ok) {
          const data = await response.json();
          console.log('✅ Success with SID!', data);
          return data.data;
        } else {
          const errorText = await response.text();
          console.log('❌ SID failed:', response.status, errorText);
          
          // Check if it's authentication related error
          if (response.status === 401 || response.status === 403) {
            throw new Error('Authentication failed. Please login again.');
          }
        }
      } catch (error) {
        console.log('❌ SID error:', error.message);
        if (error.message.includes('Authentication failed')) {
          throw error; // Re-throw authentication errors
        }
      }
    }

    // Fallback Method 2: API Key:Secret (if SID fails)
    if (session.apiKey && session.apiSecret) {
      try {
        console.log('🔄 Falling back to API Key:Secret...');
        
        const response = await fetch(`${API_BASE_URL}/${vehicleNumber}`, {
          method: 'GET',
          headers: {
            'Authorization': `token ${session.apiKey}:${session.apiSecret}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          credentials: 'include'
        });

        if (response.ok) {
          const data = await response.json();
          console.log('✅ Success with API Key:Secret!', data);
          return data.data;
        } else {
          const errorText = await response.text();
          console.log('❌ API Key:Secret failed:', response.status, errorText);
          
          if (response.status === 401 || response.status === 403) {
            throw new Error('Authentication failed. Please login again.');
          }
        }
      } catch (error) {
        console.log('❌ API Key:Secret error:', error.message);
        if (error.message.includes('Authentication failed')) {
          throw error;
        }
      }
    }

    // Fallback Method 3: Cookies only
    try {
      console.log('🔄 Falling back to cookies only...');
      
      const response = await fetch(`${API_BASE_URL}/${vehicleNumber}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Success with cookies only!', data);
        return data.data;
      } else {
        const errorText = await response.text();
        console.log('❌ Cookies only failed:', response.status, errorText);
        
        if (response.status === 401 || response.status === 403) {
          throw new Error('Authentication failed. Please login again.');
        }
        
        if (response.status === 404) {
          throw new Error(`Vehicle ${vehicleNumber} not found.`);
        }
        
        throw new Error(`API Error: ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.log('❌ Cookies only error:', error.message);
      throw error;
    }
    
  } catch (error) {
    console.error('❌ fetchVehicleData error:', error);
    throw error;
  }
};

export const mapVehicleData = (erpData) => {
  if (!erpData) {
    console.warn('No ERP data provided to mapVehicleData');
    return null;
  }

  console.log('Mapping ERP data:', erpData);
  
  return {
    // Basic Vehicle Info
    fleetNo: erpData.fleet_number || erpData.name || 'N/A',
    chassisNo: erpData.chassis_no || 'N/A',
    licenseNo: erpData.license_plate || erpData.vehicle_no || 'N/A',
    company: erpData.make || erpData.manufacturer || 'N/A',
    model: erpData.model || 'N/A',
    modelNo: erpData.model_number || erpData.variant || 'N/A',
    vehicleType: erpData.vehicle_type || 'N/A',
    engineNo: erpData.engine_no || erpData.chassis_no || 'N/A',
    vehicleStatus: erpData.vehicle_status || erpData.status || 'Active',
    
    // Technical Details
    lastOdometer: erpData.last_odometer || erpData.current_odometer || 0,
    acquisitionDate: erpData.acquisition_date || erpData.purchase_date || null,
    location: erpData.location || erpData.current_location || 'N/A',
    vehicleValue: erpData.vehicle_value || erpData.purchase_amount || 0,
    employee: erpData.employee || erpData.assigned_to || 'N/A',
    
    // Insurance Details
    insuranceCompany: erpData.insurance_company || 'N/A',
    policyNo: erpData.policy_no || erpData.insurance_policy_number || 'N/A',
    
    // Physical Characteristics
    fuelType: erpData.fuel_type || 'N/A',
    color: erpData.color || erpData.vehicle_color || 'N/A',
    wheels: erpData.wheels || erpData.number_of_wheels || 4,
    doors: erpData.doors || erpData.number_of_doors || 4,
    
    // Images
    image1: erpData.image1 || erpData.vehicle_image || null,
    image2: erpData.image2 || null,
    image3: erpData.image3 || null,
    
    // Additional ERPNext specific fields
    name: erpData.name || 'N/A',
    owner: erpData.owner || 'N/A',
    creation: erpData.creation || null,
    modified: erpData.modified || null,
    docstatus: erpData.docstatus || 0,
  };
};

// Additional utility functions
export const validateVehicleNumber = (vehicleNumber) => {
  if (!vehicleNumber) return false;
  
  // Basic validation - you can enhance this based on your vehicle number format
  const cleaned = vehicleNumber.trim().toUpperCase();
  return cleaned.length >= 3 && cleaned.length <= 20;
};

export const formatVehicleNumber = (vehicleNumber) => {
  if (!vehicleNumber) return '';
  return vehicleNumber.trim().toUpperCase();
};

