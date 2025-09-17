/**
 * Comprehensive Error Handling System for Healthcare Management System
 * Provides global error handling, user-friendly messages, and graceful degradation
 */

class ErrorHandler {
    constructor() {
        this.errorLog = [];
        this.maxErrorLogSize = 200;
        this.isInitialized = false;
        this.errorTypes = {
            NETWORK: 'network',
            STORAGE: 'storage',
            VALIDATION: 'validation',
            AUTHENTICATION: 'authentication',
            PERMISSION: 'permission',
            SYSTEM: 'system',
            USER_INPUT: 'user_input'
        };
        
        this.initialize();
    }

    /**
     * Initialize global error handling
     */
    initialize() {
        if (this.isInitialized) return;

        // Global JavaScript error handler
        window.addEventListener('error', (event) => {
            this.handleGlobalError({
                message: event.message,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                error: event.error
            });
        });

        // Unhandled promise rejection handler
        window.addEventListener('unhandledrejection', (event) => {
            this.handleGlobalError({
                message: 'Unhandled Promise Rejection',
                error: event.reason,
                type: this.errorTypes.SYSTEM
            });
        });

        // Network error detection
        window.addEventListener('offline', () => {
            this.showUserFriendlyError(
                'Connection Lost',
                'You are currently offline. Some features may not work properly.',
                'warning',
                [{
                    text: 'Retry',
                    action: () => window.location.reload(),
                    class: 'btn-primary'
                }]
            );
        });

        window.addEventListener('online', () => {
            this.showSuccessMessage('Connection Restored', 'You are back online.');
        });

        this.isInitialized = true;
        console.log('Error handling system initialized');
    }

    /**
     * Handle global JavaScript errors
     */
    handleGlobalError(errorInfo) {
        const errorEntry = {
            id: this.generateErrorId(),
            timestamp: Date.now(),
            type: errorInfo.type || this.errorTypes.SYSTEM,
            message: errorInfo.message || 'Unknown error',
            filename: errorInfo.filename || 'unknown',
            lineno: errorInfo.lineno || 0,
            colno: errorInfo.colno || 0,
            stack: errorInfo.error?.stack || 'No stack trace available',
            userAgent: navigator.userAgent,
            url: window.location.href
        };

        this.logError(errorEntry);

        // Show user-friendly error message for critical errors
        if (this.isCriticalError(errorEntry)) {
            this.showCriticalErrorMessage(errorEntry);
        }
    }

