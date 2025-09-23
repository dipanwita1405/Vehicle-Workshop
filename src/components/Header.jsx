
import { useState } from 'react'
import { Search, User, X } from 'lucide-react'
import { useVehicle } from '../contexts/VehicleContext.jsx'
import companyLogo from '../assets/fonts/lotic bige logo2.png'

const Header = ({ user, onLogout }) => {
  const [searchValue, setSearchValue] = useState('')
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const { searchVehicle, loading } = useVehicle()

  const handleSearchChange = (e) => {
    setSearchValue(e.target.value)
    setShowSearchResults(e.target.value.length > 0)
  }

  const handleSearch = async (e) => {
    if (e.key === 'Enter' && searchValue.trim()) {
      await searchVehicle(searchValue.trim())
      setShowSearchResults(false)
    }
  }

  const handleSearchClick = async (vehicleNo) => {
    setSearchValue(vehicleNo)
    await searchVehicle(vehicleNo)
    setShowSearchResults(false)
  }

  const clearSearch = () => {
    setSearchValue('')
    setShowSearchResults(false)
  }

  const handleLogout = () => {
    setShowUserMenu(false)
    onLogout()
  }

  // Get display name and user initial from the updated session data structure
  const getDisplayName = () => {
    if (user?.fullName) return user.fullName;
    if (user?.user) return user.user;
    if (user?.username) return user.username;
    return user?.email || 'User';
  }

  const getUserInitial = () => {
    const displayName = getDisplayName();
    return displayName.charAt(0).toUpperCase();
  }

  const getWelcomeName = () => {
    if (user?.fullName) return user.fullName;
    if (user?.username) return user.username;
    return user?.user || 'User';
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 shadow-lg h-16" 
            style={{
              backgroundColor: '#1e3a5f'
            }}>
      <div className="max-w-full mx-auto px-4 py-3 h-full">
        <div className="flex items-center justify-between h-full">
          {/* Logo Section */}
          <div className="flex items-center space-x-4">
            <a href="/" className="flex items-center space-x-2 group">
              <div className="flex-shrink-0 transform group-hover:scale-110 transition-all duration-300 ease-in-out">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center p-1 shadow-md">
                  <img 
                    src={companyLogo} 
                    alt="Company Logo" 
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
              </div>
            </a>
          </div>

          {/* Simple Search Section */}
          <div className="flex-1 max-w-2xl mx-6 relative">
            <div className="relative">
              <div className="flex items-center bg-white/10 backdrop-blur-sm rounded-lg border border-white/20">

                {/* Search Input */}
                <div className="flex-1 relative">
                  <input
                    type="text"
                    placeholder="Vehicle No"
                    value={searchValue}
                    onChange={handleSearchChange}
                    onKeyPress={handleSearch}
                    disabled={loading}
                    className="w-full px-4 py-2 bg-transparent border-none focus:outline-none text-white placeholder-white/60 disabled:opacity-50 text-sm"
                  />

                  {loading ? (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/60" />
                  )}
                </div>

                {searchValue && (
                  <button
                    onClick={clearSearch}
                    className="p-1 mr-2 text-white/60 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Search Results */}
              {showSearchResults && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 max-h-60 overflow-y-auto z-40">
                  <div className="p-3">
                    <p className="text-xs text-gray-500 mb-2 font-medium">Recent Searches</p>
                    <div className="space-y-1">
                      <div 
                        onClick={() => handleSearchClick('JAC-823')}
                        className="flex items-center p-2 rounded hover:bg-gray-50 cursor-pointer"
                      >
                        <Search className="w-4 h-4 text-gray-400 mr-3" />
                        <span className="text-sm text-gray-700">JAC-823</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Section with Authentication */}
          <div className="flex items-center space-x-3">
            {/* User Session Info & Menu */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-white rounded-lg hover:bg-white/20 focus:outline-none"
                >
                  <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md">
                    <span className="text-blue-600 font-semibold text-sm">
                      {getUserInitial()}
                    </span>
                  </div>
                  {/* Show username on larger screens */}
                  <div className="hidden md:block text-left">
                    <p className="text-xs text-white/80">Welcome</p>
                    <p className="text-sm font-semibold text-white">{getWelcomeName()}</p>
                  </div>
                </button>

                {/* User Menu Dropdown */}
                {showUserMenu && (
                  <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <div className="py-2">
                      {/* User Info in Mobile */}
                      <div className="md:hidden px-4 py-2 border-b border-gray-200">
                        <p className="text-xs text-gray-500">Welcome</p>
                        <p className="text-sm font-semibold text-gray-800">{getWelcomeName()}</p>
                        {user.email && (
                          <p className="text-xs text-gray-500 mt-1">{user.email}</p>
                        )}
                      </div>

                      {/* Additional user info for desktop */}
                      <div className="hidden md:block px-4 py-2 border-b border-gray-200">
                        <p className="text-sm font-semibold text-gray-800">{getDisplayName()}</p>
                        {user.email && (
                          <p className="text-xs text-gray-500">{user.email}</p>
                        )}
                        {/* {user.sessionId && (
                          <p className="text-xs text-gray-400 mt-1">Session: Active</p>
                        )} */}
                      </div>

                      {/* Menu Items */}
                      {/* <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        Profile Settings
                      </button>
                      <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        Dashboard
                      </button> */}
                      <hr className="my-1 border-gray-200" />
                      <button 
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                      >
                        <svg 
                          width="16" 
                          height="16" 
                          viewBox="0 0 24 24" 
                          fill="none" 
                          stroke="currentColor" 
                          strokeWidth="2" 
                          strokeLinecap="round" 
                          strokeLinejoin="round"
                        >
                          <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
                          <polyline points="16,17 21,12 16,7"/>
                          <line x1="21" y1="12" x2="9" y2="12"/>
                        </svg>
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Show login prompt if no user */}
            {!user && (
              <div className="relative">
                <button className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-white rounded-lg hover:bg-white/20 focus:outline-none">
                  <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
