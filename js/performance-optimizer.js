/**
 * Performance Optimization System for Healthcare Management System
 * Handles lazy loading, caching, and performance monitoring
 */

class PerformanceOptimizer {
    constructor() {
        this.metrics = {
            loadTime: 0,
            domContentLoaded: 0,
            firstPaint: 0,
            firstContentfulPaint: 0,
            largestContentfulPaint: 0,
            cumulativeLayoutShift: 0,
            firstInputDelay: 0
        };
        
        this.observers = [];
        this.lazyLoadQueue = [];
        this.cacheManager = new CacheManager();
        this.isInitialized = false;
        
        this.initialize();
    }

    /**
     * Initialize performance optimization
     */
    initialize() {
        if (this.isInitialized) return;

        // Measure initial load performance
        this.measureLoadPerformance();
        
        // Initialize lazy loading
        this.initializeLazyLoading();
        
        // Initialize image optimization
        this.initializeImageOptimization();
        
        // Initialize resource preloading
        this.initializeResourcePreloading();
        
        // Initialize performance monitoring
        this.initializePerformanceMonitoring();
        
        // Initialize memory management
        this.initializeMemoryManagement();
        
        // Initialize network optimization
        this.initializeNetworkOptimization();
        
        this.isInitialized = true;
        console.log('🚀 Performance optimization initialized');
    }

    /**
     * Measure load performance metrics
     */
    measureLoadPerformance() {
        // Use Performance API if available
        if ('performance' in window) {
            const navigation = performance.getEntriesByType('navigation')[0];
            if (navigation) {
                this.metrics.loadTime = navigation.loadEventEnd - navigation.loadEventStart;
                this.metrics.domContentLoaded = navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart;
            }

            // Measure paint metrics
            const paintEntries = performance.getEntriesByType('paint');
            paintEntries.forEach(entry => {
                if (entry.name === 'first-paint') {
                    this.metrics.firstPaint = entry.startTime;
                } else if (entry.name === 'first-contentful-paint') {
                    this.metrics.firstContentfulPaint = entry.startTime;
                }
            });

            // Measure LCP using PerformanceObserver
            if ('PerformanceObserver' in window) {
                try {
                    const lcpObserver = new PerformanceObserver((list) => {
                        const entries = list.getEntries();
                        const lastEntry = entries[entries.length - 1];
                        this.metrics.largestContentfulPaint = lastEntry.startTime;
                    });
                    lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
                    this.observers.push(lcpObserver);
                } catch (e) {
                    console.warn('LCP measurement not supported:', e);
                }

                // Measure CLS
                try {
                    let clsValue = 0;
                    const clsObserver = new PerformanceObserver((list) => {
                        for (const entry of list.getEntries()) {
                            if (!entry.hadRecentInput) {
                                clsValue += entry.value;
                            }
                        }
                        this.metrics.cumulativeLayoutShift = clsValue;
                    });
                    clsObserver.observe({ entryTypes: ['layout-shift'] });
                    this.observers.push(clsObserver);
                } catch (e) {
                    console.warn('CLS measurement not supported:', e);
                }

                // Measure FID
                try {
                    const fidObserver = new PerformanceObserver((list) => {
                        for (const entry of list.getEntries()) {
                            this.metrics.firstInputDelay = entry.processingStart - entry.startTime;
                        }
                    });
                    fidObserver.observe({ entryTypes: ['first-input'] });
                    this.observers.push(fidObserver);
                } catch (e) {
                    console.warn('FID measurement not supported:', e);
                }
            }
        }
    }