    /**
     * Generate unique error ID
     */
    generateErrorId() {
        return 'err_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Log error to internal log
     */
    logError(errorEntry) {
        this.errorLog.push(errorEntry);

        // Keep log size manageable
        if (this.errorLog.length > this.maxErrorLogSize) {
            this.errorLog.shift();
        }

        // Log to console for debugging
        console.error('Error logged:', errorEntry);

        // In production, you might want to send errors to a logging service
        this.sendErrorToLoggingService(errorEntry);
    }

    /**
     * Send error to logging service (placeholder)
     */
    sendErrorToLoggingService(errorEntry) {
        // In a real application, send to your logging service
        // For now, just store in localStorage for debugging
        try {
            const existingLogs = JSON.parse(localStorage.getItem('healthcare_error_logs') || '[]');
            existingLogs.push(errorEntry);
            
            // Keep only last 50 errors in localStorage
            if (existingLogs.length > 50) {
                existingLogs.splice(0, existingLogs.length - 50);
            }
            
            localStorage.setItem('healthcare_error_logs', JSON.stringify(existingLogs));
        } catch (e) {
            console.warn('Failed to store error log:', e);
        }
    }

    /**
     * Check if error is critical
     */
    isCriticalError(errorEntry) {
        const criticalPatterns = [
            /cannot read property/i,
            /is not defined/i,
            /network error/i,
            /failed to fetch/i,
            /storage quota exceeded/i
        ];

        return criticalPatterns.some(pattern => 
            pattern.test(errorEntry.message) || 
            pattern.test(errorEntry.stack)
        );
    }

    /**
     * Show critical error message to user
     */
    showCriticalErrorMessage(errorEntry) {
        const errorId = errorEntry.id;
        const userMessage = this.getUserFriendlyMessage(errorEntry);

        this.showUserFriendlyError(
            'Something went wrong',
            userMessage,
            'error',
            [
                {
                    text: 'Reload Page',
                    action: () => window.location.reload(),
                    class: 'btn-primary'
                },
                {
                    text: 'Report Issue',
                    action: () => this.showErrorReportModal(errorId),
                    class: 'btn-outline-secondary'
                }
            ]
        );
    }

    /**
     * Get user-friendly error message
     */
    getUserFriendlyMessage(errorEntry) {
        const message = errorEntry.message.toLowerCase();

        if (message.includes('network') || message.includes('fetch')) {
            return 'There seems to be a connection issue. Please check your internet connection and try again.';
        }

        if (message.includes('storage') || message.includes('quota')) {
            return 'Your browser storage is full. Please clear some data or try using a different browser.';
        }

        if (message.includes('permission') || message.includes('denied')) {
            return 'You don\'t have permission to perform this action. Please contact support if you believe this is an error.';
        }

        if (message.includes('not found') || message.includes('404')) {
            return 'The requested resource could not be found. It may have been moved or deleted.';
        }

        return 'An unexpected error occurred. Our team has been notified and is working to fix the issue.';
    }

    /**
     * Show user-friendly error message
     */
    showUserFriendlyError(title, message, type = 'error', actions = []) {
        // Remove existing error modals
        const existingModal = document.getElementById('error-modal');
        if (existingModal) {
            existingModal.remove();
        }

        const iconClass = this.getIconForType(type);
        const colorClass = this.getColorClassForType(type);

        const actionsHTML = actions.map(action => `
            <button type="button" class="btn ${action.class || 'btn-secondary'}" 
                    onclick="errorHandler.executeAction('${action.action}')">
                ${action.text}
            </button>
        `).join('');

        const modalHTML = `
            <div class="modal fade" id="error-modal" tabindex="-1" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header border-0 pb-0">
                            <div class="d-flex align-items-center">
                                <i class="bi ${iconClass} fs-3 text-${colorClass} me-3"></i>
                                <h5 class="modal-title">${title}</h5>
                            </div>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <p class="mb-0">${message}</p>
                        </div>
                        <div class="modal-footer border-0 pt-0">
                            ${actionsHTML}
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        const modal = new bootstrap.Modal(document.getElementById('error-modal'));
        modal.show();

        // Store action functions for execution
        this.pendingActions = {};
        actions.forEach((action, index) => {
            this.pendingActions[action.action] = action.action;
        });
    }

    /**
     * Execute pending action
     */
    executeAction(actionKey) {
        if (typeof actionKey === 'function') {
            actionKey();
        } else if (this.pendingActions && this.pendingActions[actionKey]) {
            this.pendingActions[actionKey]();
        }
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('error-modal'));
        if (modal) {
            modal.hide();
        }
    }

    /**
     * Get icon for error type
     */
    getIconForType(type) {
        const icons = {
            'error': 'bi-exclamation-triangle-fill',
            'warning': 'bi-exclamation-triangle',
            'info': 'bi-info-circle',
            'success': 'bi-check-circle'
        };
        return icons[type] || icons.error;
    }

    /**
     * Get color class for error type
     */
    getColorClassForType(type) {
        const colors = {
            'error': 'danger',
            'warning': 'warning',
            'info': 'info',
            'success': 'success'
        };
        return colors[type] || colors.error;
    }

    /**
     * Show success message
     */
    showSuccessMessage(title, message) {
        this.showToast(title, message, 'success');
    }

    /**
     * Show warning message
     */
    showWarningMessage(title, message) {
        this.showToast(title, message, 'warning');
    }

    /**
     * Show info message
     */
    showInfoMessage(title, message) {
        this.showToast(title, message, 'info');
    }

    /**
     * Show toast notification
     */
    showToast(title, message, type = 'info') {
        // Create toast container if it doesn't exist
        let toastContainer = document.getElementById('toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toast-container';
            toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
            toastContainer.style.zIndex = '1055';
            document.body.appendChild(toastContainer);
        }

        const toastId = 'toast-' + Date.now();
        const iconClass = this.getIconForType(type);
        const colorClass = this.getColorClassForType(type);

        const toastHTML = `
            <div id="${toastId}" class="toast" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="toast-header">
                    <i class="bi ${iconClass} text-${colorClass} me-2"></i>
                    <strong class="me-auto">${title}</strong>
                    <small class="text-muted">now</small>
                    <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
                </div>
                <div class="toast-body">
                    ${message}
                </div>
            </div>
        `;

        toastContainer.insertAdjacentHTML('beforeend', toastHTML);

        const toastElement = document.getElementById(toastId);
        const toast = new bootstrap.Toast(toastElement, {
            autohide: true,
            delay: type === 'error' ? 8000 : 5000
        });
        
        toast.show();

        // Remove toast element after it's hidden
        toastElement.addEventListener('hidden.bs.toast', function() {
            toastElement.remove();
        });
    }

    /**
     * Show error report modal
     */
    showErrorReportModal(errorId) {
        const error = this.errorLog.find(e => e.id === errorId);
        if (!error) return;

        const modalHTML = `
            <div class="modal fade" id="error-report-modal" tabindex="-1" aria-hidden="true">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Report Error</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <p>Help us improve by reporting this error. The following information will be sent:</p>
                            <div class="bg-light p-3 rounded">
                                <strong>Error ID:</strong> ${error.id}<br>
                                <strong>Time:</strong> ${new Date(error.timestamp).toLocaleString()}<br>
                                <strong>Type:</strong> ${error.type}<br>
                                <strong>Message:</strong> ${error.message}
                            </div>
                            <div class="mt-3">
                                <label for="user-description" class="form-label">What were you doing when this error occurred? (Optional)</label>
                                <textarea class="form-control" id="user-description" rows="3" 
                                         placeholder="Describe what you were trying to do..."></textarea>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-primary" onclick="errorHandler.submitErrorReport('${errorId}')">
                                Send Report
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        const modal = new bootstrap.Modal(document.getElementById('error-report-modal'));
        modal.show();
    }

    /**
     * Submit error report
     */
    submitErrorReport(errorId) {
        const description = document.getElementById('user-description')?.value || '';
        const error = this.errorLog.find(e => e.id === errorId);

        if (error) {
            // In a real application, send to your error reporting service
            console.log('Error report submitted:', { error, description });
            
            this.showSuccessMessage('Report Sent', 'Thank you for helping us improve the system.');
        }

        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('error-report-modal'));
        if (modal) {
            modal.hide();
            document.getElementById('error-report-modal').remove();
        }
    }

