// Healthcare Management System - Accessibility Enhancements

// Initialize accessibility features when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeAccessibilityFeatures();
});

// Main accessibility initialization function
function initializeAccessibilityFeatures() {
    console.log('Initializing accessibility features...');
    
    // Add ARIA labels and roles
    addAriaLabelsAndRoles();
    
    // Implement keyboard navigation
    initializeKeyboardNavigation();
    
    // Add focus management
    initializeFocusManagement();
    
    // Add screen reader announcements
    initializeScreenReaderSupport();
    
    // Add high contrast mode support
    initializeHighContrastMode();
    
    // Add reduced motion support
    initializeReducedMotionSupport();
    
    // Add skip links
    addSkipLinks();
    
    // Initialize form accessibility
    initializeFormAccessibility();
    
    // Add live regions for dynamic content
    initializeLiveRegions();
    
    // Add semantic landmarks
    addSemanticLandmarks();
    
    console.log('Accessibility features initialized successfully');
}

// Add ARIA labels and roles to elements
function addAriaLabelsAndRoles() {
    // Add role to main navigation
    const mainNav = document.querySelector('nav.navbar');
    if (mainNav) {
        mainNav.setAttribute('role', 'navigation');
        mainNav.setAttribute('aria-label', 'Main navigation');
    }
    
    // Add roles to main content areas
    const main = document.querySelector('main');
    if (main) {
        main.setAttribute('role', 'main');
        main.setAttribute('aria-label', 'Main content');
    }
    
    // Add role to footer
    const footer = document.querySelector('footer');
    if (footer) {
        footer.setAttribute('role', 'contentinfo');
        footer.setAttribute('aria-label', 'Site footer');
    }
    
    // Add ARIA labels to buttons without text
    const iconButtons = document.querySelectorAll('button:not([aria-label]):has(i:only-child)');
    iconButtons.forEach(button => {
        const icon = button.querySelector('i');
        if (icon) {
            const iconClass = icon.className;
            let label = 'Button';
            
            // Map common icon classes to meaningful labels
            if (iconClass.includes('search')) label = 'Search';
            else if (iconClass.includes('close') || iconClass.includes('times')) label = 'Close';
            else if (iconClass.includes('menu') || iconClass.includes('bars')) label = 'Menu';
            else if (iconClass.includes('edit')) label = 'Edit';
            else if (iconClass.includes('delete') || iconClass.includes('trash')) label = 'Delete';
            else if (iconClass.includes('save')) label = 'Save';
            else if (iconClass.includes('cancel')) label = 'Cancel';
            else if (iconClass.includes('back')) label = 'Go back';
            else if (iconClass.includes('forward')) label = 'Go forward';
            else if (iconClass.includes('play')) label = 'Play';
            else if (iconClass.includes('pause')) label = 'Pause';
            else if (iconClass.includes('stop')) label = 'Stop';
            
            button.setAttribute('aria-label', label);
        }
    });
    
    // Add ARIA labels to form controls
    const formControls = document.querySelectorAll('input, select, textarea');
    formControls.forEach(control => {
        if (!control.getAttribute('aria-label') && !control.getAttribute('aria-labelledby')) {
            const label = control.closest('.form-group, .mb-3, .row')?.querySelector('label');
            if (label && !label.getAttribute('for')) {
                const id = control.id || `control-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                control.id = id;
                label.setAttribute('for', id);
            }
        }
    });
    
    // Add ARIA labels to cards and interactive elements
    const cards = document.querySelectorAll('.card');
    cards.forEach((card, index) => {
        if (!card.getAttribute('aria-label')) {
            const title = card.querySelector('.card-title, h1, h2, h3, h4, h5, h6');
            if (title) {
                card.setAttribute('aria-labelledby', title.id || `card-title-${index}`);
                if (!title.id) {
                    title.id = `card-title-${index}`;
                }
            } else {
                card.setAttribute('aria-label', 'Information card');
            }
        }
    });
    
    // Add ARIA labels to modals
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (!modal.getAttribute('aria-labelledby')) {
            const title = modal.querySelector('.modal-title');
            if (title) {
                const titleId = title.id || `modal-title-${Date.now()}`;
                title.id = titleId;
                modal.setAttribute('aria-labelledby', titleId);
            }
        }
        
        if (!modal.getAttribute('aria-describedby')) {
            const body = modal.querySelector('.modal-body');
            if (body) {
                const bodyId = body.id || `modal-body-${Date.now()}`;
                body.id = bodyId;
                modal.setAttribute('aria-describedby', bodyId);
            }
        }
    });
    
    // Add ARIA labels to dropdown menus
    const dropdowns = document.querySelectorAll('.dropdown-menu');
    dropdowns.forEach(dropdown => {
        dropdown.setAttribute('role', 'menu');
        const items = dropdown.querySelectorAll('.dropdown-item');
        items.forEach(item => {
            item.setAttribute('role', 'menuitem');
        });
    });
    
    // Add ARIA labels to tabs
    const tabLists = document.querySelectorAll('[role="tablist"], .nav-tabs');
    tabLists.forEach(tabList => {
        tabList.setAttribute('role', 'tablist');
        const tabs = tabList.querySelectorAll('.nav-link, [data-bs-toggle="tab"]');
        tabs.forEach((tab, index) => {
            tab.setAttribute('role', 'tab');
            if (!tab.id) {
                tab.id = `tab-${index}`;
            }
            
            const target = tab.getAttribute('data-bs-target') || tab.getAttribute('href');
            if (target) {
                const panel = document.querySelector(target);
                if (panel) {
                    panel.setAttribute('role', 'tabpanel');
                    panel.setAttribute('aria-labelledby', tab.id);
                    tab.setAttribute('aria-controls', panel.id || target.substring(1));
                }
            }
        });
    });
}

// Initialize keyboard navigation
function initializeKeyboardNavigation() {
    // Add keyboard support for custom interactive elements
    const interactiveElements = document.querySelectorAll('[data-interactive="true"], .card[onclick], .clickable');
    interactiveElements.forEach(element => {
        if (!element.getAttribute('tabindex')) {
            element.setAttribute('tabindex', '0');
        }
        
        element.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                element.click();
            }
        });
    });
    
    // Add keyboard navigation for dropdown menus
    const dropdownToggles = document.querySelectorAll('[data-bs-toggle="dropdown"]');
    dropdownToggles.forEach(toggle => {
        toggle.addEventListener('keydown', function(e) {
            const dropdown = bootstrap.Dropdown.getInstance(toggle) || new bootstrap.Dropdown(toggle);
            const menu = document.querySelector(toggle.getAttribute('data-bs-target') || toggle.getAttribute('href'));
            
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                dropdown.show();
                setTimeout(() => {
                    const firstItem = menu?.querySelector('.dropdown-item');
                    firstItem?.focus();
                }, 100);
            }
        });
    });
    
    // Add keyboard navigation within dropdown menus
    const dropdownMenus = document.querySelectorAll('.dropdown-menu');
    dropdownMenus.forEach(menu => {
        const items = menu.querySelectorAll('.dropdown-item');
        
        items.forEach((item, index) => {
            item.addEventListener('keydown', function(e) {
                switch (e.key) {
                    case 'ArrowDown':
                        e.preventDefault();
                        const nextItem = items[index + 1] || items[0];
                        nextItem.focus();
                        break;
                    case 'ArrowUp':
                        e.preventDefault();
                        const prevItem = items[index - 1] || items[items.length - 1];
                        prevItem.focus();
                        break;
                    case 'Escape':
                        e.preventDefault();
                        const toggle = menu.previousElementSibling;
                        if (toggle) {
                            bootstrap.Dropdown.getInstance(toggle)?.hide();
                            toggle.focus();
                        }
                        break;
                    case 'Home':
                        e.preventDefault();
                        items[0].focus();
                        break;
                    case 'End':
                        e.preventDefault();
                        items[items.length - 1].focus();
                        break;
                }
            });
        });
    });
    
    // Add keyboard navigation for modals
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('shown.bs.modal', function() {
            // Focus first focusable element in modal
            const focusableElements = modal.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            if (focusableElements.length > 0) {
                focusableElements[0].focus();
            }
        });
        
        modal.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                const modalInstance = bootstrap.Modal.getInstance(modal);
                modalInstance?.hide();
            }
            
            // Trap focus within modal
            if (e.key === 'Tab') {
                const focusableElements = modal.querySelectorAll(
                    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                );
                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];
                
                if (e.shiftKey && document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                } else if (!e.shiftKey && document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        });
    });
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Alt + M: Focus main navigation
        if (e.altKey && e.key === 'm') {
            e.preventDefault();
            const mainNav = document.querySelector('nav.navbar .navbar-nav .nav-link');
            mainNav?.focus();
            announceToScreenReader('Focused on main navigation');
        }
        
        // Alt + S: Focus search (if available)
        if (e.altKey && e.key === 's') {
            e.preventDefault();
            const searchInput = document.querySelector('input[type="search"], input[placeholder*="search" i]');
            if (searchInput) {
                searchInput.focus();
                announceToScreenReader('Focused on search');
            }
        }
        
        // Alt + H: Go to main content
        if (e.altKey && e.key === 'h') {
            e.preventDefault();
            const mainContent = document.querySelector('main, #main-content');
            if (mainContent) {
                mainContent.focus();
                mainContent.scrollIntoView();
                announceToScreenReader('Jumped to main content');
            }
        }
    });
}

// Initialize focus management
function initializeFocusManagement() {
    // Add focus indicators for keyboard navigation
    const style = document.createElement('style');
    style.textContent = `
        /* Enhanced focus indicators */
        *:focus {
            outline: 2px solid var(--primary-color, #12ac8e) !important;
            outline-offset: 2px !important;
        }
        
        /* High contrast focus for better visibility */
        @media (prefers-contrast: high) {
            *:focus {
                outline: 3px solid #000 !important;
                outline-offset: 3px !important;
            }
        }
        
        /* Focus within for containers */
        .card:focus-within,
        .form-group:focus-within {
            box-shadow: 0 0 0 2px var(--primary-color, #12ac8e) !important;
        }
        
        /* Skip link styling */
        .skip-link {
            position: absolute;
            top: -40px;
            left: 6px;
            background: var(--primary-color, #12ac8e);
            color: white;
            padding: 8px;
            text-decoration: none;
            border-radius: 4px;
            z-index: 9999;
            transition: top 0.3s;
        }
        
        .skip-link:focus {
            top: 6px;
        }
    `;
    document.head.appendChild(style);
    
    // Store focus before modal opens
    let lastFocusedElement = null;
    
    document.addEventListener('show.bs.modal', function(e) {
        lastFocusedElement = document.activeElement;
    });
    
    document.addEventListener('hidden.bs.modal', function(e) {
        if (lastFocusedElement) {
            lastFocusedElement.focus();
            lastFocusedElement = null;
        }
    });
    
    // Manage focus for dynamic content
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach(function(node) {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        // Add focus management to newly added interactive elements
                        const interactiveElements = node.querySelectorAll('button, a, input, select, textarea, [tabindex]');
                        interactiveElements.forEach(element => {
                            if (!element.getAttribute('tabindex') && element.onclick) {
                                element.setAttribute('tabindex', '0');
                            }
                        });
                    }
                });
            }
        });
    });
    
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

// Initialize screen reader support
function initializeScreenReaderSupport() {
    // Create live region for announcements
    const liveRegion = document.createElement('div');
    liveRegion.id = 'screen-reader-announcements';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.style.position = 'absolute';
    liveRegion.style.left = '-10000px';
    liveRegion.style.width = '1px';
    liveRegion.style.height = '1px';
    liveRegion.style.overflow = 'hidden';
    document.body.appendChild(liveRegion);
    
    // Create assertive live region for urgent announcements
    const assertiveLiveRegion = document.createElement('div');
    assertiveLiveRegion.id = 'screen-reader-announcements-assertive';
    assertiveLiveRegion.setAttribute('aria-live', 'assertive');
    assertiveLiveRegion.setAttribute('aria-atomic', 'true');
    assertiveLiveRegion.style.position = 'absolute';
    assertiveLiveRegion.style.left = '-10000px';
    assertiveLiveRegion.style.width = '1px';
    assertiveLiveRegion.style.height = '1px';
    assertiveLiveRegion.style.overflow = 'hidden';
    document.body.appendChild(assertiveLiveRegion);
    
    // Add screen reader text for complex UI elements
    const complexElements = document.querySelectorAll('.progress, .carousel, .accordion');
    complexElements.forEach(element => {
        if (element.classList.contains('progress')) {
            const progressBar = element.querySelector('.progress-bar');
            if (progressBar) {
                const value = progressBar.getAttribute('aria-valuenow') || progressBar.style.width;
                progressBar.setAttribute('aria-label', `Progress: ${value}%`);
            }
        }
    });
    
    // Add descriptions for form validation
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const invalidFields = form.querySelectorAll('.is-invalid');
            if (invalidFields.length > 0) {
                announceToScreenReader(`Form has ${invalidFields.length} error${invalidFields.length > 1 ? 's' : ''}. Please review and correct.`, true);
            }
        });
    });
}

// Function to announce messages to screen readers
function announceToScreenReader(message, assertive = false) {
    const liveRegionId = assertive ? 'screen-reader-announcements-assertive' : 'screen-reader-announcements';
    const liveRegion = document.getElementById(liveRegionId);
    
    if (liveRegion) {
        liveRegion.textContent = message;
        
        // Clear the message after a short delay to allow for repeated announcements
        setTimeout(() => {
            liveRegion.textContent = '';
        }, 1000);
    }
}

// Initialize high contrast mode support
function initializeHighContrastMode() {
    // Detect high contrast mode preference
    const prefersHighContrast = window.matchMedia('(prefers-contrast: high)').matches;
    
    if (prefersHighContrast) {
        document.body.classList.add('high-contrast-mode');
    }
    
    // Listen for changes in contrast preference
    window.matchMedia('(prefers-contrast: high)').addEventListener('change', function(e) {
        if (e.matches) {
            document.body.classList.add('high-contrast-mode');
        } else {
            document.body.classList.remove('high-contrast-mode');
        }
    });
    
    // Add high contrast styles
    const highContrastStyles = document.createElement('style');
    highContrastStyles.textContent = `
        @media (prefers-contrast: high) {
            .high-contrast-mode {
                --primary-color: #000000;
                --primary-color-dark: #000000;
                --primary-color-light: #ffffff;
                --text-dark: #000000;
                --text-light: #000000;
                --white: #ffffff;
            }
            
            .high-contrast-mode .btn-primary {
                background-color: #000000 !important;
                border-color: #000000 !important;
                color: #ffffff !important;
            }
            
            .high-contrast-mode .btn-outline-primary {
                border-color: #000000 !important;
                color: #000000 !important;
            }
            
            .high-contrast-mode .btn-outline-primary:hover {
                background-color: #000000 !important;
                color: #ffffff !important;
            }
            
            .high-contrast-mode .card {
                border: 2px solid #000000 !important;
            }
            
            .high-contrast-mode .form-control {
                border: 2px solid #000000 !important;
            }
            
            .high-contrast-mode .form-control:focus {
                border-color: #000000 !important;
                box-shadow: 0 0 0 3px #000000 !important;
            }
        }
    `;
    document.head.appendChild(highContrastStyles);
}

// Initialize reduced motion support
function initializeReducedMotionSupport() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) {
        document.body.classList.add('reduced-motion');
    }
    
    // Listen for changes in motion preference
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', function(e) {
        if (e.matches) {
            document.body.classList.add('reduced-motion');
        } else {
            document.body.classList.remove('reduced-motion');
        }
    });
    
    // Add reduced motion styles
    const reducedMotionStyles = document.createElement('style');
    reducedMotionStyles.textContent = `
        @media (prefers-reduced-motion: reduce) {
            .reduced-motion *,
            .reduced-motion *::before,
            .reduced-motion *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
                scroll-behavior: auto !important;
            }
            
            .reduced-motion .carousel {
                transition: none !important;
            }
            
            .reduced-motion .fade {
                transition: none !important;
            }
            
            .reduced-motion .collapse {
                transition: none !important;
            }
        }
    `;
    document.head.appendChild(reducedMotionStyles);
}

// Add skip links for keyboard navigation
function addSkipLinks() {
    const skipLinks = document.createElement('div');
    skipLinks.innerHTML = `
        <a href="#main-content" class="skip-link">Skip to main content</a>
        <a href="#main-navigation" class="skip-link">Skip to navigation</a>
    `;
    document.body.insertBefore(skipLinks, document.body.firstChild);
    
    // Ensure main content has an ID
    const mainContent = document.querySelector('main');
    if (mainContent && !mainContent.id) {
        mainContent.id = 'main-content';
    }
    
    // Ensure navigation has an ID
    const mainNav = document.querySelector('nav.navbar');
    if (mainNav && !mainNav.id) {
        mainNav.id = 'main-navigation';
    }
}

// Initialize form accessibility
function initializeFormAccessibility() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        // Add form labels and descriptions
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            // Ensure all form controls have labels
            if (!input.getAttribute('aria-label') && !input.getAttribute('aria-labelledby')) {
                const label = form.querySelector(`label[for="${input.id}"]`) || 
                             input.closest('.form-group, .mb-3')?.querySelector('label');
                
                if (!label && input.placeholder) {
                    input.setAttribute('aria-label', input.placeholder);
                }
            }
            
            // Add required field indicators
            if (input.hasAttribute('required')) {
                input.setAttribute('aria-required', 'true');
                
                // Add visual indicator for required fields
                const label = form.querySelector(`label[for="${input.id}"]`);
                if (label && !label.querySelector('.required-indicator')) {
                    const indicator = document.createElement('span');
                    indicator.className = 'required-indicator';
                    indicator.textContent = ' *';
                    indicator.setAttribute('aria-label', 'required');
                    indicator.style.color = 'red';
                    label.appendChild(indicator);
                }
            }
            
            // Add error message associations
            input.addEventListener('invalid', function() {
                const errorMessage = input.parentNode.querySelector('.invalid-feedback');
                if (errorMessage) {
                    const errorId = errorMessage.id || `error-${input.id || Date.now()}`;
                    errorMessage.id = errorId;
                    input.setAttribute('aria-describedby', errorId);
                    input.setAttribute('aria-invalid', 'true');
                }
            });
            
            input.addEventListener('input', function() {
                if (input.checkValidity()) {
                    input.removeAttribute('aria-invalid');
                    input.removeAttribute('aria-describedby');
                }
            });
        });
        
        // Add form submission feedback
        form.addEventListener('submit', function(e) {
            const submitButton = form.querySelector('button[type="submit"], input[type="submit"]');
            if (submitButton) {
                submitButton.setAttribute('aria-busy', 'true');
                submitButton.disabled = true;
                
                // Re-enable button after a delay (assuming form processing)
                setTimeout(() => {
                    submitButton.removeAttribute('aria-busy');
                    submitButton.disabled = false;
                }, 3000);
            }
        });
    });
}

// Initialize live regions for dynamic content
function initializeLiveRegions() {
    // Add live regions to containers that update dynamically
    const dynamicContainers = document.querySelectorAll('[data-dynamic="true"], .toast-container, .alert-container');
    
    dynamicContainers.forEach(container => {
        if (!container.getAttribute('aria-live')) {
            container.setAttribute('aria-live', 'polite');
        }
    });
    
    // Monitor for new toast notifications
    const toastContainer = document.querySelector('.toast-container');
    if (toastContainer) {
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                mutation.addedNodes.forEach(function(node) {
                    if (node.nodeType === Node.ELEMENT_NODE && node.classList.contains('toast')) {
                        const toastBody = node.querySelector('.toast-body');
                        if (toastBody) {
                            announceToScreenReader(`Notification: ${toastBody.textContent}`);
                        }
                    }
                });
            });
        });
        
        observer.observe(toastContainer, {
            childList: true
        });
    }
}

// Add semantic landmarks
function addSemanticLandmarks() {
    // Add banner role to header if not present
    const header = document.querySelector('header, .header');
    if (header && !header.getAttribute('role')) {
        header.setAttribute('role', 'banner');
    }
    
    // Add navigation role to nav elements
    const navElements = document.querySelectorAll('nav:not([role])');
    navElements.forEach(nav => {
        nav.setAttribute('role', 'navigation');
    });
    
    // Add main role to main content
    const main = document.querySelector('main:not([role])');
    if (main) {
        main.setAttribute('role', 'main');
    }
    
    // Add complementary role to sidebars
    const sidebars = document.querySelectorAll('.sidebar, .aside, aside');
    sidebars.forEach(sidebar => {
        if (!sidebar.getAttribute('role')) {
            sidebar.setAttribute('role', 'complementary');
        }
    });
    
    // Add contentinfo role to footer
    const footer = document.querySelector('footer:not([role])');
    if (footer) {
        footer.setAttribute('role', 'contentinfo');
    }
    
    // Add search role to search forms
    const searchForms = document.querySelectorAll('form[role="search"], .search-form');
    searchForms.forEach(form => {
        form.setAttribute('role', 'search');
    });
}

// Export functions for use in other modules
window.accessibilityEnhancements = {
    announceToScreenReader,
    initializeAccessibilityFeatures,
    addAriaLabelsAndRoles,
    initializeKeyboardNavigation,
    initializeFocusManagement
};