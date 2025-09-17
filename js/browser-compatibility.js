/**
 * Cross-Browser Compatibility System for Healthcare Management System
 * Handles browser-specific issues and provides polyfills
 */

class CrossBrowserCompatibility {
    constructor() {
        this.browserInfo = this.detectBrowser();
        this.supportedFeatures = {};
        this.polyfills = [];
        this.isInitialized = false;
        
        this.initialize();
    }

    /**
     * Initialize cross-browser compatibility
     */
    initialize() {
        if (this.isInitialized) return;

        console.log('🌐 Initializing cross-browser compatibility...');
        console.log('Browser detected:', this.browserInfo);

        // Detect feature support
        this.detectFeatureSupport();
        
        // Apply polyfills
        this.applyPolyfills();
        
        // Apply browser-specific fixes
        this.applyBrowserSpecificFixes();
        
        // Initialize fallbacks
        this.initializeFallbacks();
        
        // Add browser classes to document
        this.addBrowserClasses();
        
        this.isInitialized = true;
        console.log('✅ Cross-browser compatibility initialized');
    }

    /**
     * Detect browser information
     */
    detectBrowser() {
        const userAgent = navigator.userAgent;
        const browserInfo = {
            name: 'unknown',
            version: 'unknown',
            engine: 'unknown',
            isMobile: /Mobile|Android|iPhone|iPad/.test(userAgent),
            isTablet: /iPad|Android.*Tablet/.test(userAgent)
        };

        // Detect browser name and version
        if (userAgent.includes('Chrome') && !userAgent.includes('Edg')) {
            browserInfo.name = 'chrome';
            browserInfo.version = this.extractVersion(userAgent, /Chrome\/(\d+)/);
            browserInfo.engine = 'blink';
        } else if (userAgent.includes('Firefox')) {
            browserInfo.name = 'firefox';
            browserInfo.version = this.extractVersion(userAgent, /Firefox\/(\d+)/);
            browserInfo.engine = 'gecko';
        } else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) {
            browserInfo.name = 'safari';
            browserInfo.version = this.extractVersion(userAgent, /Version\/(\d+)/);
            browserInfo.engine = 'webkit';
        } else if (userAgent.includes('Edg')) {
            browserInfo.name = 'edge';
            browserInfo.version = this.extractVersion(userAgent, /Edg\/(\d+)/);
            browserInfo.engine = 'blink';
        } else if (userAgent.includes('MSIE') || userAgent.includes('Trident')) {
            browserInfo.name = 'ie';
            browserInfo.version = this.extractVersion(userAgent, /(?:MSIE |rv:)(\d+)/);
            browserInfo.engine = 'trident';
        }

