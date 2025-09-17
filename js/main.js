// Healthcare Management System - Main JavaScript

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Healthcare Management System initialized');
    
    // Initialize page layout
    initializePageLayout();
    
    // Initialize navigation
    initializeNavigation();
    
    // Initialize responsive handlers
    initializeResponsiveHandlers();
    
    // Initialize any global event listeners
    initializeGlobalEvents();
});

// Initialize navigation component
function initializeNavigation() {
    const nav = document.getElementById('main-navigation');
    if (nav) {
        nav.innerHTML = createNavigationHTML();
        
        // Update navigation based on authentication status
        updateAuthNavigation();
        
        // Set active page highlighting
        setActiveNavigation();
        
        // Add notification badge if user is authenticated
        updateNotificationBadge();
    }
}

// Create navigation HTML structure
function createNavigationHTML() {
    return `
        <nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top">
            <div class="container">
                <a class="navbar-brand fw-bold" href="${getBasePath()}index.html">
                    <i class="ri-health-book-line me-2"></i>
                    Health<span class="text-secondary">Care</span>
                </a>
                
                <!-- Notification badge for mobile -->
                <div class="d-lg-none" id="mobile-notifications">
                    <!-- Mobile notification badge will be inserted here -->
                </div>
                
                <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
                    <span class="navbar-toggler-icon"></span>
                </button>
                
                <div class="collapse navbar-collapse" id="navbarNav">
                    <ul class="navbar-nav me-auto" id="main-nav-items">
                        <!-- Navigation items will be inserted here -->
                    </ul>
                    
                    <!-- Notification badge for desktop -->
                    <div class="navbar-nav me-3 d-none d-lg-flex" id="desktop-notifications">
                        <!-- Desktop notification badge will be inserted here -->
                    </div>
                    
                    <div class="navbar-nav" id="auth-nav">
                        <!-- Authentication links will be inserted here -->
                    </div>
                </div>
            </div>
        </nav>
    `;
}

// Get base path for navigation links
function getBasePath() {
    const currentPath = window.location.pathname;
    return currentPath.includes('/pages/') ? '../' : '';
}

// Update navigation items based on authentication status
function updateNavigationItems() {
    const navItems = document.getElementById('main-nav-items');
    const currentUser = getCurrentUser();
    const basePath = getBasePath();
    
    if (currentUser) {
        // Authenticated user navigation
        navItems.innerHTML = `
            <li class="nav-item">
                <a class="nav-link" href="${basePath}index.html" data-page="home">
                    <i class="bi bi-house me-1"></i>Home
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="${basePath}pages/dashboard.html" data-page="dashboard">
                    <i class="bi bi-speedometer2 me-1"></i>Dashboard
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="${basePath}pages/my-appointments.html" data-page="my-appointments">
                    <i class="bi bi-calendar-check me-1"></i>My Appointments
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="${basePath}pages/appointments.html" data-page="appointments">
                    <i class="bi bi-calendar-plus me-1"></i>Book Appointment
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="${basePath}pages/doctors.html" data-page="doctors">
                    <i class="bi bi-person-badge me-1"></i>Doctors
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="${basePath}pages/telemedicine.html" data-page="telemedicine">
                    <i class="bi bi-camera-video me-1"></i>Telemedicine
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="${basePath}pages/health-records.html" data-page="health-records">
                    <i class="bi bi-file-medical me-1"></i>Health Records
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="${basePath}pages/health-library.html" data-page="health-library">
                    <i class="bi bi-book me-1"></i>Health Library
                </a>
            </li>
        `;
    } else {
        // Guest user navigation
        navItems.innerHTML = `
            <li class="nav-item">
                <a class="nav-link" href="${basePath}index.html" data-page="home">
                    <i class="bi bi-house me-1"></i>Home
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="${basePath}pages/doctors.html" data-page="doctors">
                    <i class="bi bi-person-badge me-1"></i>Find Doctors
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="${basePath}index.html#services" data-page="services">
                    <i class="bi bi-grid me-1"></i>Services
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="${basePath}pages/health-library.html" data-page="health-library">
                    <i class="bi bi-book me-1"></i>Health Library
                </a>
            </li>
        `;
    }
}

