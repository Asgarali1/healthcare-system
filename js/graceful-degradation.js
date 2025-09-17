/**
 * Graceful Degradation System for Healthcare Management System
 * Provides fallbacks for unsupported features and ensures basic functionality
 */

class GracefulDegradation {
    constructor() {
        this.featureSupport = {};
        this.fallbacksEnabled = {};
        this.degradationLevel = 'none'; // none, partial, full
        
        this.initialize();
    }

    /**
     * Initialize feature detection and fallbacks
     */
    initialize() {
        this.detectFeatureSupport();
        this.setupFallbacks();
        this.determineDegradationLevel();
        this.applyDegradations();
        
        console.log('Graceful degradation initialized:', {
            level: this.degradationLevel,
            support: this.featureSupport
        });
    }

    /**
     * Detect browser feature support
     */
    detectFeatureSupport() {
        this.featureSupport = {
            // Storage features
            localStorage: this.testLocalStorage(),
            sessionStorage: this.testSessionStorage(),
            indexedDB: this.testIndexedDB(),
            
            // Media features
            webRTC: this.testWebRTC(),
            mediaDevices: this.testMediaDevices(),
            getUserMedia: this.testGetUserMedia(),
            
            // Modern JavaScript features
            es6: this.testES6(),
            fetch: this.testFetch(),
            promises: this.testPromises(),
            asyncAwait: this.testAsyncAwait(),
            
            // CSS features
            flexbox: this.testFlexbox(),
            grid: this.testGrid(),
            customProperties: this.testCustomProperties(),
            
            // HTML5 features
            canvas: this.testCanvas(),
            svg: this.testSVG(),
            formValidation: this.testFormValidation(),
            inputTypes: this.testInputTypes(),
            
            // Network features
            serviceWorker: this.testServiceWorker(),
            webSockets: this.testWebSockets(),
            
            // Device features
            geolocation: this.testGeolocation(),
            deviceOrientation: this.testDeviceOrientation(),
            touchEvents: this.testTouchEvents(),
            
            // Performance features
            intersectionObserver: this.testIntersectionObserver(),
            mutationObserver: this.testMutationObserver(),
            
            // Security features
            crypto: this.testCrypto(),
            
            // Bootstrap and jQuery (if used)
            bootstrap: this.testBootstrap(),
            jquery: this.testJQuery()
        };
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
     * Test WebRTC support
     */
    testWebRTC() {
        return !!(window.RTCPeerConnection || window.webkitRTCPeerConnection || window.mozRTCPeerConnection);
    }

    /**
     * Test MediaDevices support
     */
    testMediaDevices() {
        return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    }

    /**
     * Test getUserMedia support
     */
    testGetUserMedia() {
        return !!(navigator.getUserMedia || navigator.webkitGetUserMedia || navigator.mozGetUserMedia);
    }

    /**
     * Test ES6 support
     */
    testES6() {
        try {
            eval('const test = () => {}; class Test {}');
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * Test Fetch API support
     */
    testFetch() {
        return 'fetch' in window;
    }

    /**
     * Test Promises support
     */
    testPromises() {
        return 'Promise' in window;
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
     * Test Flexbox support
     */
    testFlexbox() {
        const element = document.createElement('div');
        element.style.display = 'flex';
        return element.style.display === 'flex';
    }

    /**
     * Test CSS Grid support
     */
    testGrid() {
        const element = document.createElement('div');
        element.style.display = 'grid';
        return element.style.display === 'grid';
    }

    /**
     * Test CSS Custom Properties support
     */
    testCustomProperties() {
        return window.CSS && CSS.supports && CSS.supports('--test', 'test');
    }

    /**
     * Test Canvas support
     */
    testCanvas() {
        const element = document.createElement('canvas');
        return !!(element.getContext && element.getContext('2d'));
    }

    /**
     * Test SVG support
     */
    testSVG() {
        return !!(document.createElementNS && document.createElementNS('http://www.w3.org/2000/svg', 'svg').createSVGRect);
    }

    /**
     * Test HTML5 form validation support
     */
    testFormValidation() {
        const input = document.createElement('input');
        return 'validity' in input && 'checkValidity' in input;
    }

    /**
     * Test HTML5 input types support
     */
    testInputTypes() {
        const input = document.createElement('input');
        const types = ['email', 'tel', 'url', 'date', 'time', 'number', 'range', 'color'];
        const support = {};
        
        types.forEach(type => {
            input.type = type;
            support[type] = input.type === type;
        });
        
        return support;
    }

    /**
     * Test Service Worker support
     */
    testServiceWorker() {
        return 'serviceWorker' in navigator;
    }

    /**
     * Test WebSocket support
     */
    testWebSockets() {
        return 'WebSocket' in window;
    }

    /**
     * Test Geolocation support
     */
    testGeolocation() {
        return 'geolocation' in navigator;
    }

    /**
     * Test Device Orientation support
     */
    testDeviceOrientation() {
        return 'DeviceOrientationEvent' in window;
    }

    /**
     * Test Touch Events support
     */
    testTouchEvents() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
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
     * Test Crypto support
     */
    testCrypto() {
        return 'crypto' in window && 'subtle' in window.crypto;
    }

    /**
     * Test Bootstrap support
     */
    testBootstrap() {
        return typeof bootstrap !== 'undefined';
    }

    /**
     * Test jQuery support
     */
    testJQuery() {
        return typeof jQuery !== 'undefined' || typeof $ !== 'undefined';
    }

    /**
     * Setup fallbacks for unsupported features
     */
    setupFallbacks() {
        this.setupStorageFallbacks();
        this.setupMediaFallbacks();
        this.setupJavaScriptFallbacks();
        this.setupCSSFallbacks();
        this.setupFormFallbacks();
        this.setupNetworkFallbacks();
    }

    /**
     * Setup storage fallbacks
     */
    setupStorageFallbacks() {
        if (!this.featureSupport.localStorage) {
            this.fallbacksEnabled.localStorage = true;
            this.createMemoryStorage();
        }

        if (!this.featureSupport.sessionStorage) {
            this.fallbacksEnabled.sessionStorage = true;
            this.createSessionMemoryStorage();
        }
    }

    /**
     * Create memory-based storage fallback
     */
    createMemoryStorage() {
        const memoryStorage = {
            data: {},
            setItem: function(key, value) {
                this.data[key] = String(value);
            },
            getItem: function(key) {
                return this.data[key] || null;
            },
            removeItem: function(key) {
                delete this.data[key];
            },
            clear: function() {
                this.data = {};
            },
            get length() {
                return Object.keys(this.data).length;
            },
            key: function(index) {
                const keys = Object.keys(this.data);
                return keys[index] || null;
            }
        };

        if (!window.localStorage) {
            window.localStorage = memoryStorage;
        }
    }

    /**
     * Create session memory storage fallback
     */
    createSessionMemoryStorage() {
        if (!window.sessionStorage) {
            window.sessionStorage = {
                data: {},
                setItem: function(key, value) {
                    this.data[key] = String(value);
                },
                getItem: function(key) {
                    return this.data[key] || null;
                },
                removeItem: function(key) {
                    delete this.data[key];
                },
                clear: function() {
                    this.data = {};
                }
            };
        }
    }

    /**
     * Setup media fallbacks
     */
    setupMediaFallbacks() {
        if (!this.featureSupport.webRTC || !this.featureSupport.mediaDevices) {
            this.fallbacksEnabled.videoCall = true;
            this.setupVideoCallFallback();
        }
    }

    /**
     * Setup video call fallback
     */
    setupVideoCallFallback() {
        // Create fallback message for video calls
        const style = document.createElement('style');
        style.textContent = `
            .video-call-fallback {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                min-height: 300px;
                background: #f8f9fa;
                border: 2px dashed #dee2e6;
                border-radius: 8px;
                text-align: center;
                padding: 2rem;
            }
            .video-call-fallback .icon {
                font-size: 3rem;
                color: #6c757d;
                margin-bottom: 1rem;
            }
            .video-call-fallback .title {
                font-size: 1.25rem;
                font-weight: 600;
                color: #495057;
                margin-bottom: 0.5rem;
            }
            .video-call-fallback .message {
                color: #6c757d;
                margin-bottom: 1rem;
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Setup JavaScript fallbacks
     */
    setupJavaScriptFallbacks() {
        if (!this.featureSupport.fetch) {
            this.fallbacksEnabled.fetch = true;
            this.setupFetchFallback();
        }

        if (!this.featureSupport.promises) {
            this.fallbacksEnabled.promises = true;
            this.setupPromiseFallback();
        }
    }

    /**
     * Setup fetch fallback using XMLHttpRequest
     */
    setupFetchFallback() {
        if (!window.fetch) {
            window.fetch = function(url, options = {}) {
                return new Promise((resolve, reject) => {
                    const xhr = new XMLHttpRequest();
                    xhr.open(options.method || 'GET', url);
                    
                    if (options.headers) {
                        Object.keys(options.headers).forEach(key => {
                            xhr.setRequestHeader(key, options.headers[key]);
                        });
                    }

                    xhr.onload = function() {
                        resolve({
                            ok: xhr.status >= 200 && xhr.status < 300,
                            status: xhr.status,
                            statusText: xhr.statusText,
                            text: () => Promise.resolve(xhr.responseText),
                            json: () => Promise.resolve(JSON.parse(xhr.responseText))
                        });
                    };

                    xhr.onerror = function() {
                        reject(new Error('Network error'));
                    };

                    xhr.send(options.body);
                });
            };
        }
    }

    /**
     * Setup Promise fallback (basic implementation)
     */
    setupPromiseFallback() {
        if (!window.Promise) {
            // Basic Promise polyfill (simplified)
            window.Promise = function(executor) {
                const self = this;
                self.state = 'pending';
                self.value = undefined;
                self.handlers = [];

                function resolve(value) {
                    if (self.state === 'pending') {
                        self.state = 'fulfilled';
                        self.value = value;
                        self.handlers.forEach(handle);
                        self.handlers = null;
                    }
                }

                function reject(reason) {
                    if (self.state === 'pending') {
                        self.state = 'rejected';
                        self.value = reason;
                        self.handlers.forEach(handle);
                        self.handlers = null;
                    }
                }

                function handle(handler) {
                    if (self.state === 'pending') {
                        self.handlers.push(handler);
                    } else {
                        if (self.state === 'fulfilled' && handler.onFulfilled) {
                            handler.onFulfilled(self.value);
                        }
                        if (self.state === 'rejected' && handler.onRejected) {
                            handler.onRejected(self.value);
                        }
                    }
                }

                this.then = function(onFulfilled, onRejected) {
                    return new Promise((resolve, reject) => {
                        handle({
                            onFulfilled: function(value) {
                                try {
                                    resolve(onFulfilled ? onFulfilled(value) : value);
                                } catch (ex) {
                                    reject(ex);
                                }
                            },
                            onRejected: function(reason) {
                                try {
                                    resolve(onRejected ? onRejected(reason) : reason);
                                } catch (ex) {
                                    reject(ex);
                                }
                            }
                        });
                    });
                };

                executor(resolve, reject);
            };
        }
    }

    /**
     * Setup CSS fallbacks
     */
    setupCSSFallbacks() {
        if (!this.featureSupport.flexbox) {
            this.fallbacksEnabled.flexbox = true;
            this.setupFlexboxFallback();
        }

        if (!this.featureSupport.grid) {
            this.fallbacksEnabled.grid = true;
            this.setupGridFallback();
        }
    }

    /**
     * Setup flexbox fallback
     */
    setupFlexboxFallback() {
        const style = document.createElement('style');
        style.textContent = `
            .d-flex { display: block; }
            .d-flex > * { display: inline-block; vertical-align: top; }
            .justify-content-center { text-align: center; }
            .justify-content-between > *:first-child { float: left; }
            .justify-content-between > *:last-child { float: right; }
            .align-items-center > * { vertical-align: middle; }
            .flex-column > * { display: block; }
        `;
        document.head.appendChild(style);
    }

    /**
     * Setup grid fallback
     */
    setupGridFallback() {
        const style = document.createElement('style');
        style.textContent = `
            .d-grid { display: block; }
            .d-grid > * { float: left; width: 100%; }
            .row::after { content: ""; display: table; clear: both; }
        `;
        document.head.appendChild(style);
    }

    /**
     * Setup form fallbacks
     */
    setupFormFallbacks() {
        if (!this.featureSupport.formValidation) {
            this.fallbacksEnabled.formValidation = true;
            this.setupFormValidationFallback();
        }

        if (!this.featureSupport.inputTypes.date) {
            this.fallbacksEnabled.dateInput = true;
            this.setupDateInputFallback();
        }
    }

    /**
     * Setup form validation fallback
     */
    setupFormValidationFallback() {
        // Enhanced form validation will be handled by form-validator.js
        document.addEventListener('DOMContentLoaded', () => {
            const forms = document.querySelectorAll('form');
            forms.forEach(form => {
                if (!form.hasAttribute('data-validate-form')) {
                    form.setAttribute('data-validate-form', 'true');
                }
            });
        });
    }

    /**
     * Setup date input fallback
     */
    setupDateInputFallback() {
        document.addEventListener('DOMContentLoaded', () => {
            const dateInputs = document.querySelectorAll('input[type="date"]');
            dateInputs.forEach(input => {
                if (input.type !== 'date') {
                    // Browser doesn't support date input, convert to text
                    input.type = 'text';
                    input.placeholder = 'YYYY-MM-DD';
                    input.pattern = '\\d{4}-\\d{2}-\\d{2}';
                    
                    // Add date validation
                    input.addEventListener('blur', function() {
                        const value = this.value;
                        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
                        
                        if (value && !dateRegex.test(value)) {
                            this.setCustomValidity('Please enter a valid date in YYYY-MM-DD format');
                        } else {
                            this.setCustomValidity('');
                        }
                    });
                }
            });
        });
    }

    /**
     * Setup network fallbacks
     */
    setupNetworkFallbacks() {
        // Monitor network status
        if ('onLine' in navigator) {
            window.addEventListener('online', () => {
                this.handleNetworkRestore();
            });

            window.addEventListener('offline', () => {
                this.handleNetworkLoss();
            });
        }
    }

    /**
     * Handle network loss
     */
    handleNetworkLoss() {
        document.body.classList.add('offline-mode');
        
        // Show offline indicator
        this.showOfflineIndicator();
        
        // Disable network-dependent features
        this.disableNetworkFeatures();
    }

    /**
     * Handle network restore
     */
    handleNetworkRestore() {
        document.body.classList.remove('offline-mode');
        
        // Hide offline indicator
        this.hideOfflineIndicator();
        
        // Re-enable network-dependent features
        this.enableNetworkFeatures();
    }

    /**
     * Show offline indicator
     */
    showOfflineIndicator() {
        let indicator = document.getElementById('offline-indicator');
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'offline-indicator';
            indicator.className = 'alert alert-warning position-fixed top-0 start-50 translate-middle-x mt-3';
            indicator.style.zIndex = '9999';
            indicator.innerHTML = `
                <i class="bi bi-wifi-off me-2"></i>
                You are currently offline. Some features may not work properly.
            `;
            document.body.appendChild(indicator);
        }
        indicator.style.display = 'block';
    }

    /**
     * Hide offline indicator
     */
    hideOfflineIndicator() {
        const indicator = document.getElementById('offline-indicator');
        if (indicator) {
            indicator.style.display = 'none';
        }
    }

    /**
     * Disable network-dependent features
     */
    disableNetworkFeatures() {
        // Disable forms that require network
        const networkForms = document.querySelectorAll('[data-requires-network]');
        networkForms.forEach(form => {
            form.style.opacity = '0.5';
            form.style.pointerEvents = 'none';
        });

        // Disable network buttons
        const networkButtons = document.querySelectorAll('[data-requires-network]');
        networkButtons.forEach(button => {
            button.disabled = true;
        });
    }

    /**
     * Enable network-dependent features
     */
    enableNetworkFeatures() {
        // Re-enable forms
        const networkForms = document.querySelectorAll('[data-requires-network]');
        networkForms.forEach(form => {
            form.style.opacity = '';
            form.style.pointerEvents = '';
        });

        // Re-enable buttons
        const networkButtons = document.querySelectorAll('[data-requires-network]');
        networkButtons.forEach(button => {
            button.disabled = false;
        });
    }

    /**
     * Determine overall degradation level
     */
    determineDegradationLevel() {
        const criticalFeatures = [
            'localStorage', 'es6', 'promises', 'flexbox'
        ];
        
        const importantFeatures = [
            'fetch', 'formValidation', 'webRTC', 'mediaDevices'
        ];

        const missingCritical = criticalFeatures.filter(
            feature => !this.featureSupport[feature]
        );
        
        const missingImportant = importantFeatures.filter(
            feature => !this.featureSupport[feature]
        );

        if (missingCritical.length > 2) {
            this.degradationLevel = 'full';
        } else if (missingCritical.length > 0 || missingImportant.length > 2) {
            this.degradationLevel = 'partial';
        } else {
            this.degradationLevel = 'none';
        }
    }

    /**
     * Apply degradations based on level
     */
    applyDegradations() {
        document.body.setAttribute('data-degradation-level', this.degradationLevel);

        if (this.degradationLevel === 'full') {
            this.applyFullDegradation();
        } else if (this.degradationLevel === 'partial') {
            this.applyPartialDegradation();
        }
    }

    /**
     * Apply full degradation
     */
    applyFullDegradation() {
        // Show compatibility warning
        this.showCompatibilityWarning();
        
        // Disable advanced features
        this.disableAdvancedFeatures();
        
        // Use basic styling
        this.applyBasicStyling();
    }

    /**
     * Apply partial degradation
     */
    applyPartialDegradation() {
        // Show minor compatibility notice
        this.showMinorCompatibilityNotice();
        
        // Disable specific unsupported features
        this.disableUnsupportedFeatures();
    }

    /**
     * Show compatibility warning
     */
    showCompatibilityWarning() {
        const warning = document.createElement('div');
        warning.className = 'alert alert-warning compatibility-warning';
        warning.innerHTML = `
            <h5><i class="bi bi-exclamation-triangle me-2"></i>Browser Compatibility Notice</h5>
            <p>Your browser doesn't support some modern features. The system will work with basic functionality, but some features may be limited.</p>
            <p><strong>For the best experience, please update your browser or use a modern browser like Chrome, Firefox, or Safari.</strong></p>
        `;
        
        document.body.insertBefore(warning, document.body.firstChild);
    }

    /**
     * Show minor compatibility notice
     */
    showMinorCompatibilityNotice() {
        console.warn('Some browser features are not supported. Fallbacks have been enabled.');
    }

    /**
     * Disable advanced features
     */
    disableAdvancedFeatures() {
        // Hide video call features
        const videoElements = document.querySelectorAll('[data-feature="video-call"]');
        videoElements.forEach(element => {
            element.style.display = 'none';
        });

        // Simplify animations
        const style = document.createElement('style');
        style.textContent = `
            * { 
                animation: none !important; 
                transition: none !important; 
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Disable specific unsupported features
     */
    disableUnsupportedFeatures() {
        Object.keys(this.featureSupport).forEach(feature => {
            if (!this.featureSupport[feature]) {
                const elements = document.querySelectorAll(`[data-requires="${feature}"]`);
                elements.forEach(element => {
                    element.style.display = 'none';
                });
            }
        });
    }

    /**
     * Apply basic styling for old browsers
     */
    applyBasicStyling() {
        const style = document.createElement('style');
        style.textContent = `
            .container { max-width: 1200px; margin: 0 auto; padding: 0 15px; }
            .row { margin: 0 -15px; }
            .col, [class*="col-"] { padding: 0 15px; float: left; }
            .col-12 { width: 100%; }
            .col-6 { width: 50%; }
            .col-4 { width: 33.333%; }
            .col-3 { width: 25%; }
            .btn { 
                display: inline-block; 
                padding: 8px 16px; 
                background: #007bff; 
                color: white; 
                text-decoration: none; 
                border: none; 
                cursor: pointer; 
            }
            .btn:hover { background: #0056b3; }
            .form-control { 
                width: 100%; 
                padding: 8px; 
                border: 1px solid #ccc; 
                box-sizing: border-box; 
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Get degradation report
     */
    getDegradationReport() {
        return {
            level: this.degradationLevel,
            featureSupport: this.featureSupport,
            fallbacksEnabled: this.fallbacksEnabled,
            recommendations: this.getRecommendations()
        };
    }

    /**
     * Get recommendations for improving compatibility
     */
    getRecommendations() {
        const recommendations = [];

        if (!this.featureSupport.localStorage) {
            recommendations.push('Enable cookies and local storage for data persistence');
        }

        if (!this.featureSupport.webRTC) {
            recommendations.push('Update your browser to use video calling features');
        }

        if (!this.featureSupport.es6) {
            recommendations.push('Update to a modern browser for better performance');
        }

        if (this.degradationLevel === 'full') {
            recommendations.push('Consider updating your browser for the full experience');
        }

        return recommendations;
    }
}

// Create global graceful degradation instance
const gracefulDegradation = new GracefulDegradation();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GracefulDegradation;
}