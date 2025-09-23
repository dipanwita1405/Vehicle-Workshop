import { useState } from 'react'
import { VehicleProvider } from './contexts/VehicleContext.jsx'
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx'
import Login from './components/Login.jsx'
import Header from './components/Header'
import Nav from './components/Nav'
import CarDetails from './components/CarDetails'
import Info from './components/Info'
import Takeover from './components/Takeover.jsx'
import Quotation from './components/Quotation.jsx'
import VehicleInspection from './components/VehicleInspection.jsx'
import Trips from './components/Trips.jsx'
import Handover from './components/Handover.jsx'
import ServiceJobCard from './components/ServiceJobCard.jsx'
import Invoice from './components/Invoice'
import PaymentEntry from './components/PaymentEntry'
import VehicleValidationInspection from './components/VehicleValidationInspection.jsx'

// Dashboard Component - Your existing app logic
const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('Info')
  const { user, logout } = useAuth()

  const handleTabChange = (tab) => {
    setActiveTab(tab)
  }

  return (
    <VehicleProvider>
      <div className="min-h-screen bg-white">
        <Header user={user} onLogout={logout} />
        <div className="flex">
          {/* Ultra Compact Responsive Sidebar */}
          <Nav activeTab={activeTab} onTabChange={handleTabChange} />

          {/* Main Content Area - Ultra responsive margin */}
          <div className="flex-1 ml-14 lg:ml-40 mt-16 min-h-screen bg-white transition-all duration-300 ease-in-out">
            <CarDetails />

            {activeTab === 'Info' && <Info />}
            {activeTab === 'Trips' && <Trips />}
            {activeTab === 'Takeover' && <Takeover />}
              {activeTab === 'Inspection' && <VehicleInspection />}
            {activeTab === 'Quotation' && <Quotation />}
            {activeTab === 'Jobcard' && <ServiceJobCard />}
            {activeTab === 'Validation' && <VehicleValidationInspection />}
            {activeTab === 'Invoice' && <Invoice />}
            {activeTab === 'Handover' && <Handover />}
            {activeTab === 'Payment' && <PaymentEntry />}





          </div>
        </div>
      </div>
    </VehicleProvider>
  )
}

// Main App Component with Authentication Logic
const AppContent = () => {
  const { user, isLoading, login } = useAuth()
  // console.log("cookiiiii",document.cookie);
  // Show loading spinner while checking session
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-400 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg font-medium">Checking session...</p>
        </div>
      </div>
    )
  }

  // If user is logged in, show dashboard; otherwise show login
  return user ? <Dashboard /> : <Login onLoginSuccess={login} />
}

// Root App Component
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App