// Update navigation based on user authentication status
function updateAuthNavigation() {
    const authNav = document.getElementById('auth-nav');
    const currentUser = getCurrentUser();
    const basePath = getBasePath();
    
    // Update navigation items first
    updateNavigationItems();
    
    if (currentUser) {
        // User is logged in - show profile dropdown
        authNav.innerHTML = `
            <div class="nav-item dropdown">
                <a class="nav-link dropdown-toggle d-flex align-items-center" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                    <div class="user-avatar me-2">
                        ${currentUser.profileImage ? 
                            `<img src="${currentUser.profileImage}" alt="Profile" class="rounded-circle" width="32" height="32">` :
                            `<i class="bi bi-person-circle fs-4"></i>`
                        }
                    </div>
                    <span class="d-none d-md-inline">${currentUser.firstName}</span>
                </a>
                <ul class="dropdown-menu dropdown-menu-end">
                    <li>
                        <div class="dropdown-header">
                            <div class="fw-bold">${currentUser.firstName} ${currentUser.lastName}</div>
                            <small class="text-muted">${currentUser.email}</small>
                        </div>
                    </li>
                    <li><hr class="dropdown-divider"></li>
                    <li>
                        <a class="dropdown-item" href="${basePath}pages/dashboard.html">
                            <i class="bi bi-speedometer2 me-2"></i>Dashboard
                        </a>
                    </li>
                    <li>
                        <a class="dropdown-item" href="${basePath}pages/my-appointments.html">
                            <i class="bi bi-calendar-check me-2"></i>My Appointments
                        </a>
                    </li>
                    <li>
                        <a class="dropdown-item" href="${basePath}pages/health-records.html">
                            <i class="bi bi-file-medical me-2"></i>Health Records
                        </a>
                    </li>
                    <li>
                        <a class="dropdown-item" href="${basePath}pages/profile.html">
                            <i class="bi bi-person me-2"></i>Profile Settings
                        </a>
                    </li>
                    <li><hr class="dropdown-divider"></li>
                    <li>
                        <a class="dropdown-item text-danger" href="#" onclick="logout()">
                            <i class="bi bi-box-arrow-right me-2"></i>Logout
                        </a>
                    </li>
                </ul>
            </div>
        `;
    } else {
        // User is not logged in - show login/signup buttons
        authNav.innerHTML = `
            <a class="nav-link me-2" href="${basePath}pages/login.html">
                <i class="bi bi-box-arrow-in-right me-1"></i>Login
            </a>
            <a class="btn btn-primary" href="${basePath}pages/register.html">
                <i class="bi bi-person-plus me-1"></i>Sign Up
            </a>
        `;
    }
}

