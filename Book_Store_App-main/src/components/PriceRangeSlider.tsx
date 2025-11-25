import React, { useState, useEffect, useCallback, useRef } from 'react';
import { currencyManager } from '../lib/currency';

interface PriceRangeSliderProps {
  min: number;
  max: number;
  onChange: (min: number, max: number) => void;
  initialMin?: number;
  initialMax?: number;
}

const PriceRangeSlider: React.FC<PriceRangeSliderProps> = ({ min, max, onChange, initialMin, initialMax }) => {
  const [minValue, setMinValue] = useState(initialMin ?? min);
  const [maxPriceValue, setMaxPriceValue] = useState(initialMax ?? max);
  const rangeRef = useRef<HTMLDivElement>(null);
  const minThumbRef = useRef<HTMLInputElement>(null);
  const maxThumbRef = useRef<HTMLInputElement>(null);

  // Update internal state if props change
  useEffect(() => {
    if (initialMin !== undefined) setMinValue(initialMin);
    if (initialMax !== undefined) setMaxPriceValue(initialMax);
  }, [initialMin, initialMax]);

  // Calculate percentage of value in range
  const getPercent = useCallback((value: number) => {
    return ((value - min) / (max - min)) * 100;
  }, [min, max]);

  // Update range bar style
  useEffect(() => {
    if (rangeRef.current) {
      const minPercent = getPercent(minValue);
      const maxPercent = getPercent(maxPriceValue);
      rangeRef.current.style.left = `${minPercent}%`;
      rangeRef.current.style.width = `${maxPercent - minPercent}%`;
    }
  }, [minValue, maxPriceValue, getPercent]);

  // Handle min value change
  const handleMinChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.min(Number(event.target.value), maxPriceValue - 1);
    setMinValue(value);
    onChange(value, maxPriceValue);
  };

  // Handle max value change
  const handleMaxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.max(Number(event.target.value), minValue + 1);
    setMaxPriceValue(value);
    onChange(minValue, value);
  };

  return (
    <div className="relative mb-6">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm font-medium text-slate-700">
          Price Range: {currencyManager.formatPrice({ amount: minValue, currency: 'MRU' }, 'MRU').formatted} - {currencyManager.formatPrice({ amount: maxPriceValue, currency: 'MRU' }, 'MRU').formatted}
        </span>
      </div>
      <div className="relative h-1 bg-gray-200 rounded-full">
        <div ref={rangeRef} className="absolute h-full bg-blue-600 rounded-full" />
        <input
          type="range"
          min={min}
          max={max}
          value={minValue}
          ref={minThumbRef}
          onChange={handleMinChange}
          className="absolute w-full h-1 bg-transparent appearance-none pointer-events-none"
          style={{
            zIndex: minValue > max - 100 ? '5' : '3',
          }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={maxPriceValue}
          ref={maxThumbRef}
          onChange={handleMaxChange}
          className="absolute w-full h-1 bg-transparent appearance-none pointer-events-none"
          style={{
            zIndex: '4',
          }}
        />
      </div>
      <style jsx>{`
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: #2563eb;
          cursor: pointer;
          pointer-events: all;
          position: relative;
          z-index: 1;
        }
        input[type="range"]::-moz-range-thumb {
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: #2563eb;
          cursor: pointer;
          pointer-events: all;
          position: relative;
          z-index: 1;
        }
        input[type="range"]::-ms-thumb {
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: #2563eb;
          cursor: pointer;
          pointer-events: all;
          position: relative;
          z-index: 1;
        }
      `}</style>
    </div>
  );
};

export default PriceRangeSlider; 