// Performance monitoring utility for development
// Add this to your main.jsx or App.jsx to identify violation sources

const performanceMonitor = {
  init() {
    if (process.env.NODE_ENV !== 'development') return;

    // Monitor long tasks
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.duration > 50) {
          console.warn(`Long Task detected: ${entry.duration}ms`, entry);
        }
      }
    });

    try {
      observer.observe({ entryTypes: ['longtask'] });
    } catch (e) {
      console.log('Long task monitoring not supported');
    }

    // Monitor setTimeout violations
    const originalSetTimeout = window.setTimeout;
    window.setTimeout = function(callback, delay, ...args) {
      const start = performance.now();
      const wrappedCallback = function() {
        const duration = performance.now() - start;
        if (duration > 100) {
          console.warn(`setTimeout handler took ${duration}ms`, {
            delay,
            actualDuration: duration,
            stackTrace: new Error().stack
          });
        }
        return callback.apply(this, arguments);
      };
      return originalSetTimeout.call(this, wrappedCallback, delay, ...args);
    };

    // Monitor message handlers
    const originalAddEventListener = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function(type, listener, options) {
      if (type === 'message') {
        const wrappedListener = function(event) {
          const start = performance.now();
          const result = listener.call(this, event);
          const duration = performance.now() - start;
          if (duration > 50) {
            console.warn(`Message handler took ${duration}ms`, {
              type,
              duration,
              event,
              stackTrace: new Error().stack
            });
          }
          return result;
        };
        return originalAddEventListener.call(this, type, wrappedListener, options);
      }
      return originalAddEventListener.call(this, type, listener, options);
    };

    console.log('Performance monitoring enabled');
  },

  // Disable React DevTools in performance testing
  disableReactDevTools() {
    if (typeof window !== 'undefined') {
      window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
        isDisabled: true,
        supportsFiber: true,
        inject: () => {},
        onCommitFiberRoot: () => {},
        onCommitFiberUnmount: () => {},
      };
    }
  }
};

export default performanceMonitor;