// Set active navigation highlighting
function setActiveNavigation() {
    const currentPath = window.location.pathname;
    const currentPage = getCurrentPageName(currentPath);
    
    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Add active class to current page link
    const activeLink = document.querySelector(`[data-page="${currentPage}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

// Get current page name from path
function getCurrentPageName(path) {
    if (path.includes('index.html') || path.endsWith('/') || path === '') {
        return 'home';
    }
    
    const pageName = path.split('/').pop().replace('.html', '');
    
    // Handle special cases
    if (pageName === 'my-appointments') {
        return 'my-appointments';
    }
    
    return pageName || 'home';
}

// Update notification badge
function updateNotificationBadge() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Use NotificationManager if available, otherwise fallback
    const unreadCount = typeof notificationManager !== 'undefined' 
        ? notificationManager.getUnreadCount() 
        : getUnreadNotificationsCount();
    
    const badgeHTML = unreadCount > 0 ? `
        <div class="position-relative">
            <i class="bi bi-bell fs-5 text-primary"></i>
            <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                ${unreadCount > 99 ? '99+' : unreadCount}
                <span class="visually-hidden">unread notifications</span>
            </span>
        </div>
    ` : `
        <i class="bi bi-bell fs-5 text-muted"></i>
    `;
    
    // Update both mobile and desktop notification areas
    const mobileNotifications = document.getElementById('mobile-notifications');
    const desktopNotifications = document.getElementById('desktop-notifications');
    
    if (mobileNotifications) {
        mobileNotifications.innerHTML = `
            <a href="#" class="nav-link p-2" data-bs-toggle="modal" data-bs-target="#notificationsModal">
                ${badgeHTML}
            </a>
        `;
    }
    
    if (desktopNotifications) {
        desktopNotifications.innerHTML = `
            <a href="#" class="nav-link" data-bs-toggle="modal" data-bs-target="#notificationsModal">
                ${badgeHTML}
            </a>
        `;
    }
}

// Get unread notifications count (fallback function)
function getUnreadNotificationsCount() {
    // Fallback function when NotificationManager is not available
    try {
        const notifications = JSON.parse(localStorage.getItem('healthcare_notifications') || '[]');
        const currentUser = getCurrentUser();
        if (!currentUser) return 0;
        
        return notifications.filter(n => n.userId === currentUser.id && !n.isRead).length;
    } catch (error) {
        return 0;
    }
}

// Initialize global event listeners
function initializeGlobalEvents() {
    // Add any global event listeners here
}

// Utility function to get current user from localStorage
function getCurrentUser() {
    // Use AuthManager if available, otherwise fallback to direct localStorage access
    if (typeof authManager !== 'undefined') {
        return authManager.getCurrentUser();
    }
    
    try {
        const user = localStorage.getItem('healthcare_currentUser');
        return user ? JSON.parse(user) : null;
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

// Logout function
function logout() {
    // Use AuthManager if available, otherwise fallback to direct localStorage removal
    if (typeof authManager !== 'undefined') {
        authManager.logout();
    } else {
        localStorage.removeItem('healthcare_currentUser');
        localStorage.removeItem('healthcare_session');
    }
    
    // Show logout success message
    showToast('Logged out successfully', 'success');
    
    // Redirect to home page with correct path
    const basePath = getBasePath();
    setTimeout(() => {
        window.location.href = `${basePath}index.html`;
    }, 1000);
}

// Show toast notification
function showToast(message, type = 'info') {
    // Create toast container if it doesn't exist
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        toastContainer.style.zIndex = '1055';
        document.body.appendChild(toastContainer);
    }
    
    // Create toast element
    const toastId = 'toast-' + Date.now();
    const toastHTML = `
        <div id="${toastId}" class="toast" role="alert">
            <div class="toast-header">
                <i class="bi bi-${getToastIcon(type)} text-${type} me-2"></i>
                <strong class="me-auto">HealthCare System</strong>
                <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
            </div>
            <div class="toast-body">
                ${message}
            </div>
        </div>
    `;
    
    toastContainer.insertAdjacentHTML('beforeend', toastHTML);
    
    // Initialize and show toast
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement);
    toast.show();
    
    // Remove toast element after it's hidden
    toastElement.addEventListener('hidden.bs.toast', function() {
        toastElement.remove();
    });
}

// Get appropriate icon for toast type
function getToastIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-triangle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// Loading state management
function showLoadingOverlay(message = 'Loading...') {
    // Remove existing overlay if present
    hideLoadingOverlay();
    
    const overlay = document.createElement('div');
    overlay.id = 'global-loading-overlay';
    overlay.className = 'loading-overlay';
    overlay.innerHTML = `
        <div class="text-center">
            <div class="spinner-border mb-3" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <div class="text-primary fw-medium">${message}</div>
        </div>
    `;
    
    document.body.appendChild(overlay);
}

function hideLoadingOverlay() {
    const overlay = document.getElementById('global-loading-overlay');
    if (overlay) {
        overlay.remove();
    }
}

// Show loading state in specific container
function showLoadingInContainer(containerId, message = 'Loading...') {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = `
        <div class="loading-card">
            <div class="spinner-border text-primary mb-3" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <div class="text-primary fw-medium">${message}</div>
        </div>
    `;
}

// Show skeleton loading in container
function showSkeletonLoading(containerId, type = 'default') {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    let skeletonHTML = '';
    
    switch (type) {
        case 'card':
            skeletonHTML = `
                <div class="card">
                    <div class="card-body">
                        <div class="loading-skeleton skeleton-title mb-3"></div>
                        <div class="loading-skeleton skeleton-text mb-2"></div>
                        <div class="loading-skeleton skeleton-text mb-2"></div>
                        <div class="loading-skeleton skeleton-text" style="width: 70%;"></div>
                    </div>
                </div>
            `;
            break;
        case 'list':
            skeletonHTML = Array(5).fill().map(() => `
                <div class="d-flex align-items-center mb-3">
                    <div class="loading-skeleton skeleton-avatar me-3"></div>
                    <div class="flex-grow-1">
                        <div class="loading-skeleton skeleton-text mb-2"></div>
                        <div class="loading-skeleton skeleton-text" style="width: 60%;"></div>
                    </div>
                </div>
            `).join('');
            break;
        default:
            skeletonHTML = `
                <div class="loading-skeleton skeleton-title mb-3"></div>
                <div class="loading-skeleton skeleton-text mb-2"></div>
                <div class="loading-skeleton skeleton-text mb-2"></div>
                <div class="loading-skeleton skeleton-text" style="width: 80%;"></div>
            `;
    }
    
    container.innerHTML = skeletonHTML;
}

// Error message display
function showError(containerId, title = 'Something went wrong', message = 'Please try again later.', actions = []) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const actionsHTML = actions.length > 0 ? `
        <div class="error-actions">
            ${actions.map(action => `
                <button class="btn ${action.class || 'btn-primary'}" onclick="${action.onclick || ''}" ${action.disabled ? 'disabled' : ''}>
                    ${action.icon ? `<i class="${action.icon} me-1"></i>` : ''}
                    ${action.text}
                </button>
            `).join('')}
        </div>
    ` : '';
    
    container.innerHTML = `
        <div class="error-container">
            <div class="error-icon">
                <i class="bi bi-exclamation-triangle"></i>
            </div>
            <h3 class="error-title">${title}</h3>
            <p class="error-message">${message}</p>
            ${actionsHTML}
        </div>
    `;
}

// Empty state display
function showEmptyState(containerId, title = 'No data found', message = 'There are no items to display.', icon = 'bi-inbox', actions = []) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const actionsHTML = actions.length > 0 ? `
        <div class="d-flex gap-2 justify-content-center flex-wrap">
            ${actions.map(action => `
                <button class="btn ${action.class || 'btn-primary'}" onclick="${action.onclick || ''}" ${action.disabled ? 'disabled' : ''}>
                    ${action.icon ? `<i class="${action.icon} me-1"></i>` : ''}
                    ${action.text}
                </button>
            `).join('')}
        </div>
    ` : '';
    
    container.innerHTML = `
        <div class="empty-state">
            <div class="empty-state-icon">
                <i class="bi ${icon}"></i>
            </div>
            <h4 class="empty-state-title">${title}</h4>
            <p class="empty-state-message">${message}</p>
            ${actionsHTML}
        </div>
    `;
}

// Form validation helpers
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return false;
    
    let isValid = true;
    const requiredFields = form.querySelectorAll('[required]');
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            showFieldError(field, 'This field is required');
            isValid = false;
        } else {
            clearFieldError(field);
        }
    });
    
    return isValid;
}

function showFieldError(field, message) {
    field.classList.add('is-invalid');
    field.classList.remove('is-valid');
    
    // Remove existing error message
    const existingError = field.parentNode.querySelector('.invalid-feedback');
    if (existingError) {
        existingError.remove();
    }
    
    // Add new error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'invalid-feedback';
    errorDiv.textContent = message;
    field.parentNode.appendChild(errorDiv);
}

function clearFieldError(field) {
    field.classList.remove('is-invalid');
    field.classList.add('is-valid');
    
    const errorDiv = field.parentNode.querySelector('.invalid-feedback');
    if (errorDiv) {
        errorDiv.remove();
    }
}

function clearAllFieldErrors(formId) {
    const form = document.getElementById(formId);
    if (!form) return;
    
    const fields = form.querySelectorAll('.is-invalid, .is-valid');
    fields.forEach(field => {
        field.classList.remove('is-invalid', 'is-valid');
    });
    
    const errorDivs = form.querySelectorAll('.invalid-feedback');
    errorDivs.forEach(div => div.remove());
}

// Page layout helpers
function initializePageLayout() {
    // Add main layout class to body
    document.body.classList.add('main-layout');
    
    // Ensure main content has proper class
    const main = document.querySelector('main');
    if (main && !main.classList.contains('main-content')) {
        main.classList.add('main-content');
    }
}

// Responsive utilities
function isMobile() {
    return window.innerWidth <= 768;
}

function isTablet() {
    return window.innerWidth > 768 && window.innerWidth <= 992;
}

function isDesktop() {
    return window.innerWidth > 992;
}

// Initialize responsive handlers
function initializeResponsiveHandlers() {
    let resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function() {
            // Handle responsive changes
            updateNavigationForScreenSize();
            updateMobileOptimizations();
        }, 250);
    });
    
    // Initialize mobile-specific features
    initializeMobileFeatures();
    
    // Initialize touch gestures for mobile
    initializeTouchGestures();
    
    // Initialize mobile navigation enhancements
    initializeMobileNavigation();
}

// Initialize mobile-specific features
function initializeMobileFeatures() {
    if (isMobile()) {
        // Add mobile-specific classes
        document.body.classList.add('mobile-device');
        
        // Optimize viewport for mobile
        optimizeViewportForMobile();
        
        // Initialize mobile-specific event listeners
        initializeMobileEventListeners();
        
        // Optimize forms for mobile
        optimizeFormsForMobile();
        
        // Initialize mobile-friendly modals
        optimizeModalsForMobile();
    }
}

// Optimize viewport for mobile devices
function optimizeViewportForMobile() {
    // Prevent zoom on input focus for iOS
    const viewportMeta = document.querySelector('meta[name="viewport"]');
    if (viewportMeta && /iPhone|iPad|iPod/.test(navigator.userAgent)) {
        viewportMeta.setAttribute('content', 
            'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no'
        );
    }
}

// Initialize mobile event listeners
function initializeMobileEventListeners() {
    // Handle orientation changes
    window.addEventListener('orientationchange', function() {
        setTimeout(function() {
            updateMobileOptimizations();
            // Force viewport recalculation
            window.scrollTo(0, 0);
        }, 100);
    });
    
    // Handle mobile keyboard show/hide
    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', function() {
            updateViewportHeight();
        });
    }
    
    // Optimize scroll performance on mobile
    let ticking = false;
    window.addEventListener('scroll', function() {
        if (!ticking) {
            requestAnimationFrame(function() {
                updateScrollBasedElements();
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
}

// Update viewport height for mobile keyboard handling
function updateViewportHeight() {
    if (window.visualViewport) {
        const vh = window.visualViewport.height * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }
}

// Optimize forms for mobile
function optimizeFormsForMobile() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        // Add mobile-friendly input attributes
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            // Add autocomplete attributes for better mobile experience
            if (input.type === 'email') {
                input.setAttribute('autocomplete', 'email');
                input.setAttribute('inputmode', 'email');
            } else if (input.type === 'tel') {
                input.setAttribute('autocomplete', 'tel');
                input.setAttribute('inputmode', 'tel');
            } else if (input.name && input.name.includes('name')) {
                input.setAttribute('autocomplete', 'name');
            }
            
            // Prevent zoom on focus for iOS
            if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
                if (parseFloat(getComputedStyle(input).fontSize) < 16) {
                    input.style.fontSize = '16px';
                }
            }
        });
    });
}

// Optimize modals for mobile
function optimizeModalsForMobile() {
    // Override Bootstrap modal behavior for mobile
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('shown.bs.modal', function() {
            if (isMobile()) {
                // Prevent body scroll when modal is open
                document.body.style.overflow = 'hidden';
                document.body.style.position = 'fixed';
                document.body.style.width = '100%';
                
                // Adjust modal height for mobile
                const modalDialog = modal.querySelector('.modal-dialog');
                if (modalDialog) {
                    modalDialog.style.maxHeight = '90vh';
                    modalDialog.style.margin = '5vh auto';
                }
            }
        });
        
        modal.addEventListener('hidden.bs.modal', function() {
            if (isMobile()) {
                // Restore body scroll
                document.body.style.overflow = '';
                document.body.style.position = '';
                document.body.style.width = '';
            }
        });
    });
}

// Initialize touch gestures
function initializeTouchGestures() {
    if (!('ontouchstart' in window)) return;
    
    // Add swipe gesture support for carousels and sliders
    const swipeElements = document.querySelectorAll('[data-swipe="true"]');
    swipeElements.forEach(element => {
        let startX = 0;
        let startY = 0;
        let endX = 0;
        let endY = 0;
        
        element.addEventListener('touchstart', function(e) {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        }, { passive: true });
        
        element.addEventListener('touchend', function(e) {
            endX = e.changedTouches[0].clientX;
            endY = e.changedTouches[0].clientY;
            handleSwipe(element, startX, startY, endX, endY);
        }, { passive: true });
    });
}

// Handle swipe gestures
function handleSwipe(element, startX, startY, endX, endY) {
    const deltaX = endX - startX;
    const deltaY = endY - startY;
    const minSwipeDistance = 50;
    
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
        if (deltaX > 0) {
            // Swipe right
            element.dispatchEvent(new CustomEvent('swiperight'));
        } else {
            // Swipe left
            element.dispatchEvent(new CustomEvent('swipeleft'));
        }
    }
}

// Initialize mobile navigation enhancements
function initializeMobileNavigation() {
    const navbarToggler = document.querySelector('.navbar-toggler');
    const navbarCollapse = document.querySelector('.navbar-collapse');
    
    if (navbarToggler && navbarCollapse) {
        // Add smooth animation for mobile menu
        navbarCollapse.addEventListener('show.bs.collapse', function() {
            navbarToggler.setAttribute('aria-expanded', 'true');
            document.body.classList.add('mobile-menu-open');
        });
        
        navbarCollapse.addEventListener('hide.bs.collapse', function() {
            navbarToggler.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('mobile-menu-open');
        });
        
        // Close mobile menu when clicking on nav links
        const navLinks = navbarCollapse.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                if (isMobile() && navbarCollapse.classList.contains('show')) {
                    const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                    if (bsCollapse) {
                        bsCollapse.hide();
                    }
                }
            });
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', function(e) {
            if (isMobile() && navbarCollapse.classList.contains('show')) {
                if (!navbarCollapse.contains(e.target) && !navbarToggler.contains(e.target)) {
                    const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                    if (bsCollapse) {
                        bsCollapse.hide();
                    }
                }
            }
        });
    }
}

// Update mobile optimizations
function updateMobileOptimizations() {
    // Update mobile-specific classes
    if (isMobile()) {
        document.body.classList.add('mobile-device');
        document.body.classList.remove('tablet-device', 'desktop-device');
    } else if (isTablet()) {
        document.body.classList.add('tablet-device');
        document.body.classList.remove('mobile-device', 'desktop-device');
    } else {
        document.body.classList.add('desktop-device');
        document.body.classList.remove('mobile-device', 'tablet-device');
    }
    
    // Update table responsiveness
    updateTableResponsiveness();
    
    // Update card layouts
    updateCardLayouts();
    
    // Update form layouts
    updateFormLayouts();
}

// Update table responsiveness
function updateTableResponsiveness() {
    const tables = document.querySelectorAll('.table');
    tables.forEach(table => {
        const wrapper = table.closest('.table-responsive');
        if (isMobile()) {
            // Convert to mobile-friendly format
            if (wrapper && !table.classList.contains('table-mobile-responsive')) {
                table.classList.add('table-mobile-responsive');
                
                // Add data labels for mobile view
                const headers = table.querySelectorAll('thead th');
                const cells = table.querySelectorAll('tbody td');
                
                cells.forEach((cell, index) => {
                    const headerIndex = index % headers.length;
                    if (headers[headerIndex]) {
                        cell.setAttribute('data-label', headers[headerIndex].textContent.trim());
                    }
                });
            }
        } else {
            table.classList.remove('table-mobile-responsive');
        }
    });
}

// Update card layouts for mobile
function updateCardLayouts() {
    const cardGrids = document.querySelectorAll('.card-grid');
    cardGrids.forEach(grid => {
        if (isMobile()) {
            grid.style.gridTemplateColumns = '1fr';
        } else if (isTablet()) {
            grid.style.gridTemplateColumns = 'repeat(2, 1fr)';
        } else {
            grid.style.gridTemplateColumns = '';
        }
    });
}

// Update form layouts for mobile
function updateFormLayouts() {
    const formRows = document.querySelectorAll('.form-row');
    formRows.forEach(row => {
        if (isMobile()) {
            row.style.gridTemplateColumns = '1fr';
        } else {
            row.style.gridTemplateColumns = '';
        }
    });
}

// Update scroll-based elements
function updateScrollBasedElements() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    // Update sticky navigation
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        if (scrollTop > 100) {
            navbar.classList.add('navbar-scrolled');
        } else {
            navbar.classList.remove('navbar-scrolled');
        }
    }
    
    // Update back-to-top button
    updateBackToTopButton(scrollTop);
}

// Update back-to-top button
function updateBackToTopButton(scrollTop) {
    let backToTopBtn = document.getElementById('back-to-top');
    
    if (!backToTopBtn && scrollTop > 300) {
        // Create back-to-top button
        backToTopBtn = document.createElement('button');
        backToTopBtn.id = 'back-to-top';
        backToTopBtn.className = 'btn btn-primary position-fixed';
        backToTopBtn.style.cssText = `
            bottom: 2rem;
            right: 2rem;
            z-index: 1000;
            border-radius: 50%;
            width: 50px;
            height: 50px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            transition: all 0.3s ease;
        `;
        backToTopBtn.innerHTML = '<i class="bi bi-arrow-up"></i>';
        backToTopBtn.title = 'Back to top';
        
        backToTopBtn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
        
        document.body.appendChild(backToTopBtn);
    }
    
    if (backToTopBtn) {
        if (scrollTop > 300) {
            backToTopBtn.style.opacity = '1';
            backToTopBtn.style.visibility = 'visible';
        } else {
            backToTopBtn.style.opacity = '0';
            backToTopBtn.style.visibility = 'hidden';
        }
    }
}

function updateNavigationForScreenSize() {
    const navbar = document.querySelector('.navbar-collapse');
    if (navbar && isMobile()) {
        // Close mobile menu when screen size changes
        const bsCollapse = bootstrap.Collapse.getInstance(navbar);
        if (bsCollapse) {
            bsCollapse.hide();
        }
    }
}

// Base layout template generator
function createPageLayout(options = {}) {
    const {
        title = 'HealthCare System',
        subtitle = '',
        showHeader = true,
        headerClass = 'page-header',
        contentClass = 'content-wrapper',
        layout = 'single', // 'single', 'sidebar', 'grid'
        breadcrumbs = []
    } = options;

    const breadcrumbHTML = breadcrumbs.length > 0 ? `
        <nav aria-label="breadcrumb" class="mb-3">
            <ol class="breadcrumb">
                ${breadcrumbs.map((crumb, index) => {
                    if (index === breadcrumbs.length - 1) {
                        return `<li class="breadcrumb-item active" aria-current="page">${crumb.text}</li>`;
                    }
                    return `<li class="breadcrumb-item"><a href="${crumb.href}">${crumb.text}</a></li>`;
                }).join('')}
            </ol>
        </nav>
    ` : '';

    const headerHTML = showHeader ? `
        <div class="${headerClass}">
            <div class="container">
                ${breadcrumbHTML}
                <h1 class="page-title">${title}</h1>
                ${subtitle ? `<p class="page-subtitle">${subtitle}</p>` : ''}
            </div>
        </div>
    ` : '';

    return {
        header: headerHTML,
        getContentWrapper: (content) => {
            switch (layout) {
                case 'sidebar':
                    return `
                        <div class="container">
                            <div class="sidebar-layout">
                                <aside class="sidebar" id="page-sidebar">
                                    <!-- Sidebar content will be inserted here -->
                                </aside>
                                <main class="main-panel">
                                    ${content}
                                </main>
                            </div>
                        </div>
                    `;
                case 'grid':
                    return `
                        <div class="container">
                            <div class="grid-container" id="grid-content">
                                ${content}
                            </div>
                        </div>
                    `;
                default:
                    return `
                        <div class="container">
                            <div class="${contentClass}">
                                ${content}
                            </div>
                        </div>
                    `;
            }
        }
    };
}

// Initialize page with layout
function initializePageWithLayout(options = {}) {
    const layout = createPageLayout(options);
    
    // Insert header if it exists
    if (layout.header) {
        const main = document.querySelector('main');
        if (main) {
            main.insertAdjacentHTML('afterbegin', layout.header);
        }
    }
    
    return layout;
}

// Create consistent form layout
function createFormLayout(formConfig) {
    const {
        title,
        subtitle = '',
        sections = [],
        submitText = 'Submit',
        cancelText = 'Cancel',
        cancelHref = '#',
        formId = 'main-form',
        onSubmit = '',
        showCancel = true
    } = formConfig;

    const sectionsHTML = sections.map(section => `
        <div class="form-section">
            ${section.title ? `<h3 class="form-section-title">${section.title}</h3>` : ''}
            ${section.description ? `<p class="text-muted mb-3">${section.description}</p>` : ''}
            <div class="form-row">
                ${section.fields.map(field => createFormField(field)).join('')}
            </div>
        </div>
    `).join('');

    const actionsHTML = `
        <div class="form-actions">
            ${showCancel ? `<a href="${cancelHref}" class="btn btn-outline-secondary">${cancelText}</a>` : ''}
            <button type="submit" class="btn btn-primary">
                <i class="bi bi-check-lg me-1"></i>${submitText}
            </button>
        </div>
    `;

    return `
        <div class="content-wrapper">
            <div class="mb-4">
                <h2 class="mb-2">${title}</h2>
                ${subtitle ? `<p class="text-muted">${subtitle}</p>` : ''}
            </div>
            
            <form id="${formId}" ${onSubmit ? `onsubmit="${onSubmit}"` : ''}>
                ${sectionsHTML}
                ${actionsHTML}
            </form>
        </div>
    `;
}

// Create form field HTML
function createFormField(field) {
    const {
        type = 'text',
        name,
        label,
        placeholder = '',
        required = false,
        value = '',
        options = [],
        helpText = '',
        icon = '',
        validation = {}
    } = field;

    const requiredAttr = required ? 'required' : '';
    const iconHTML = icon ? `<i class="${icon} me-2"></i>` : '';
    
    let fieldHTML = '';
    
    switch (type) {
        case 'select':
            fieldHTML = `
                <select class="form-select" name="${name}" id="${name}" ${requiredAttr}>
                    <option value="">${placeholder || `Select ${label}`}</option>
                    ${options.map(option => `
                        <option value="${option.value}" ${option.value === value ? 'selected' : ''}>
                            ${option.text}
                        </option>
                    `).join('')}
                </select>
            `;
            break;
        case 'textarea':
            fieldHTML = `
                <textarea class="form-control" name="${name}" id="${name}" rows="4" 
                    placeholder="${placeholder}" ${requiredAttr}>${value}</textarea>
            `;
            break;
        case 'checkbox':
            fieldHTML = `
                <div class="form-check">
                    <input class="form-check-input" type="checkbox" name="${name}" id="${name}" 
                        value="1" ${value ? 'checked' : ''} ${requiredAttr}>
                    <label class="form-check-label" for="${name}">
                        ${iconHTML}${label}
                    </label>
                </div>
            `;
            return `<div class="col-12">${fieldHTML}${helpText ? `<small class="form-text text-muted">${helpText}</small>` : ''}</div>`;
        case 'radio':
            fieldHTML = options.map(option => `
                <div class="form-check">
                    <input class="form-check-input" type="radio" name="${name}" id="${name}_${option.value}" 
                        value="${option.value}" ${option.value === value ? 'checked' : ''} ${requiredAttr}>
                    <label class="form-check-label" for="${name}_${option.value}">
                        ${option.text}
                    </label>
                </div>
            `).join('');
            break;
        default:
            fieldHTML = `
                <input type="${type}" class="form-control" name="${name}" id="${name}" 
                    placeholder="${placeholder}" value="${value}" ${requiredAttr}
                    ${validation.pattern ? `pattern="${validation.pattern}"` : ''}
                    ${validation.min ? `min="${validation.min}"` : ''}
                    ${validation.max ? `max="${validation.max}"` : ''}
                    ${validation.minlength ? `minlength="${validation.minlength}"` : ''}
                    ${validation.maxlength ? `maxlength="${validation.maxlength}"` : ''}>
            `;
    }

    if (type === 'checkbox') return fieldHTML;

    return `
        <div class="col">
            <label for="${name}" class="form-label">
                ${iconHTML}${label}${required ? ' <span class="text-danger">*</span>' : ''}
            </label>
            ${fieldHTML}
            ${helpText ? `<small class="form-text text-muted">${helpText}</small>` : ''}
        </div>
    `;
}

// Create card grid layout
function createCardGrid(cards, columns = 3) {
    const gridClass = `grid-${columns}`;
    
    const cardsHTML = cards.map(card => `
        <div class="info-card">
            ${card.icon ? `<div class="info-card-icon"><i class="${card.icon}"></i></div>` : ''}
            ${card.image ? `<img src="${card.image}" alt="${card.title}" class="card-img-top mb-3">` : ''}
            <h5 class="info-card-title">${card.title}</h5>
            <p class="info-card-text">${card.description}</p>
            ${card.actions ? `
                <div class="mt-3">
                    ${card.actions.map(action => `
                        <a href="${action.href}" class="btn ${action.class || 'btn-primary'} ${action.size || ''} me-2">
                            ${action.icon ? `<i class="${action.icon} me-1"></i>` : ''}
                            ${action.text}
                        </a>
                    `).join('')}
                </div>
            ` : ''}
        </div>
    `).join('');

    return `
        <div class="card-grid ${gridClass}">
            ${cardsHTML}
        </div>
    `;
}

// Create data table layout
function createDataTable(config) {
    const {
        columns = [],
        data = [],
        actions = [],
        searchable = true,
        pagination = true,
        emptyMessage = 'No data available',
        tableId = 'data-table'
    } = config;

    const searchHTML = searchable ? `
        <div class="row mb-3">
            <div class="col-md-6">
                <div class="input-group">
                    <span class="input-group-text"><i class="bi bi-search"></i></span>
                    <input type="text" class="form-control" placeholder="Search..." id="${tableId}-search">
                </div>
            </div>
            <div class="col-md-6 text-end">
                ${actions.map(action => `
                    <button class="btn ${action.class || 'btn-primary'}" onclick="${action.onclick || ''}">
                        ${action.icon ? `<i class="${action.icon} me-1"></i>` : ''}
                        ${action.text}
                    </button>
                `).join('')}
            </div>
        </div>
    ` : '';

    const headersHTML = columns.map(col => `
        <th ${col.sortable ? `class="sortable" data-sort="${col.key}"` : ''}>${col.title}</th>
    `).join('');

    const rowsHTML = data.length > 0 ? data.map(row => `
        <tr>
            ${columns.map(col => `<td>${row[col.key] || ''}</td>`).join('')}
        </tr>
    `).join('') : `
        <tr>
            <td colspan="${columns.length}" class="text-center text-muted py-4">
                <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                ${emptyMessage}
            </td>
        </tr>
    `;

    const paginationHTML = pagination ? `
        <nav aria-label="Table pagination" class="mt-3">
            <ul class="pagination justify-content-center" id="${tableId}-pagination">
                <!-- Pagination will be generated by JavaScript -->
            </ul>
        </nav>
    ` : '';

    return `
        <div class="content-wrapper">
            ${searchHTML}
            <div class="table-responsive">
                <table class="table table-hover" id="${tableId}">
                    <thead>
                        <tr>${headersHTML}</tr>
                    </thead>
                    <tbody>
                        ${rowsHTML}
                    </tbody>
                </table>
            </div>
            ${paginationHTML}
        </div>
    `;
}