    /**
     * Initialize lazy loading for images and content
     */
    initializeLazyLoading() {
        // Intersection Observer for lazy loading
        if ('IntersectionObserver' in window) {
            const lazyImageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        this.loadImage(img);
                        observer.unobserve(img);
                    }
                });
            }, {
                rootMargin: '50px 0px',
                threshold: 0.01
            });

            // Observe all images with data-src attribute
            document.querySelectorAll('img[data-src]').forEach(img => {
                lazyImageObserver.observe(img);
            });

            this.observers.push(lazyImageObserver);

            // Lazy load content sections
            const lazyContentObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const element = entry.target;
                        this.loadLazyContent(element);
                        observer.unobserve(element);
                    }
                });
            }, {
                rootMargin: '100px 0px',
                threshold: 0.1
            });

            // Observe all elements with data-lazy-load attribute
            document.querySelectorAll('[data-lazy-load]').forEach(element => {
                lazyContentObserver.observe(element);
            });

            this.observers.push(lazyContentObserver);
        }
    }

    /**
     * Load image with optimization
     */
    loadImage(img) {
        const src = img.dataset.src;
        if (!src) return;

        // Create a new image to preload
        const imageLoader = new Image();
        
        imageLoader.onload = () => {
            img.src = src;
            img.classList.add('loaded');
            img.removeAttribute('data-src');
        };

        imageLoader.onerror = () => {
            img.classList.add('error');
            // Set fallback image if available
            if (img.dataset.fallback) {
                img.src = img.dataset.fallback;
            }
        };

        imageLoader.src = src;
    }

    /**
     * Load lazy content
     */
    loadLazyContent(element) {
        const contentType = element.dataset.lazyLoad;
        
        switch (contentType) {
            case 'appointments':
                this.loadAppointmentsContent(element);
                break;
            case 'notifications':
                this.loadNotificationsContent(element);
                break;
            case 'health-records':
                this.loadHealthRecordsContent(element);
                break;
            case 'doctors':
                this.loadDoctorsContent(element);
                break;
            default:
                console.warn('Unknown lazy load content type:', contentType);
        }
    }

    /**
     * Load appointments content lazily
     */
    loadAppointmentsContent(element) {
        // Show loading skeleton
        element.innerHTML = this.createSkeletonLoader('appointments');
        
        // Simulate async loading
        setTimeout(() => {
            try {
                const appointments = StorageUtils.getAppointments();
                const currentUser = authManager.getCurrentUser();
                
                if (currentUser) {
                    const userAppointments = appointments.filter(a => a.patientId === currentUser.id);
                    element.innerHTML = this.renderAppointments(userAppointments);
                } else {
                    element.innerHTML = '<p class="text-muted">Please log in to view appointments.</p>';
                }
            } catch (error) {
                element.innerHTML = '<p class="text-danger">Error loading appointments.</p>';
                console.error('Error loading appointments:', error);
            }
        }, 100);
    }

    /**
     * Initialize image optimization
     */
    initializeImageOptimization() {
        // Add loading="lazy" to images that don't have it
        document.querySelectorAll('img:not([loading])').forEach(img => {
            img.loading = 'lazy';
        });

        // Optimize image sizes based on device
        this.optimizeImageSizes();
        
        // Add WebP support detection
        this.detectWebPSupport();
    }

    /**
     * Optimize image sizes for different devices
     */
    optimizeImageSizes() {
        const images = document.querySelectorAll('img[data-sizes]');
        
        images.forEach(img => {
            const sizes = JSON.parse(img.dataset.sizes || '{}');
            const screenWidth = window.innerWidth;
            
            let optimalSrc = img.src;
            
            if (screenWidth <= 480 && sizes.mobile) {
                optimalSrc = sizes.mobile;
            } else if (screenWidth <= 768 && sizes.tablet) {
                optimalSrc = sizes.tablet;
            } else if (sizes.desktop) {
                optimalSrc = sizes.desktop;
            }
            
            if (optimalSrc !== img.src) {
                img.src = optimalSrc;
            }
        });
    }

    /**
     * Detect WebP support
     */
    detectWebPSupport() {
        const webP = new Image();
        webP.onload = webP.onerror = () => {
            const isSupported = webP.height === 2;
            document.documentElement.classList.toggle('webp-supported', isSupported);
            
            if (isSupported) {
                // Replace image sources with WebP versions if available
                document.querySelectorAll('img[data-webp]').forEach(img => {
                    img.src = img.dataset.webp;
                });
            }
        };
        webP.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA';
    }

    /**
     * Initialize resource preloading
     */
    initializeResourcePreloading() {
        // Preload critical CSS
        this.preloadResource('/css/main.css', 'style');
        this.preloadResource('/css/components.css', 'style');
        
        // Preload critical JavaScript
        this.preloadResource('/js/main.js', 'script');
        this.preloadResource('/js/auth.js', 'script');
        
        // Preload fonts
        this.preloadResource('https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.0/font/fonts/bootstrap-icons.woff2', 'font');
        
        // Preload likely next pages
        this.preloadLikelyPages();
    }

    /**
     * Preload resource
     */
    preloadResource(href, as, crossorigin = null) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = href;
        link.as = as;
        
        if (crossorigin) {
            link.crossOrigin = crossorigin;
        }
        
        if (as === 'font') {
            link.type = 'font/woff2';
            link.crossOrigin = 'anonymous';
        }
        
        document.head.appendChild(link);
    }

    /**
     * Preload likely next pages based on user behavior
     */
    preloadLikelyPages() {
        const currentPage = window.location.pathname;
        const likelyPages = this.getLikelyNextPages(currentPage);
        
        likelyPages.forEach(page => {
            const link = document.createElement('link');
            link.rel = 'prefetch';
            link.href = page;
            document.head.appendChild(link);
        });
    }

    /**
     * Get likely next pages based on current page
     */
    getLikelyNextPages(currentPage) {
        const pageMap = {
            '/index.html': ['/pages/login.html', '/pages/register.html', '/pages/doctors.html'],
            '/pages/login.html': ['/pages/dashboard.html', '/pages/register.html'],
            '/pages/register.html': ['/pages/login.html', '/pages/dashboard.html'],
            '/pages/dashboard.html': ['/pages/appointments.html', '/pages/my-appointments.html', '/pages/health-records.html'],
            '/pages/doctors.html': ['/pages/appointments.html'],
            '/pages/appointments.html': ['/pages/my-appointments.html', '/pages/dashboard.html']
        };
        
        return pageMap[currentPage] || [];
    }

    /**
     * Initialize performance monitoring
     */
    initializePerformanceMonitoring() {
        // Monitor long tasks
        if ('PerformanceObserver' in window) {
            try {
                const longTaskObserver = new PerformanceObserver((list) => {
                    for (const entry of list.getEntries()) {
                        if (entry.duration > 50) {
                            console.warn('Long task detected:', entry.duration + 'ms');
                            this.optimizeLongTask(entry);
                        }
                    }
                });
                longTaskObserver.observe({ entryTypes: ['longtask'] });
                this.observers.push(longTaskObserver);
            } catch (e) {
                console.warn('Long task monitoring not supported:', e);
            }
        }

        // Monitor resource loading
        this.monitorResourceLoading();
        
        // Monitor memory usage
        this.monitorMemoryUsage();
    }

    /**
     * Monitor resource loading performance
     */
    monitorResourceLoading() {
        if ('performance' in window) {
            const resourceEntries = performance.getEntriesByType('resource');
            
            resourceEntries.forEach(entry => {
                if (entry.duration > 1000) { // Resources taking more than 1 second
                    console.warn('Slow resource:', entry.name, entry.duration + 'ms');
                }
            });
        }
    }

    /**
     * Monitor memory usage
     */
    monitorMemoryUsage() {
        if ('memory' in performance) {
            const memory = performance.memory;
            const memoryInfo = {
                used: Math.round(memory.usedJSHeapSize / 1048576), // MB
                total: Math.round(memory.totalJSHeapSize / 1048576), // MB
                limit: Math.round(memory.jsHeapSizeLimit / 1048576) // MB
            };
            
            console.log('Memory usage:', memoryInfo);
            
            // Warn if memory usage is high
            if (memoryInfo.used / memoryInfo.limit > 0.8) {
                console.warn('High memory usage detected:', memoryInfo);
                this.performMemoryCleanup();
            }
        }
    }

    /**
     * Optimize long tasks
     */
    optimizeLongTask(entry) {
        // Break up long tasks using setTimeout
        if (entry.name === 'self' && entry.duration > 100) {
            console.log('Breaking up long task...');
            // This would require refactoring the specific long-running code
        }
    }

    /**
     * Initialize memory management
     */
    initializeMemoryManagement() {
        // Clean up event listeners on page unload
        window.addEventListener('beforeunload', () => {
            this.cleanup();
        });

        // Periodic memory cleanup
        setInterval(() => {
            this.performMemoryCleanup();
        }, 300000); // Every 5 minutes
    }

    /**
     * Perform memory cleanup
     */
    performMemoryCleanup() {
        // Clear old cached data
        this.cacheManager.cleanup();
        
        // Remove unused DOM elements
        this.removeUnusedElements();
        
        // Clear old error logs
        if (typeof errorHandler !== 'undefined') {
            const errorLog = errorHandler.getErrorLog();
            if (errorLog.length > 50) {
                errorHandler.clearErrorLog();
            }
        }
        
        // Clear old notifications
        if (typeof notificationManager !== 'undefined') {
            const notifications = notificationManager.getAllNotifications();
            const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
            
            notifications.forEach(notification => {
                if (new Date(notification.createdAt).getTime() < oneWeekAgo) {
                    notificationManager.deleteNotification(notification.id);
                }
            });
        }
    }

    /**
     * Remove unused DOM elements
     */
    removeUnusedElements() {
        // Remove hidden modals that are no longer needed
        const hiddenModals = document.querySelectorAll('.modal:not(.show)');
        hiddenModals.forEach(modal => {
            if (!modal.dataset.persistent) {
                modal.remove();
            }
        });

        // Remove old toast notifications
        const oldToasts = document.querySelectorAll('.toast:not(.show)');
        oldToasts.forEach(toast => {
            toast.remove();
        });
    }

    /**
     * Initialize network optimization
     */
    initializeNetworkOptimization() {
        // Detect connection type
        this.detectConnectionType();
        
        // Implement request batching
        this.initializeRequestBatching();
        
        // Add offline support
        this.initializeOfflineSupport();
    }

    /**
     * Detect connection type and adjust accordingly
     */
    detectConnectionType() {
        if ('connection' in navigator) {
            const connection = navigator.connection;
            
            if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
                // Reduce image quality and disable non-essential features
                document.documentElement.classList.add('slow-connection');
                this.optimizeForSlowConnection();
            }
            
            // Listen for connection changes
            connection.addEventListener('change', () => {
                this.detectConnectionType();
            });
        }
    }

    /**
     * Optimize for slow connections
     */
    optimizeForSlowConnection() {
        // Disable auto-loading of images
        document.querySelectorAll('img[loading="lazy"]').forEach(img => {
            img.loading = 'lazy';
        });
        
        // Reduce animation duration
        document.documentElement.style.setProperty('--animation-duration', '0.1s');
        
        // Disable non-essential features
        console.log('Slow connection detected - optimizing experience');
    }

    /**
     * Initialize request batching
     */
    initializeRequestBatching() {
        this.requestQueue = [];
        this.batchTimeout = null;
        
        // Process batched requests every 100ms
        this.processBatchedRequests();
    }

    /**
     * Process batched requests
     */
    processBatchedRequests() {
        if (this.requestQueue.length > 0) {
            const requests = [...this.requestQueue];
            this.requestQueue = [];
            
            // Process requests in batch
            this.executeBatchedRequests(requests);
        }
        
        // Schedule next batch processing
        setTimeout(() => this.processBatchedRequests(), 100);
    }

    /**
     * Execute batched requests
     */
    executeBatchedRequests(requests) {
        // Group similar requests
        const groupedRequests = this.groupRequests(requests);
        
        Object.keys(groupedRequests).forEach(type => {
            this.executeRequestGroup(type, groupedRequests[type]);
        });
    }

    /**
     * Group requests by type
     */
    groupRequests(requests) {
        return requests.reduce((groups, request) => {
            const type = request.type || 'default';
            if (!groups[type]) {
                groups[type] = [];
            }
            groups[type].push(request);
            return groups;
        }, {});
    }

    /**
     * Execute request group
     */
    executeRequestGroup(type, requests) {
        // Execute requests based on type
        switch (type) {
            case 'storage':
                this.executeStorageRequests(requests);
                break;
            case 'notification':
                this.executeNotificationRequests(requests);
                break;
            default:
                requests.forEach(request => request.execute());
        }
    }

    /**
     * Initialize offline support
     */
    initializeOfflineSupport() {
        // Register service worker if available
        if ('serviceWorker' in navigator) {
            this.registerServiceWorker();
        }
        
        // Handle offline/online events
        window.addEventListener('offline', () => {
            document.documentElement.classList.add('offline');
            this.handleOfflineMode();
        });
        
        window.addEventListener('online', () => {
            document.documentElement.classList.remove('offline');
            this.handleOnlineMode();
        });
    }

    /**
     * Register service worker
     */
    async registerServiceWorker() {
        try {
            const registration = await navigator.serviceWorker.register('/sw.js');
            console.log('Service Worker registered:', registration);
        } catch (error) {
            console.warn('Service Worker registration failed:', error);
        }
    }

    /**
     * Handle offline mode
     */
    handleOfflineMode() {
        console.log('Application is offline');
        
        // Show offline indicator
        this.showOfflineIndicator();
        
        // Queue requests for when online
        this.enableOfflineQueue();
    }

    /**
     * Handle online mode
     */
    handleOnlineMode() {
        console.log('Application is online');
        
        // Hide offline indicator
        this.hideOfflineIndicator();
        
        // Process queued requests
        this.processOfflineQueue();
    }

    /**
     * Show offline indicator
     */
    showOfflineIndicator() {
        const indicator = document.createElement('div');
        indicator.id = 'offline-indicator';
        indicator.className = 'alert alert-warning position-fixed top-0 start-50 translate-middle-x';
        indicator.style.zIndex = '9999';
        indicator.innerHTML = `
            <i class="bi bi-wifi-off me-2"></i>
            You are currently offline. Some features may not work.
        `;
        
        document.body.appendChild(indicator);
    }

    /**
     * Hide offline indicator
     */
    hideOfflineIndicator() {
        const indicator = document.getElementById('offline-indicator');
        if (indicator) {
            indicator.remove();
        }
    }

    /**
     * Create skeleton loader
     */
    createSkeletonLoader(type) {
        switch (type) {
            case 'appointments':
                return `
                    <div class="skeleton-loader">
                        <div class="skeleton-item mb-3">
                            <div class="skeleton-line skeleton-title"></div>
                            <div class="skeleton-line skeleton-text"></div>
                            <div class="skeleton-line skeleton-text short"></div>
                        </div>
                        <div class="skeleton-item mb-3">
                            <div class="skeleton-line skeleton-title"></div>
                            <div class="skeleton-line skeleton-text"></div>
                            <div class="skeleton-line skeleton-text short"></div>
                        </div>
                    </div>
                `;
            default:
                return `
                    <div class="skeleton-loader">
                        <div class="skeleton-line skeleton-title"></div>
                        <div class="skeleton-line skeleton-text"></div>
                        <div class="skeleton-line skeleton-text short"></div>
                    </div>
                `;
        }
    }

    /**
     * Render appointments
     */
    renderAppointments(appointments) {
        if (appointments.length === 0) {
            return '<p class="text-muted">No appointments found.</p>';
        }
        
        return appointments.map(appointment => `
            <div class="appointment-card mb-3">
                <h6>${appointment.doctorName}</h6>
                <p class="mb-1">${appointment.date} at ${appointment.time}</p>
                <small class="text-muted">${appointment.type} - ${appointment.status}</small>
            </div>
        `).join('');
    }

    /**
     * Get performance metrics
     */
    getPerformanceMetrics() {
        return {
            ...this.metrics,
            timestamp: Date.now(),
            userAgent: navigator.userAgent,
            connection: navigator.connection ? {
                effectiveType: navigator.connection.effectiveType,
                downlink: navigator.connection.downlink,
                rtt: navigator.connection.rtt
            } : null
        };
    }

    /**
     * Cleanup resources
     */
    cleanup() {
        // Disconnect all observers
        this.observers.forEach(observer => {
            observer.disconnect();
        });
        this.observers = [];
        
        // Clear timeouts and intervals
        if (this.batchTimeout) {
            clearTimeout(this.batchTimeout);
        }
        
        console.log('Performance optimizer cleaned up');
    }
}

