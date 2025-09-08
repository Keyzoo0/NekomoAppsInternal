import React, { useState, useEffect, useRef } from 'react';

export interface ModelOption {
  id: string;
  name: string;
  dailyLimit: number;
  description: string;
  icon: React.ReactNode;
  recommended?: boolean;
}

const MODEL_OPTIONS: ModelOption[] = [
  {
    id: 'gemini-1.5-flash',
    name: 'Gemini 1.5 Flash',
    dailyLimit: 50,
    description: 'Cepat, hemat kuota',
    icon: <span className="text-lg">⚡</span>,
  },
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash', 
    dailyLimit: 200,
    description: 'Seimbang speed & kualitas',
    icon: <span className="text-lg">🚀</span>,
  },
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    dailyLimit: 250,
    description: 'Terbaru, limit tinggi',
    icon: <span className="text-lg">✨</span>,
    recommended: true,
  },
  {
    id: 'gemini-2.5-flash-lite',
    name: 'Gemini 2.5 Flash-Lite',
    dailyLimit: 1000,
    description: 'Super cepat, limit tertinggi',
    icon: <span className="text-lg">🪶</span>,
  },
];

interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (modelId: string) => void;
  className?: string;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({ 
  selectedModel, 
  onModelChange, 
  className = '' 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  
  const currentModel = MODEL_OPTIONS.find(model => model.id === selectedModel) || MODEL_OPTIONS[2];

  // Ensure component is mounted before using portals
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleModelSelect = (modelId: string) => {
    onModelChange(modelId);
    setIsOpen(false);
  };

  const updateDropdownPosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 4, // 4px margin top
        left: rect.right - 280, // Align right edge, assuming 280px width
        width: 280
      });
    }
  };

  const handleToggleOpen = () => {
    if (!isOpen) {
      updateDropdownPosition();
    }
    setIsOpen(!isOpen);
  };

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen]);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!isOpen) return;
      
      const target = event.target as Node;
      
      // Check if click is inside button, container, or dropdown
      const isInsideButton = buttonRef.current?.contains(target);
      const isInsideContainer = containerRef.current?.contains(target);  
      const isInsideDropdown = dropdownRef.current?.contains(target);
      
      // Only close if click is completely outside all elements
      if (!isInsideButton && !isInsideContainer && !isInsideDropdown) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isOpen]);

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button
        ref={buttonRef}
        onClick={handleToggleOpen}
        className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl transition-all duration-200 shadow-md hover:shadow-lg text-sm font-medium"
      >
        {currentModel.icon}
        <span className="hidden sm:inline">{currentModel.name}</span>
        <span className="sm:hidden">
          {currentModel.name.split(' ')[1]} {/* Just show "2.5" etc on mobile */}
        </span>
        <svg className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {mounted && isOpen && (
        <div 
          ref={dropdownRef}
          className="fixed bg-white border-2 border-amber-300 rounded-2xl shadow-2xl z-[9999] p-2"
          style={{
            top: dropdownPosition.top,
            left: dropdownPosition.left,
            width: dropdownPosition.width,
            maxHeight: '400px',
            overflowY: 'auto'
          }}
        >
          <div className="px-4 py-3 text-sm font-semibold text-amber-800 border-b border-amber-200 mb-2">
            Pilih Model AI Gemini 🐱
          </div>
          
          {MODEL_OPTIONS.map((model) => (
            <button
              key={model.id}
              onClick={() => handleModelSelect(model.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors ${
                selectedModel === model.id 
                  ? 'bg-gradient-to-r from-amber-100 to-orange-100 border-2 border-amber-300' 
                  : 'hover:bg-gradient-to-r hover:from-amber-50 hover:to-orange-50'
              }`}
            >
              <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                selectedModel === model.id 
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white' 
                  : 'bg-gradient-to-r from-amber-200 to-orange-200 text-amber-700'
              }`}>
                {model.icon}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-amber-900">{model.name}</span>
                  {model.recommended && (
                    <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-2 py-1 rounded-lg text-xs font-bold">
                      Rekomendasi
                    </span>
                  )}
                </div>
                <div className="text-sm text-amber-700">
                  {model.description} • {model.dailyLimit} chat/hari
                </div>
              </div>

              {selectedModel === model.id && (
                <div className="flex-shrink-0 w-3 h-3 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" />
              )}
            </button>
          ))}
          
          <div className="px-4 py-3 text-sm text-amber-700 border-t border-amber-200 mt-2 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl">
            💡 Pilih model dengan limit lebih tinggi untuk ngobrol lebih banyak!
          </div>
        </div>
      )}
    </div>
  );
};

export { MODEL_OPTIONS };