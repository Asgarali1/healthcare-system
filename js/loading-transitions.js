// Healthcare Management System - Loading States and Smooth Transitions

// Initialize loading and transition features when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeLoadingStates();
    initializeSmoothTransitions();
});

// Main loading states initialization
function initializeLoadingStates() {
    console.log('Initializing loading states...');
    
    // Add loading states to forms
    initializeFormLoadingStates();
    
    // Add loading states to buttons
    initializeButtonLoadingStates();
    
    // Add loading states to page navigation
    initializePageLoadingStates();
    
    // Add skeleton loading for cards and lists
    initializeSkeletonLoading();
    
    console.log('Loading states initialized successfully');
}

// Initialize smooth transitions
function initializeSmoothTransitions() {
    console.log('Initializing smooth transitions...');
    
    // Add page transition effects
    initializePageTransitions();
    
    // Add modal transition enhancements
    initializeModalTransitions();
    
    // Add card hover transitions
    initializeCardTransitions();
    
    // Add navigation transitions
    initializeNavigationTransitions();
    
    // Add content reveal animations
    initializeContentRevealAnimations();
    
    console.log('Smooth transitions initialized successfully');
}

// Initialize form loading states
function initializeFormLoadingStates() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const submitButton = form.querySelector('button[type="submit"], input[type="submit"]');
            
            if (submitButton) {
                // Store original button content
                const originalContent = submitButton.innerHTML;
                
                // Add loading state to button
                submitButton.disabled = true;
                submitButton.innerHTML = `
                    <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Processing...
                `;
                submitButton.setAttribute('aria-busy', 'true');
                
                // Store original content for restoration
                submitButton.setAttribute('data-original-content', originalContent);
            }
        });
    });
}

// Initialize button loading states
function initializeButtonLoadingStates() {
    const asyncButtons = document.querySelectorAll('[data-loading="true"], .btn-async');
    
    asyncButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            if (button.disabled) return;
            
            const originalContent = button.innerHTML;
            const loadingText = button.getAttribute('data-loading-text') || 'Loading...';
            
            // Add loading state
            button.disabled = true;
            button.innerHTML = `
                <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                ${loadingText}
            `;
            button.setAttribute('aria-busy', 'true');
            button.setAttribute('data-original-content', originalContent);
        });
    });
}

// Initialize page loading states
function initializePageLoadingStates() {
    const navigationLinks = document.querySelectorAll('a[href]:not([href^="#"]):not([target="_blank"])');
    
    navigationLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = link.getAttribute('href');
            
            if (href.startsWith('javascript:') || href.includes('://')) {
                return;
            }
            
            showPageLoadingIndicator();
        });
    });
    
    window.addEventListener('load', function() {
        hidePageLoadingIndicator();
    });
}

// Initialize skeleton loading
function initializeSkeletonLoading() {
    const skeletonContainers = document.querySelectorAll('[data-skeleton="true"]');
    
    skeletonContainers.forEach(container => {
        const skeletonType = container.getAttribute('data-skeleton-type') || 'default';
        showSkeletonLoading(container, skeletonType);
    });
}

// Initialize page transitions
function initializePageTransitions() {
    const mainContent = document.querySelector('main, .main-content');
    if (mainContent) {
        mainContent.style.opacity = '0';
        mainContent.style.transform = 'translateY(20px)';
        mainContent.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        
        setTimeout(() => {
            mainContent.style.opacity = '1';
            mainContent.style.transform = 'translateY(0)';
        }, 100);
    }
    
    const cards = document.querySelectorAll('.card, .info-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        
        setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 100 + (index * 100));
    });
}

// Initialize modal transitions
function initializeModalTransitions() {
    const modals = document.querySelectorAll('.modal');
    
    modals.forEach(modal => {
        modal.addEventListener('show.bs.modal', function() {
            const modalDialog = modal.querySelector('.modal-dialog');
            if (modalDialog) {
                modalDialog.style.transform = 'scale(0.8) translateY(-50px)';
                modalDialog.style.opacity = '0';
                modalDialog.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
                
                setTimeout(() => {
                    modalDialog.style.transform = 'scale(1) translateY(0)';
                    modalDialog.style.opacity = '1';
                }, 10);
            }
        });
    });
}