        return browserInfo;
    }

    /**
     * Extract version number from user agent
     */
    extractVersion(userAgent, regex) {
        const match = userAgent.match(regex);
        return match ? parseInt(match[1]) : 'unknown';
    }

    /**
     * Detect feature support
     */
    detectFeatureSupport() {
        this.supportedFeatures = {
            // ES6+ Features
            arrow_functions: this.testArrowFunctions(),
            template_literals: this.testTemplateLiterals(),
            destructuring: this.testDestructuring(),
            spread_operator: this.testSpreadOperator(),
            async_await: this.testAsyncAwait(),
            
            // Web APIs
            local_storage: this.testLocalStorage(),
            session_storage: this.testSessionStorage(),
            indexed_db: this.testIndexedDB(),
            web_workers: this.testWebWorkers(),
            service_worker: this.testServiceWorker(),
            push_notifications: this.testPushNotifications(),
            geolocation: this.testGeolocation(),
            
            // CSS Features
            css_grid: this.testCSSGrid(),
            css_flexbox: this.testCSSFlexbox(),
            css_variables: this.testCSSVariables(),
            css_transforms: this.testCSSTransforms(),
            css_animations: this.testCSSAnimations(),
            
            // Media Features
            webrtc: this.testWebRTC(),
            media_devices: this.testMediaDevices(),
            screen_capture: this.testScreenCapture(),
            
            // Performance APIs
            performance_observer: this.testPerformanceObserver(),
            intersection_observer: this.testIntersectionObserver(),
            mutation_observer: this.testMutationObserver(),
            
            // Network Features
            fetch_api: this.testFetchAPI(),
            websockets: this.testWebSockets(),
            
            // Security Features
            crypto_api: this.testCryptoAPI(),
            
            // Input Features
            touch_events: this.testTouchEvents(),
            pointer_events: this.testPointerEvents()
        };

        console.log('Feature support detected:', this.supportedFeatures);
    }

    /**
     * Test arrow functions support
     */
    testArrowFunctions() {
        try {
            eval('(() => {})');
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * Test template literals support
     */
    testTemplateLiterals() {
        try {
            eval('`template`');
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * Test destructuring support
     */
    testDestructuring() {
        try {
            eval('const {a} = {a: 1}');
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * Test spread operator support
     */
    testSpreadOperator() {
        try {
            eval('[...[], 1]');
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * Test async/await support
     */
    testAsyncAwait() {
        try {
            eval('async function test() { await Promise.resolve(); }');
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * Test localStorage support
     */
    testLocalStorage() {
        try {
            const test = '__test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * Test sessionStorage support
     */
    testSessionStorage() {
        try {
            const test = '__test__';
            sessionStorage.setItem(test, test);
            sessionStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * Test IndexedDB support
     */
    testIndexedDB() {
        return 'indexedDB' in window;
    }

    /**
     * Test Web Workers support
     */
    testWebWorkers() {
        return 'Worker' in window;
    }

    /**
     * Test Service Worker support
     */
    testServiceWorker() {
        return 'serviceWorker' in navigator;
    }

    /**
     * Test Push Notifications support
     */
    testPushNotifications() {
        return 'Notification' in window && 'PushManager' in window;
    }

    /**
     * Test Geolocation support
     */
    testGeolocation() {
        return 'geolocation' in navigator;
    }

    /**
     * Test CSS Grid support
     */
    testCSSGrid() {
        return window.CSS && CSS.supports('display', 'grid');
    }

    /**
     * Test CSS Flexbox support
     */
    testCSSFlexbox() {
        return window.CSS && CSS.supports('display', 'flex');
    }

    /**
     * Test CSS Variables support
     */
    testCSSVariables() {
        return window.CSS && CSS.supports('--test', 'value');
    }

    /**
     * Test CSS Transforms support
     */
    testCSSTransforms() {
        return window.CSS && CSS.supports('transform', 'translateX(1px)');
    }

    /**
     * Test CSS Animations support
     */
    testCSSAnimations() {
        return window.CSS && CSS.supports('animation', 'test 1s');
    }

    /**
     * Test WebRTC support
     */
    testWebRTC() {
        return 'RTCPeerConnection' in window || 'webkitRTCPeerConnection' in window;
    }

    /**
     * Test Media Devices support
     */
    testMediaDevices() {
        return 'mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices;
    }

    /**
     * Test Screen Capture support
     */
    testScreenCapture() {
        return 'mediaDevices' in navigator && 'getDisplayMedia' in navigator.mediaDevices;
    }

    /**
     * Test Performance Observer support
     */
    testPerformanceObserver() {
        return 'PerformanceObserver' in window;
    }

    /**
     * Test Intersection Observer support
     */
    testIntersectionObserver() {
        return 'IntersectionObserver' in window;
    }

    /**
     * Test Mutation Observer support
     */
    testMutationObserver() {
        return 'MutationObserver' in window;
    }

    /**
     * Test Fetch API support
     */
    testFetchAPI() {
        return 'fetch' in window;
    }

    /**
     * Test WebSockets support
     */
    testWebSockets() {
        return 'WebSocket' in window;
    }

    /**
     * Test Crypto API support
     */
    testCryptoAPI() {
        return 'crypto' in window && 'subtle' in window.crypto;
    }

    /**
     * Test Touch Events support
     */
    testTouchEvents() {
        return 'ontouchstart' in window;
    }

    /**
     * Test Pointer Events support
     */
    testPointerEvents() {
        return 'onpointerdown' in window;
    }

    /**
     * Apply polyfills for missing features
     */
    applyPolyfills() {
        // Polyfill for Array.from
        if (!Array.from) {
            this.polyfillArrayFrom();
        }

        // Polyfill for Object.assign
        if (!Object.assign) {
            this.polyfillObjectAssign();
        }

        // Polyfill for Promise
        if (!window.Promise) {
            this.polyfillPromise();
        }

        // Polyfill for Fetch API
        if (!this.supportedFeatures.fetch_api) {
            this.polyfillFetch();
        }

        // Polyfill for CSS.supports
        if (!window.CSS || !CSS.supports) {
            this.polyfillCSSSupports();
        }

        // Polyfill for Element.closest
        if (!Element.prototype.closest) {
            this.polyfillElementClosest();
        }

        // Polyfill for Element.matches
        if (!Element.prototype.matches) {
            this.polyfillElementMatches();
        }

        console.log('Applied polyfills:', this.polyfills);
    }

    /**
     * Polyfill Array.from
     */
    polyfillArrayFrom() {
        Array.from = function(arrayLike, mapFn, thisArg) {
            const items = Object(arrayLike);
            const len = parseInt(items.length) || 0;
            const result = new Array(len);
            
            for (let i = 0; i < len; i++) {
                const value = items[i];
                result[i] = mapFn ? mapFn.call(thisArg, value, i) : value;
            }
            
            return result;
        };
        this.polyfills.push('Array.from');
    }

    /**
     * Polyfill Object.assign
     */
    polyfillObjectAssign() {
        Object.assign = function(target, ...sources) {
            if (target == null) {
                throw new TypeError('Cannot convert undefined or null to object');
            }
            
            const to = Object(target);
            
            for (let i = 0; i < sources.length; i++) {
                const nextSource = sources[i];
                if (nextSource != null) {
                    for (const nextKey in nextSource) {
                        if (Object.prototype.hasOwnProperty.call(nextSource, nextKey)) {
                            to[nextKey] = nextSource[nextKey];
                        }
                    }
                }
            }
            
            return to;
        };
        this.polyfills.push('Object.assign');
    }

    /**
     * Apply browser-specific fixes
     */
    applyBrowserSpecificFixes() {
        switch (this.browserInfo.name) {
            case 'ie':
                this.applyIEFixes();
                break;
            case 'safari':
                this.applySafariFixes();
                break;
            case 'firefox':
                this.applyFirefoxFixes();
                break;
            case 'chrome':
                this.applyChromeFixes();
                break;
            case 'edge':
                this.applyEdgeFixes();
                break;
        }
    }

    /**
     * Apply Internet Explorer fixes
     */
    applyIEFixes() {
        // Fix for IE not supporting CSS Grid
        if (!this.supportedFeatures.css_grid) {
            document.documentElement.classList.add('no-css-grid');
        }
        
        // Fix for IE not supporting Flexbox properly
        if (!this.supportedFeatures.css_flexbox) {
            document.documentElement.classList.add('no-flexbox');
        }
        
        // Fix for IE console object
        if (!window.console) {
            window.console = {
                log: function() {},
                error: function() {},
                warn: function() {},
                info: function() {}
            };
        }
    }

    /**
     * Apply Safari fixes
     */
    applySafariFixes() {
        // Fix for Safari date input
        if (this.browserInfo.version < 14) {
            this.fixSafariDateInput();
        }
        
        // Fix for Safari video autoplay
        this.fixSafariVideoAutoplay();
    }

    /**
     * Apply Firefox fixes
     */
    applyFirefoxFixes() {
        // Fix for Firefox input number spinner
        this.fixFirefoxNumberInput();
    }

    /**
     * Apply Chrome fixes
     */
    applyChromeFixes() {
        // Fix for Chrome autofill styling
        this.fixChromeAutofill();
    }

    /**
     * Apply Edge fixes
     */
    applyEdgeFixes() {
        // Fix for Edge CSS Grid gaps
        if (this.browserInfo.version < 16) {
            this.fixEdgeCSSGrid();
        }
    }

    /**
     * Initialize fallbacks for unsupported features
     */
    initializeFallbacks() {
        // Fallback for CSS Grid
        if (!this.supportedFeatures.css_grid) {
            this.initializeFlexboxFallback();
        }
        
        // Fallback for local storage
        if (!this.supportedFeatures.local_storage) {
            this.initializeCookieFallback();
        }
    }

    /**
     * Add browser classes to document
     */
    addBrowserClasses() {
        const classes = [
            `browser-${this.browserInfo.name}`,
            `browser-version-${this.browserInfo.version}`,
            `engine-${this.browserInfo.engine}`
        ];
        
        if (this.browserInfo.isMobile) {
            classes.push('mobile-browser');
        }
        
        if (this.browserInfo.isTablet) {
            classes.push('tablet-browser');
        }
        
        document.documentElement.classList.add(...classes);
    }

    /**
     * Get compatibility report
     */
    getCompatibilityReport() {
        return {
            browser: this.browserInfo,
            supportedFeatures: this.supportedFeatures,
            appliedPolyfills: this.polyfills,
            timestamp: Date.now()
        };
    }
}

// Initialize cross-browser compatibility when DOM is loaded
let crossBrowserCompatibility;

document.addEventListener('DOMContentLoaded', function() {
    crossBrowserCompatibility = new CrossBrowserCompatibility();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CrossBrowserCompatibility;
}