
import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react'
import { useVehicle } from '../contexts/VehicleContext'

const CarDetails = () => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const { vehicleData, loading, error } = useVehicle()
  
  // Use environment variable for API base URL
  const API_BASE_URL = import.meta.env.VITE_ERPNEXT_BASE_URL
  
  // Get images from vehicle data and construct full URLs
  const getImages = () => {
    if (!vehicleData) return []
    
    const images = []
    
    // Extract image paths and construct full URLs
    if (vehicleData.image1) {
      const fullUrl = `${API_BASE_URL}${vehicleData.image1}`
      images.push({
        src: fullUrl,
        alt: "Vehicle Front View Image",
        title: "Vehicle Front View Image"
      })
      console.log('Image 1 URL:', fullUrl)
    }
    
    if (vehicleData.image2) {
      const fullUrl = `${API_BASE_URL}${vehicleData.image2}`
      images.push({
        src: fullUrl,
        alt: "Vehicle Side View Image",
        title: "Vehicle Side View Image"
      })
      console.log('Image 2 URL:', fullUrl)
    }
    
    if (vehicleData.image3) {
      const fullUrl = `${API_BASE_URL}${vehicleData.image3}`
      images.push({
        src: fullUrl,
        alt: "Vehicle Rear View Image",
        title: "Vehicle Rear View Image"
      })
      console.log('Image 3 URL:', fullUrl)
    }
    
    console.log('Total constructed URLs:', images)
    return images
  }

  // Rest of your component remains the same...
  const vehicleImages = getImages()

  // Fallback images if no vehicle images are found
  const fallbackImages = [
    {
      src: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&h=600&fit=crop",
      alt: "Vehicle Placeholder Front Left Side Image",
      title: "Vehicle Placeholder Front Left Side Image"
    },
    {
      src: "https://images.unsplash.com/photo-1493238792000-8113da705763?w=800&h=600&fit=crop", 
      alt: "Vehicle Placeholder Front View Image",
      title: "Vehicle Placeholder Front View Image"
    },
    {
      src: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&h=600&fit=crop",
      alt: "Vehicle Placeholder Rear View Image", 
      title: "Vehicle Placeholder Rear View Image"
    },
    {
      src: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
      alt: "Vehicle Placeholder Side View Image", 
      title: "Vehicle Placeholder Side View Image"
    }
  ]

  // Use vehicle images if available, otherwise fallback images
  const imagesToDisplay = vehicleImages.length > 0 ? vehicleImages : fallbackImages

  // Default vehicle info when no data is loaded
  const defaultVehicleInfo = {
    licenseNo: 'licenseNo',
    company: 'Vehicle Make',
    model: 'Vehicle Model',
    modelNo: 'Model Number',
    vehicleType: 'Vehicle Type',
    engineNo: 'Engine Number',
    vehicleStatus: 'Status',
    fleetNo:'Fleet No'
  }

  // Using your working logic from first code
  const displayInfo = vehicleData || defaultVehicleInfo

  // Reset to first image when vehicle changes
  useEffect(() => {
    setCurrentImageIndex(0)
  }, [vehicleData])

  const nextImage = () => {
    setCurrentImageIndex((prevIndex) => 
      prevIndex === imagesToDisplay.length - 1 ? 0 : prevIndex + 1
    )
  }

  const prevImage = () => {
    setCurrentImageIndex((prevIndex) => 
      prevIndex === 0 ? imagesToDisplay.length - 1 : prevIndex - 1
    )
  }

  // Rest of your component JSX remains exactly the same...
  if (loading) {
    return (
      <div className="bg-gray-50 py-6">
        <div className="max-w-6xl mx-auto px-4">
          <div className="bg-white rounded-lg p-8 text-center">
            <div className="inline-flex items-center justify-center w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-600">Loading vehicle details...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-50 py-6">
      <div className="max-w-6xl mx-auto px-4">
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
            <AlertCircle className="w-5 h-5 text-red-500 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Error loading vehicle data</h3>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Image Section */}
          <div>
            {/* Main Image */}
            <div className="relative bg-white rounded-lg overflow-hidden mb-4">
              <div className="aspect-video">
                {imagesToDisplay.map((image, index) => (
                  <img 
                    key={index}
                    src={image.src}
                    alt={image.alt}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                      index === currentImageIndex ? 'opacity-100' : 'opacity-0'
                    }`}
                    onLoad={() => console.log('✅ Image loaded successfully:', image.src)}
                    onError={(e) => {
                      console.error('❌ Failed to load image:', image.src)
                      // If it's a vehicle image that failed, you could show a fallback
                      if (vehicleImages.length > 0 && vehicleImages[index]) {
                        console.log('Switching to fallback image...')
                        e.target.src = fallbackImages[0].src // Use first fallback image
                      }
                    }}
                  />
                ))}
              </div>
              
              {/* Navigation - Only show if more than one image */}
              {imagesToDisplay.length > 1 && (
                <>
                  <button 
                    onClick={prevImage}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-shadow"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  
                  <button 
                    onClick={nextImage}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-shadow"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
              
              <div className="absolute bottom-3 right-3 bg-black/60 text-white px-2 py-1 rounded text-xs">
                {currentImageIndex + 1}/{imagesToDisplay.length}
                {vehicleImages.length > 0 && (
                  <span className="ml-2 text-green-300">●</span>
                )}
              </div>

              {/* Image source indicator */}
              <div className="absolute top-3 left-3">
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  vehicleImages.length > 0 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {vehicleImages.length > 0 ? 'Vehicle Images' : 'Placeholder Images'}
                </span>
              </div>
            </div>

            {/* Thumbnails - Only show if more than one image */}
            {imagesToDisplay.length > 1 && (
              <div className="flex gap-2">
                {imagesToDisplay.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-16 h-12 rounded overflow-hidden border-2 transition-all ${
                      index === currentImageIndex ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <img 
                      src={image.src} 
                      alt={image.alt} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        if (vehicleImages.length > 0 && vehicleImages[index]) {
                          e.target.src = fallbackImages[0].src
                        }
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Vehicle Info */}
          <div className="bg-white rounded-lg p-6">
            <div className="mb-6">
              <h1 className={`text-xl font-bold mb-1 ${vehicleData ? 'text-gray-900' : 'text-gray-400'}`}>
                {displayInfo.company}
              </h1>
              <h2 className={`text-lg mb-3 ${vehicleData ? 'text-gray-600' : 'text-gray-400'}`}>
                {displayInfo.model}
              </h2>
              {vehicleData && (
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                  displayInfo.vehicleStatus === 'In Service' 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-red-100 text-red-700'
                }`}>
                  {displayInfo.vehicleStatus}
                </span>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">License Number</span>
                <span className={`font-mono font-semibold ${vehicleData ? 'text-gray-900' : 'text-gray-400'}`}>
                  {displayInfo.licenseNo}
                </span>
              </div>
              
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Model Number</span>
                <span className={`font-mono font-semibold ${vehicleData ? 'text-gray-900' : 'text-gray-400'}`}>
                  {displayInfo.modelNo}
                </span>
              </div>
              
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Vehicle Type</span>
                <span className={`font-semibold ${vehicleData ? 'text-gray-900' : 'text-gray-400'}`}>
                  {displayInfo.vehicleType}
                </span>
              </div>
              
              <div className="flex justify-between py-2">
                <span className="text-gray-600">Engine Number</span>
                <span className={`font-mono font-semibold text-sm ${vehicleData ? 'text-gray-900' : 'text-gray-400'}`}>
                  {displayInfo.engineNo}
                </span>
              </div>

               <div className="flex justify-between py-2">
                <span className="text-gray-600">Fleet No</span>
                <span className={`font-mono font-semibold text-sm ${vehicleData ? 'text-gray-900' : 'text-gray-400'}`}>
                  {displayInfo.fleetNo}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CarDetails