// Initialize card transitions
function initializeCardTransitions() {
    const interactiveCards = document.querySelectorAll('.card[onclick], .card.clickable, .doctor-card, .appointment-card');
    
    interactiveCards.forEach(card => {
        card.style.transition = 'transform 0.2s ease, box-shadow 0.2s ease';
        
        card.addEventListener('mouseenter', function() {
            if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                card.style.transform = 'translateY(-2px)';
                card.style.boxShadow = '0 0.5rem 1rem rgba(0, 0, 0, 0.15)';
            }
        });
        
        card.addEventListener('mouseleave', function() {
            card.style.transform = 'translateY(0)';
            card.style.boxShadow = '';
        });
    });
}

// Initialize navigation transitions
function initializeNavigationTransitions() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.style.transition = 'all 0.2s ease';
    });
}

// Initialize content reveal animations
function initializeContentRevealAnimations() {
    const revealElements = document.querySelectorAll('[data-reveal="true"], .reveal-on-scroll');
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
                observer.unobserve(element);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    revealElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(element);
    });
}

// Utility functions
function showPageLoadingIndicator() {
    let indicator = document.getElementById('page-loading-indicator');
    
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.id = 'page-loading-indicator';
        indicator.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 3px;
            background: linear-gradient(90deg, var(--primary-color) 0%, var(--secondary-color) 100%);
            z-index: 9999;
            animation: loading-bar 2s ease-in-out infinite;
        `;
        document.body.appendChild(indicator);
    }
    
    indicator.style.display = 'block';
}

function hidePageLoadingIndicator() {
    const indicator = document.getElementById('page-loading-indicator');
    if (indicator) {
        indicator.style.display = 'none';
    }
}

function showSkeletonLoading(container, type = 'default') {
    let skeletonHTML = '';
    
    switch (type) {
        case 'card':
            skeletonHTML = `
                <div class="skeleton-loader">
                    <div class="card">
                        <div class="card-body">
                            <div class="loading-skeleton skeleton-title mb-3"></div>
                            <div class="loading-skeleton skeleton-text mb-2"></div>
                            <div class="loading-skeleton skeleton-text mb-2"></div>
                            <div class="loading-skeleton skeleton-text" style="width: 70%;"></div>
                        </div>
                    </div>
                </div>
            `;
            break;
        case 'list':
            skeletonHTML = `
                <div class="skeleton-loader">
                    ${Array(5).fill().map(() => `
                        <div class="d-flex align-items-center mb-3 p-3 border rounded">
                            <div class="loading-skeleton skeleton-avatar me-3"></div>
                            <div class="flex-grow-1">
                                <div class="loading-skeleton skeleton-text mb-2"></div>
                                <div class="loading-skeleton skeleton-text" style="width: 60%;"></div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
            break;
        default:
            skeletonHTML = `
                <div class="skeleton-loader">
                    <div class="loading-skeleton skeleton-title mb-3"></div>
                    <div class="loading-skeleton skeleton-text mb-2"></div>
                    <div class="loading-skeleton skeleton-text mb-2"></div>
                    <div class="loading-skeleton skeleton-text" style="width: 80%;"></div>
                </div>
            `;
    }
    
    container.innerHTML = skeletonHTML;
}

// Add loading animation styles
const loadingStyles = document.createElement('style');
loadingStyles.textContent = `
    @keyframes loading-bar {
        0% { transform: translateX(-100%); }
        50% { transform: translateX(0%); }
        100% { transform: translateX(100%); }
    }
    
    .loading-skeleton {
        background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
        background-size: 200% 100%;
        animation: loading 1.5s infinite;
        border-radius: 0.25rem;
    }
    
    .skeleton-title {
        height: 1.5rem;
        margin-bottom: 1rem;
    }
    
    .skeleton-text {
        height: 1rem;
        margin-bottom: 0.5rem;
    }
    
    .skeleton-avatar {
        width: 50px;
        height: 50px;
        border-radius: 50%;
    }
    
    @keyframes loading {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
    }
    
    @media (prefers-reduced-motion: reduce) {
        .loading-skeleton {
            animation: none;
            background: #f0f0f0;
        }
        
        #page-loading-indicator {
            animation: none;
        }
    }
`;
document.head.appendChild(loadingStyles);

// Export functions
window.loadingTransitions = {
    showPageLoadingIndicator,
    hidePageLoadingIndicator,
    showSkeletonLoading
};