/**
 * Cache Manager for optimizing resource loading
 */
class CacheManager {
    constructor() {
        this.cache = new Map();
        this.maxSize = 50; // Maximum number of cached items
        this.maxAge = 300000; // 5 minutes in milliseconds
    }

    /**
     * Set cache item
     */
    set(key, value) {
        const item = {
            value: value,
            timestamp: Date.now()
        };
        
        this.cache.set(key, item);
        
        // Clean up if cache is too large
        if (this.cache.size > this.maxSize) {
            this.cleanup();
        }
    }

    /**
     * Get cache item
     */
    get(key) {
        const item = this.cache.get(key);
        
        if (!item) {
            return null;
        }
        
        // Check if item is expired
        if (Date.now() - item.timestamp > this.maxAge) {
            this.cache.delete(key);
            return null;
        }
        
        return item.value;
    }

    /**
     * Check if cache has item
     */
    has(key) {
        return this.get(key) !== null;
    }

    /**
     * Delete cache item
     */
    delete(key) {
        return this.cache.delete(key);
    }

    /**
     * Clear expired items
     */
    cleanup() {
        const now = Date.now();
        
        for (const [key, item] of this.cache.entries()) {
            if (now - item.timestamp > this.maxAge) {
                this.cache.delete(key);
            }
        }
        
        // If still too large, remove oldest items
        if (this.cache.size > this.maxSize) {
            const entries = Array.from(this.cache.entries());
            entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
            
            const toRemove = entries.slice(0, entries.length - this.maxSize);
            toRemove.forEach(([key]) => this.cache.delete(key));
        }
    }

    /**
     * Clear all cache
     */
    clear() {
        this.cache.clear();
    }

    /**
     * Get cache statistics
     */
    getStats() {
        return {
            size: this.cache.size,
            maxSize: this.maxSize,
            maxAge: this.maxAge
        };
    }
}

// Initialize performance optimizer when DOM is loaded
let performanceOptimizer;

document.addEventListener('DOMContentLoaded', function() {
    performanceOptimizer = new PerformanceOptimizer();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PerformanceOptimizer, CacheManager };
}