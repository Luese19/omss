import { useEffect, useRef, useState, useCallback } from 'react';

// Hook to detect expensive renders
export const useRenderPerformance = (componentName, threshold = 16) => {
  const renderStart = useRef(performance.now());
  
  useEffect(() => {
    const renderEnd = performance.now();
    const renderTime = renderEnd - renderStart.current;
    
    if (renderTime > threshold) {
      console.warn(`Slow render: ${componentName} took ${renderTime.toFixed(2)}ms`);
    }
    
    renderStart.current = performance.now();
  });
  
  // Update render start time before each render
  renderStart.current = performance.now();
};

// Hook to debounce expensive operations
export const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Hook to prevent unnecessary re-renders
export const useMemoizedCallback = (callback, deps) => {
  return useCallback(callback, deps);
};

export default {
  useRenderPerformance,
  useDebounce,
  useMemoizedCallback
};