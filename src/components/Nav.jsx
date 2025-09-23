import { useState } from 'react'
import { 
  Info, 
  Route, 
  ArrowRightLeft, 
  ClipboardList, 
  FileText, 
  Receipt, 
  CheckCircle, 
  Hand, 
  CreditCard, 
  BarChart3 
} from 'lucide-react'


const Nav = ({ activeTab, onTabChange }) => {
  const [hoveredItem, setHoveredItem] = useState(null)
  
  const navItems = [
    { id: 'Info', label: 'Info', icon: Info },
    { id: 'Trips', label: 'Trips', icon: Route },
    { id: 'Takeover', label: 'Takeover', icon: ArrowRightLeft },
    { id: 'Inspection', label: 'Inspection', icon: CheckCircle },
    { id: 'Quotation', label: 'Quotation', icon: FileText },
    { id: 'Jobcard', label: 'Jobcard', icon: ClipboardList },
    { id: 'Validation', label: 'Validation', icon: CheckCircle },
    { id: 'Invoice', label: 'Invoices', icon: Receipt },
    { id: 'Handover', label: 'Handover', icon: Hand },
    { id: 'Payment', label: 'Payments', icon: CreditCard },
    
  ]


  return (
    <nav className="fixed left-0 top-16 bottom-0 w-14 lg:w-40 border-r-0 z-40 shadow-lg transition-all duration-300 ease-in-out" 
         style={{
           backgroundColor: '#1e3a5f'
         }}>
      <div className="flex flex-col h-full py-2 lg:py-4 overflow-hidden">
        {navItems.map((item) => {
          const isActive = activeTab === item.id
          const isHovered = hoveredItem === item.id
          const IconComponent = item.icon
          
          return (
            <div key={item.id} className="relative group px-1 lg:px-2">
              <button
                onClick={() => onTabChange(item.id)}
                onMouseEnter={() => setHoveredItem(item.id)}
                onMouseLeave={() => setHoveredItem(null)}
                className={`
                  flex items-center px-2 lg:px-3 py-2 lg:py-3 mb-1 rounded-lg text-left
                  transition-all duration-200 focus:outline-none group relative justify-center lg:justify-start
                  w-10 lg:w-32
                  ${isActive 
                    ? 'text-white font-semibold' 
                    : 'text-gray-300 hover:text-white'
                  }
                `}
                style={{
                  backgroundColor: isActive 
                    ? '#2c5282'
                    : isHovered 
                      ? '#34495e' 
                      : 'transparent'
                }}
              >
                <IconComponent 
                  size={16} 
                  className={`${isActive ? 'text-white' : 'text-gray-400'} lg:mr-2 flex-shrink-0`} 
                />
                <span className="hidden lg:block text-sm font-medium truncate">{item.label}</span>
              </button>
              
              {/* Tooltip for mobile and tablet */}
              <div className="lg:hidden absolute left-full top-1/2 transform -translate-y-1/2 ml-3 px-3 py-2 bg-gray-900 text-white text-base rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl">
                {item.label}
                <div className="absolute right-full top-1/2 transform -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
              </div>
            </div>
          )
        })}
      </div>
    </nav>
  )
}


export default Nav
