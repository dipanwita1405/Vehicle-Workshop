

import React, { useState } from 'react';
import { useVehicle } from '../contexts/VehicleContext.jsx';
import { AlertCircle, CheckCircle } from 'lucide-react';

const Info = () => {
  const [activeInfoTab, setActiveInfoTab] = useState('Overview');
  const { vehicleData, loading, error } = useVehicle();

  // Function to map vehicle data to maintenance info structure
  const getMaintenanceData = (data) => {
    if (!data) {
      return {
        lastServiceDate: "Select a vehicle",
        serviceType: "N/A",
        nextServiceDate: "N/A",
        fuelType: "N/A",
        color: "N/A",
        otmlPermitExpiry: "N/A",
        safetyStrickerExpiry: "N/A",
        lastCarbonCheck: "N/A",
        odometerValue: "N/A",
        location: "N/A",
        tanksBuiltIn: "N/A",
        capacity: "N/A"
      };
    }

    return {
      lastServiceDate: "15 Aug 2025",
      serviceType: "Comprehensive Service",
      nextServiceDate: "15 Feb 2026",
      fuelType: data.fuelType || "N/A",
      color: data.color || "N/A",
      otmlPermitExpiry: "20 Dec 2025",
      safetyStrickerExpiry: "10 Jan 2026",
      lastCarbonCheck: "05 Jul 2025",
      odometerValue: data.lastOdometer ? `${data.lastOdometer.toLocaleString()} km` : "0",
      location: data.location || "N/A",
      tanksBuiltIn: "1",
      capacity: "50 Liters",
      // Additional dynamic fields from API
      make: data.company || "N/A",
      model: data.model || "N/A",
      licenseNo: data.licenseNo || "N/A",
      chassisNo: data.modelNo || "N/A",
      acquisitionDate: data.acquisitionDate || "N/A",
      vehicleValue: data.vehicleValue ? `₹${data.vehicleValue.toLocaleString()}` : "N/A",
      employee: data.employee || "N/A",
      insuranceCompany: data.insuranceCompany || "N/A",
      policyNo: data.policyNo || "N/A",
      wheels: data.wheels || "N/A",
      doors: data.doors || "N/A"
    };
  };

  const maintenanceData = getMaintenanceData(vehicleData);

  const maintenanceInfo = [
    { label: "License Plate", value: maintenanceData.licenseNo },
    { label: "Make", value: maintenanceData.make },
    { label: "Model", value: maintenanceData.model },
    { label: "Chassis No", value: maintenanceData.chassisNo },
    { label: "Last Service Date", value: maintenanceData.lastServiceDate },
    { label: "Next Service Date", value: maintenanceData.nextServiceDate },
    { label: "OTML Permit Expiry", value: maintenanceData.otmlPermitExpiry },
    { label: "Safety Sticker Expire Date", value: maintenanceData.safetyStrickerExpiry },
    { label: "Last Carbon Check", value: maintenanceData.lastCarbonCheck },
    { label: "Odometer Value", value: maintenanceData.odometerValue },
    { label: "Fuel Type", value: maintenanceData.fuelType },
    { label: "Service Type", value: maintenanceData.serviceType },
    { label: "Doors", value: maintenanceData.doors },
    { label: "Wheels", value: maintenanceData.wheels },
    { label: "Location", value: maintenanceData.location },
    { label: "Color", value: maintenanceData.color },
    { label: "Vehicle Value", value: maintenanceData.vehicleValue },
    { label: "Assigned Employee", value: maintenanceData.employee },
    { label: "Insurance Company", value: maintenanceData.insuranceCompany },
    { label: "Policy No", value: maintenanceData.policyNo },
    { label: "Acquisition Date", value: maintenanceData.acquisitionDate },
    { label: "Tanks Built In", value: maintenanceData.tanksBuiltIn },
    { label: "Capacity", value: maintenanceData.capacity }
  ];

  const infoTabs = ['Overview', 'Specifications'];

  // Split the array into two halves
  const midIndex = Math.ceil(maintenanceInfo.length / 2);
  const leftColumnItems = maintenanceInfo.slice(0, midIndex);
  const rightColumnItems = maintenanceInfo.slice(midIndex);

  // Loading state
  if (loading) {
    return (
      <section className="bg-gray-50 py-6 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-lg shadow-md border border-gray-200">
            <div className="px-6 py-8">
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mr-3"></div>
                <span className="text-gray-600 text-lg">Loading vehicle information...</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-gray-50 py-6 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-md border border-gray-200">

          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-semibold text-gray-900">Maintenance Information</h1>
              {vehicleData && (
                <div className="flex items-center space-x-2 bg-green-100 px-3 py-1 rounded-md">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-green-700 text-sm font-medium">Data Loaded</span>
                </div>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-md p-4 flex items-center">
                <AlertCircle className="w-5 h-5 text-red-500 mr-3" />
                <div>
                  <p className="text-red-700 font-medium">Error loading vehicle data</p>
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              </div>
            )}

            {/* No Data Message */}
            {!vehicleData && !loading && (
              <div className="mt-4 bg-blue-50 border border-blue-200 rounded-md p-4">
                <p className="text-blue-700 text-sm font-medium">
                  Please search for a vehicle to view detailed information.
                </p>
              </div>
            )}

            {/* Tab Navigation */}
            <div className="mt-4 border-b border-gray-200">
              <nav className="flex space-x-8">
                {infoTabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveInfoTab(tab)}
                    className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                      activeInfoTab === tab
                        ? 'text-blue-600 border-blue-600'
                        : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            {activeInfoTab === 'Overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-1">
                  {leftColumnItems.map((item, index) => (
                    <div 
                      key={index} 
                      className="flex items-center justify-between py-3 px-4 bg-gray-50 hover:bg-gray-100 rounded-md transition-colors"
                    >
                      <span className="text-gray-600 text-sm font-medium">{item.label}</span>
                      <span className={`text-sm font-semibold text-right ${
                        vehicleData && item.value !== 'N/A' 
                          ? 'text-gray-900' 
                          : 'text-gray-400'
                      }`}>
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Right Column */}
                <div className="space-y-1">
                  {rightColumnItems.map((item, index) => (
                    <div 
                      key={index} 
                      className="flex items-center justify-between py-3 px-4 bg-gray-50 hover:bg-gray-100 rounded-md transition-colors"
                    >
                      <span className="text-gray-600 text-sm font-medium">{item.label}</span>
                      <span className={`text-sm font-semibold text-right ${
                        vehicleData && item.value !== 'N/A' 
                          ? 'text-gray-900' 
                          : 'text-gray-400'
                      }`}>
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeInfoTab === 'Specifications' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {vehicleData ? (
                  <>
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Engine & Performance</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center py-2 border-b border-gray-200">
                          <span className="text-gray-600 text-sm">Fuel Type</span>
                          <span className="font-medium text-sm text-gray-900">{vehicleData.fuelType}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-gray-200">
                          <span className="text-gray-600 text-sm">Max Power</span>
                          <span className="font-medium text-sm text-gray-900">100hp</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-gray-600 text-sm">Max Torque</span>
                          <span className="font-medium text-sm text-gray-900">152Nm</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Dimensions</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center py-2 border-b border-gray-200">
                          <span className="text-gray-600 text-sm">Doors</span>
                          <span className="font-medium text-sm text-gray-900">{vehicleData.doors}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-gray-200">
                          <span className="text-gray-600 text-sm">Wheels</span>
                          <span className="font-medium text-sm text-gray-900">{vehicleData.wheels}</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-gray-600 text-sm">Body Style</span>
                          <span className="font-medium text-sm text-gray-900">SUV</span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="col-span-2 text-center py-12">
                    <h3 className="text-lg font-medium text-gray-400">
                      Please search for a vehicle to view specifications
                    </h3>
                  </div>
                )}
              </div>
            )}

            {/* {activeInfoTab === 'Safety And Features' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {vehicleData ? (
                  <>
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Insurance Details</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center py-2 border-b border-gray-200">
                          <span className="text-gray-600 text-sm">Insurance Company</span>
                          <span className="font-medium text-sm text-gray-900">{vehicleData.insuranceCompany}</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-gray-600 text-sm">Policy Number</span>
                          <span className="font-medium text-sm text-gray-900">{vehicleData.policyNo}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Safety Features</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center py-2 border-b border-gray-200">
                          <span className="text-gray-600 text-sm">Safety Sticker Expiry</span>
                          <span className="font-medium text-sm text-gray-900">10 Jan 2026</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-gray-600 text-sm">Last Carbon Check</span>
                          <span className="font-medium text-sm text-gray-900">05 Jul 2025</span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="col-span-2 text-center py-12">
                    <h3 className="text-lg font-medium text-gray-400">
                      Please search for a vehicle to view safety and features
                    </h3>
                  </div>
                )}
              </div>
            )} */}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Info;
