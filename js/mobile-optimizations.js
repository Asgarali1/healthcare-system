// Healthcare Management System - Mobile Optimizations

class MobileOptimizations {
    constructor() {
        this.isMobile = window.innerWidth <= 768;
        this.isTablet = window.innerWidth > 768 && window.innerWidth <= 992;
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.touchEndX = 0;
        this.touchEndY = 0;
        this.minSwipeDistance = 50;

        this.init();
    }

    init() {
        if (this.isMobile || this.isTablet) {
            this.optimizeImages();
            this.addTouchGestures();
            this.optimizeNetworkUsage();
            this.handleDeviceOrientation();
            this.optimizeScrolling();
            this.addMobileSpecificFeatures();
        }
    }

    // Optimize images for mobile networks
    optimizeImages() {
        const images = document.querySelectorAll('img');

        images.forEach(img => {
            // Add lazy loading for mobile
            if (!img.hasAttribute('loading')) {
                img.setAttribute('loading', 'lazy');
            }

            // Optimize image loading based on network conditions
            this.optimizeImageLoading(img);

            // Add error handling for failed image loads
            img.addEventListener('error', () => {
                this.handleImageError(img);
            });
        });
    }

    // Optimize image loading based on network conditions
    optimizeImageLoading(img) {
        if ('connection' in navigator) {
            const connection = navigator.connection;

            // Use lower quality images on slow connections
            if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
                img.style.filter = 'blur(1px)';
                img.addEventListener('load', () => {
                    img.style.filter = 'none';
                });
            }
        }
    }

    // Handle image loading errors
    handleImageError(img) {
        const placeholder = this.createImagePlaceholder(img.alt || 'Image');
        img.parentNode.replaceChild(placeholder, img);
    }

    // Create image placeholder
    createImagePlaceholder(altText) {
        const placeholder = document.createElement('div');
        placeholder.className = 'image-placeholder d-flex align-items-center justify-content-center bg-light text-muted';
        placeholder.style.cssText = `
            width: 100%;
            height: 200px;
            border: 1px dashed #ccc;
            border-radius: 0.375rem;
        `;
        placeholder.innerHTML = `
            <div class="text-center">
                <i class="bi bi-image fs-1 mb-2"></i>
                <div>${altText}</div>
            </div>
        `;
        return placeholder;
    }

    // Add touch gestures for mobile interactions
    addTouchGestures() {
        document.addEventListener('touchstart', (e) => {
            this.touchStartX = e.changedTouches[0].screenX;
            this.touchStartY = e.changedTouches[0].screenY;
        }, { passive: true });

        document.addEventListener('touchend', (e) => {
            this.touchEndX = e.changedTouches[0].screenX;
            this.touchEndY = e.changedTouches[0].screenY;
            this.handleGesture(e);
        }, { passive: true });

        this.addPullToRefresh();
        this.addSwipeNavigation();
    }

    // Handle touch gestures
    handleGesture(e) {
        const deltaX = this.touchEndX - this.touchStartX;
        const deltaY = this.touchEndY - this.touchStartY;

        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            if (Math.abs(deltaX) > this.minSwipeDistance) {
                if (deltaX > 0) {
                    this.handleSwipeRight(e);
                } else {
                    this.handleSwipeLeft(e);
                }
            }
        } else {
            if (Math.abs(deltaY) > this.minSwipeDistance) {
                if (deltaY > 0) {
                    this.handleSwipeDown(e);
                } else {
                    this.handleSwipeUp(e);
                }
            }
        }
    }

    // Handle swipe gestures
    handleSwipeRight(e) {
        const target = e.target.closest('[data-swipe-action]');
        if (target) {
            const action = target.getAttribute('data-swipe-action');
            this.executeSwipeAction(action, 'right', target);
        }
    }

    handleSwipeLeft(e) {
        const target = e.target.closest('[data-swipe-action]');
        if (target) {
            const action = target.getAttribute('data-swipe-action');
            this.executeSwipeAction(action, 'left', target);
        }
    }

    handleSwipeUp(e) {
        if (document.activeElement && document.activeElement.tagName === 'INPUT') {
            document.activeElement.blur();
        }
    }

    handleSwipeDown(e) {
        if (window.scrollY === 0) {
            this.triggerPullToRefresh();
        }
    }

    // Execute swipe action
    executeSwipeAction(action, direction, element) {
        switch (action) {
            case 'navigate':
                this.handleSwipeNavigation(direction, element);
                break;
            case 'dismiss':
                this.handleSwipeDismiss(direction, element);
                break;
        }
    }

    // Handle swipe navigation
    handleSwipeNavigation(direction, element) {
        const carousel = element.closest('.carousel');
        if (carousel) {
            const carouselInstance = bootstrap.Carousel.getInstance(carousel);
            if (carouselInstance) {
                if (direction === 'left') {
                    carouselInstance.next();
                } else {
                    carouselInstance.prev();
                }
            }
        }
    }

    // Add pull-to-refresh functionality
    addPullToRefresh() {
        let startY = 0;
        let currentY = 0;
        let pullDistance = 0;
        let isPulling = false;
        let refreshThreshold = 80;

        const refreshIndicator = this.createRefreshIndicator();

        document.addEventListener('touchstart', (e) => {
            if (window.scrollY === 0) {
                startY = e.touches[0].clientY;
                isPulling = true;
            }
        }, { passive: true });

        document.addEventListener('touchmove', (e) => {
            if (!isPulling || window.scrollY > 0) return;

            currentY = e.touches[0].clientY;
            pullDistance = currentY - startY;

            if (pullDistance > 0) {
                e.preventDefault();
                this.updateRefreshIndicator(refreshIndicator, pullDistance, refreshThreshold);
            }
        });

        document.addEventListener('touchend', () => {
            if (isPulling && pullDistance > refreshThreshold) {
                this.triggerPullToRefresh();
            }

            isPulling = false;
            pullDistance = 0;
            this.hideRefreshIndicator(refreshIndicator);
        });
    }

    // Create refresh indicator
    createRefreshIndicator() {
        const indicator = document.createElement('div');
        indicator.id = 'pull-refresh-indicator';
        indicator.className = 'position-fixed top-0 start-0 end-0 text-center p-3 bg-primary text-white';
        indicator.style.cssText = `
            transform: translateY(-100%);
            transition: transform 0.3s ease;
            z-index: 1050;
        `;
        indicator.innerHTML = `
            <div class="d-flex align-items-center justify-content-center">
                <div class="spinner-border spinner-border-sm me-2" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <span>Pull to refresh</span>
            </div>
        `;
        document.body.appendChild(indicator);
        return indicator;
    }

    // Update refresh indicator
    updateRefreshIndicator(indicator, pullDistance, threshold) {
        const progress = Math.min(pullDistance / threshold, 1);
        indicator.style.transform = `translateY(${-100 + (progress * 100)}%)`;

        if (progress >= 1) {
            indicator.innerHTML = `
                <div class="d-flex align-items-center justify-content-center">
                    <i class="bi bi-arrow-up-circle me-2"></i>
                    <span>Release to refresh</span>
                </div>
            `;
        }
    }

    // Hide refresh indicator
    hideRefreshIndicator(indicator) {
        indicator.style.transform = 'translateY(-100%)';
        setTimeout(() => {
            indicator.innerHTML = `
                <div class="d-flex align-items-center justify-content-center">
                    <div class="spinner-border spinner-border-sm me-2" role="status">
                        <span class="visually-hidden">Loading...</span>
                    </div>
                    <span>Pull to refresh</span>
                </div>
            `;
        }, 300);
    }

    // Trigger pull-to-refresh
    triggerPullToRefresh() {
        const indicator = document.getElementById('pull-refresh-indicator');
        if (indicator) {
            indicator.style.transform = 'translateY(0)';
            indicator.innerHTML = `
                <div class="d-flex align-items-center justify-content-center">
                    <div class="spinner-border spinner-border-sm me-2" role="status">
                        <span class="visually-hidden">Loading...</span>
                    </div>
                    <span>Refreshing...</span>
                </div>
            `;
        }

        setTimeout(() => {
            window.location.reload();
        }, 1000);
    }

    // Add swipe navigation
    addSwipeNavigation() {
        const carousels = document.querySelectorAll('.carousel');
        carousels.forEach(carousel => {
            carousel.setAttribute('data-swipe-action', 'navigate');
        });

        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            this.addModalSwipeSupport(modal);
        });
    }

    // Add modal swipe support
    addModalSwipeSupport(modal) {
        let startY = 0;
        let currentY = 0;
        let isDragging = false;

        modal.addEventListener('touchstart', (e) => {
            startY = e.touches[0].clientY;
            isDragging = true;
        }, { passive: true });

        modal.addEventListener('touchmove', (e) => {
            if (!isDragging) return;

            currentY = e.touches[0].clientY;
            const deltaY = currentY - startY;

            if (deltaY > 0) {
                modal.style.transform = `translateY(${deltaY}px)`;
            }
        }, { passive: true });

        modal.addEventListener('touchend', () => {
            if (!isDragging) return;

            const deltaY = currentY - startY;

            if (deltaY > 100) {
                const modalInstance = bootstrap.Modal.getInstance(modal);
                if (modalInstance) {
                    modalInstance.hide();
                }
            } else {
                modal.style.transform = 'translateY(0)';
            }

            isDragging = false;
        });
    }

    // Optimize network usage
    optimizeNetworkUsage() {
        if ('connection' in navigator) {
            const connection = navigator.connection;

            if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
                this.enableDataSavingMode();
            }

            connection.addEventListener('change', () => {
                this.handleConnectionChange(connection);
            });
        }
    }

    // Enable data saving mode
    enableDataSavingMode() {
        const videos = document.querySelectorAll('video[autoplay]');
        videos.forEach(video => {
            video.removeAttribute('autoplay');
            video.setAttribute('preload', 'none');
        });

        const images = document.querySelectorAll('img');
        images.forEach(img => {
            img.style.filter = 'blur(0.5px)';
        });

        this.showDataSavingNotification();
    }

    // Handle connection changes
    handleConnectionChange(connection) {
        if (connection.effectiveType === '4g' || connection.effectiveType === '3g') {
            this.disableDataSavingMode();
        } else {
            this.enableDataSavingMode();
        }
    }

    // Disable data saving mode
    disableDataSavingMode() {
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            img.style.filter = 'none';
        });
    }

    // Show data saving notification
    showDataSavingNotification() {
        if (typeof showToast === 'function') {
            showToast('Data saving mode enabled due to slow connection', 'info');
        }
    }

    // Handle device orientation
    handleDeviceOrientation() {
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                this.adjustLayoutForOrientation();
            }, 100);
        });
    }

    // Adjust layout for orientation
    adjustLayoutForOrientation() {
        const isLandscape = window.innerWidth > window.innerHeight;

        if (isLandscape) {
            document.body.classList.add('landscape-mode');
            document.body.classList.remove('portrait-mode');
        } else {
            document.body.classList.add('portrait-mode');
            document.body.classList.remove('landscape-mode');
        }

        const videoCallLayout = document.querySelector('.video-call-layout');
        if (videoCallLayout) {
            if (isLandscape) {
                videoCallLayout.style.height = '80vh';
            } else {
                videoCallLayout.style.height = '60vh';
            }
        }
    }

    // Optimize scrolling
    optimizeScrolling() {
        let ticking = false;

        const optimizedScroll = () => {
            this.updateScrollElements();
            ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(optimizedScroll);
                ticking = true;
            }
        }, { passive: true });
    }

    // Update scroll elements
    updateScrollElements() {
        const scrollTop = window.pageYOffset;

        const navbar = document.querySelector('.navbar');
        if (navbar) {
            if (scrollTop > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }

        this.updateBackToTopButton(scrollTop);
    }

    // Update back-to-top button
    updateBackToTopButton(scrollTop) {
        let backToTopBtn = document.getElementById('back-to-top-mobile');

        if (scrollTop > 300 && !backToTopBtn) {
            backToTopBtn = this.createBackToTopButton();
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

    // Create back-to-top button
    createBackToTopButton() {
        const button = document.createElement('button');
        button.id = 'back-to-top-mobile';
        button.className = 'btn btn-primary position-fixed';
        button.style.cssText = `
            bottom: 2rem;
            right: 2rem;
            z-index: 1000;
            border-radius: 50%;
            width: 56px;
            height: 56px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            transition: all 0.3s ease;
            opacity: 0;
            visibility: hidden;
        `;
        button.innerHTML = '<i class="bi bi-arrow-up fs-5"></i>';
        button.title = 'Back to top';

        button.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });

        document.body.appendChild(button);
        return button;
    }

    // Add mobile-specific features
    addMobileSpecificFeatures() {
        this.addHapticFeedback();
        this.handleMobileKeyboard();
        this.enhanceFormsForMobile();
        this.enhanceModalsForMobile();
    }

    // Add haptic feedback
    addHapticFeedback() {
        if ('vibrate' in navigator) {
            const buttons = document.querySelectorAll('button, .btn');
            buttons.forEach(button => {
                button.addEventListener('click', () => {
                    navigator.vibrate(10);
                });
            });
        }
    }

    // Handle mobile keyboard
    handleMobileKeyboard() {
        const inputs = document.querySelectorAll('input, textarea');

        inputs.forEach(input => {
            input.addEventListener('focus', () => {
                setTimeout(() => {
                    input.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 300);
            });

            input.addEventListener('blur', () => {
                window.scrollTo(0, 0);
            });
        });
    }

    // Enhance forms for mobile
    enhanceFormsForMobile() {
        const forms = document.querySelectorAll('form');

        forms.forEach(form => {
            form.addEventListener('submit', (e) => {
                const firstInvalidField = form.querySelector(':invalid');
                if (firstInvalidField) {
                    e.preventDefault();
                    firstInvalidField.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    firstInvalidField.focus();
                }
            });
        });
    }

    // Enhance modals for mobile
    enhanceModalsForMobile() {
        const modals = document.querySelectorAll('.modal');

        modals.forEach(modal => {
            modal.addEventListener('shown.bs.modal', () => {
                document.body.style.overflow = 'hidden';

                const modalDialog = modal.querySelector('.modal-dialog');
                if (modalDialog && this.isMobile) {
                    modalDialog.style.maxHeight = '90vh';
                    modalDialog.style.margin = '5vh auto';
                }
            });

            modal.addEventListener('hidden.bs.modal', () => {
                document.body.style.overflow = '';
            });
        });
    }
}

// Initialize mobile optimizations
document.addEventListener('DOMContentLoaded', function () {
    new MobileOptimizations();
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = MobileOptimizations;
}