    /**
     * Handle specific error types
     */
    handleNetworkError(error) {
        this.logError({
            id: this.generateErrorId(),
            timestamp: Date.now(),
            type: this.errorTypes.NETWORK,
            message: error.message || 'Network error occurred',
            stack: error.stack || 'No stack trace'
        });

        this.showUserFriendlyError(
            'Connection Problem',
            'Unable to connect to the server. Please check your internet connection.',
            'warning',
            [{
                text: 'Retry',
                action: () => window.location.reload(),
                class: 'btn-primary'
            }]
        );
    }

    /**
     * Handle storage errors
     */
    handleStorageError(error) {
        this.logError({
            id: this.generateErrorId(),
            timestamp: Date.now(),
            type: this.errorTypes.STORAGE,
            message: error.message || 'Storage error occurred',
            stack: error.stack || 'No stack trace'
        });

        if (error.name === 'QuotaExceededError') {
            this.showUserFriendlyError(
                'Storage Full',
                'Your browser storage is full. Please clear some data to continue.',
                'warning',
                [{
                    text: 'Clear Data',
                    action: () => this.showStorageCleanupModal(),
                    class: 'btn-primary'
                }]
            );
        }
    }

    /**
     * Handle validation errors
     */
    handleValidationError(field, message) {
        this.logError({
            id: this.generateErrorId(),
            timestamp: Date.now(),
            type: this.errorTypes.VALIDATION,
            message: `Validation error for field ${field}: ${message}`,
            field: field
        });

        // Show field-specific error
        this.showFieldError(field, message);
    }

    /**
     * Show field error
     */
    showFieldError(fieldId, message) {
        const field = document.getElementById(fieldId);
        if (!field) return;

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

    /**
     * Clear field error
     */
    clearFieldError(fieldId) {
        const field = document.getElementById(fieldId);
        if (!field) return;

        field.classList.remove('is-invalid');
        field.classList.add('is-valid');

        const errorDiv = field.parentNode.querySelector('.invalid-feedback');
        if (errorDiv) {
            errorDiv.remove();
        }
    }

    /**
     * Get error statistics
     */
    getErrorStatistics() {
        const now = Date.now();
        const oneHour = 60 * 60 * 1000;
        const oneDay = 24 * oneHour;

        const recentErrors = this.errorLog.filter(e => now - e.timestamp < oneHour);
        const todayErrors = this.errorLog.filter(e => now - e.timestamp < oneDay);

        const errorsByType = {};
        this.errorLog.forEach(error => {
            errorsByType[error.type] = (errorsByType[error.type] || 0) + 1;
        });

        return {
            total: this.errorLog.length,
            lastHour: recentErrors.length,
            today: todayErrors.length,
            byType: errorsByType,
            mostRecent: this.errorLog[this.errorLog.length - 1] || null
        };
    }

    /**
     * Clear error log
     */
    clearErrorLog() {
        this.errorLog = [];
        localStorage.removeItem('healthcare_error_logs');
    }
}

// Create global error handler instance
const errorHandler = new ErrorHandler();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ErrorHandler;
}