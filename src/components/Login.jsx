
import React, { useState } from 'react';

const ERPNEXT_BASE_URL = import.meta.env.VITE_ERPNEXT_BASE_URL;

const Login = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const loginToERPNext = async (username, password) => {
    try {
      // Using GET method with URL parameters
      const url = `${ERPNEXT_BASE_URL}/api/method/erpnext.reactlogin.login?usr=${encodeURIComponent(username)}&pwd=${encodeURIComponent(password)}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        // credentials: 'include', 
      });

      if (!response.ok) throw new Error(`HTTP error! ${response.status}`);

      const result = await response.json();
      console.log("API Response:", result);
      
      console.log('Login successful - cookies set automatically by browser');
      
      return { 
        success: true, 
        data: result,
        message: 'Login successful, session cookies set automatically'
      };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const loginResult = await loginToERPNext(email, password);

      if (loginResult.success) {
        console.log("Login result:", loginResult);
        
        // Check for successful authentication using custom API response structure
        if (loginResult.data.message && 
            (loginResult.data.message.success_key === 1 || 
             loginResult.data.message.message === "Authentication success")) {
          
          const sessionData = {
            user: loginResult.data.full_name || loginResult.data.message.username || email,
            email: loginResult.data.message.email || email,
            loginTime: new Date().toISOString(),
            sessionId: loginResult.data.message.sid, // Extract sid from message object
            apiKey: loginResult.data.message.api_key, // Store API key
            apiSecret: loginResult.data.message.api_secret, // Store API secret
            username: loginResult.data.message.username, // Store username
            fullName: loginResult.data.full_name, // Store full name
            homePage: loginResult.data.home_page, // Store home page
            sessionActive: true,
          };

          console.log("Session data to store:", sessionData);
          localStorage.setItem('erpnext_session', JSON.stringify(sessionData));
          onLoginSuccess(sessionData);
        } else {
          setError(loginResult.data.message?.message || 'Authentication failed');
        }
      } else {
        setError(loginResult.error || 'Unable to connect to ERPNext');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Unexpected error, please try again');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#001F3F] via-[#083358] to-[#3674B5] flex items-center justify-center p-3 sm:p-4 relative overflow-hidden">
      {/* Enhanced Background Pattern - Responsive */}
      <div className="absolute inset-0 opacity-[0.06] sm:opacity-[0.08]">
        {/* Floating geometric shapes - Adjusted for mobile */}
        <div className="absolute top-8 left-8 sm:top-16 sm:left-16 w-20 h-20 sm:w-40 sm:h-40 border border-white sm:border-2 rounded-full animate-pulse"></div>
        <div className="absolute top-16 right-12 sm:top-32 sm:right-24 w-12 h-12 sm:w-24 sm:h-24 border border-white rounded-full animate-bounce" style={{animationDuration: '3s'}}></div>
        <div className="absolute bottom-12 left-1/4 w-16 h-16 sm:w-32 sm:h-32 border border-white sm:border-2 rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute bottom-8 right-8 sm:bottom-16 sm:right-16 w-24 h-24 sm:w-48 sm:h-48 border border-white rounded-full animate-bounce" style={{animationDuration: '4s', animationDelay: '0.5s'}}></div>
        <div className="absolute top-1/2 left-1/2 w-14 h-14 sm:w-28 sm:h-28 border border-white sm:border-2 rounded-full animate-pulse" style={{animationDelay: '2s'}}></div>
        
        {/* Additional decorative elements - Hidden on mobile for cleaner look */}
        <div className="hidden sm:block absolute top-1/4 right-12 w-6 h-6 bg-white rounded-full opacity-30"></div>
        <div className="hidden sm:block absolute bottom-1/4 left-12 w-4 h-4 bg-white rounded-full opacity-40"></div>
        <div className="hidden sm:block absolute top-3/4 left-1/3 w-8 h-8 bg-white rounded-full opacity-20"></div>
      </div>

      {/* Login Card - Compact and Responsive */}
      <div className="bg-white/98 backdrop-blur-xl rounded-2xl p-5 sm:p-6 w-full max-w-sm shadow-2xl relative z-10 border border-white/20">
        {/* Compact Car Icon */}
        <div className="flex justify-center mb-3 sm:mb-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-[#3674B5] to-[#578FCA] rounded-full flex items-center justify-center shadow-lg ring-2 ring-[#A1E3F9]/20 hover:ring-[#A1E3F9]/40 transition-all duration-300 transform hover:scale-105">
            <svg 
              width="24" 
              height="24"
              className="sm:w-7 sm:h-7"
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="white" 
              strokeWidth="2.5" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M5 11L6.5 6.5H17.5L19 11M5 11V16H6V18H8V16H16V18H18V16H19V11M5 11H19M9 13.5H15"/>
            </svg>
          </div>
        </div>

        {/* Compact Title */}
        <div className="text-center mb-4 sm:mb-5">
          <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-[#001F3F] to-[#3674B5] bg-clip-text text-transparent mb-1 tracking-wide">
            CAR REPAIR
          </h1>
          <p className="text-gray-500 text-xs font-medium">Professional Vehicle Service</p>
        </div>

        {/* Compact Error Message */}
        {error && (
          <div className="bg-gradient-to-r from-red-50 to-pink-50 border-l-4 border-red-400 text-red-700 px-3 py-2 rounded-lg mb-3 text-xs shadow-sm">
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="break-words">{error}</span>
            </div>
          </div>
        )}

        {/* Compact Login Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Username Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 ml-1">
              Username
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                <svg 
                  className="h-5 w-5 text-gray-400 group-focus-within:text-[#3674B5] transition-colors duration-200" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" 
                  />
                </svg>
              </div>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 border-2 border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:border-[#3674B5] focus:outline-none focus:ring-2 focus:ring-[#A1E3F9]/30 transition-all duration-300 text-gray-700 placeholder-gray-400 text-sm hover:border-[#578FCA] hover:shadow-md"
                placeholder="Enter username"
                required
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 ml-1">
              Password
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                <svg 
                  className="h-5 w-5 text-gray-400 group-focus-within:text-[#3674B5] transition-colors duration-200" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" 
                  />
                </svg>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 border-2 border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:border-[#3674B5] focus:outline-none focus:ring-2 focus:ring-[#A1E3F9]/30 transition-all duration-300 text-gray-700 placeholder-gray-400 text-sm hover:border-[#578FCA] hover:shadow-md"
                placeholder="Enter password"
                required
              />
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-[#3674B5] via-[#578FCA] to-[#3674B5] text-white py-2.5 px-4 rounded-xl font-bold text-sm hover:from-[#001F3F] hover:via-[#083358] hover:to-[#3674B5] focus:outline-none focus:ring-2 focus:ring-[#A1E3F9]/50 disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden mt-4"
          >
            {isLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span className="tracking-wide">Signing In...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-1">
                <span className="tracking-wide">LOG IN</span>
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>
            )}
          </button>
        </form>

        {/* Footer decoration */}
        <div className="flex justify-center mt-3 space-x-1">
          <div className="w-1.5 h-1.5 bg-[#D1F8EF] rounded-full"></div>
          <div className="w-1.5 h-1.5 bg-[#A1E3F9] rounded-full"></div>
          <div className="w-1.5 h-1.5 bg-[#578FCA] rounded-full"></div>
        </div>
      </div>
    </div>
  );
};

export default Login;
