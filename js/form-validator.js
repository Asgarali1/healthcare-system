/**
 * Comprehensive Form Validation System with Real-time Feedback
 * Provides client-side validation with user-friendly error messages
 */

class FormValidator {
    constructor() {
        this.validationRules = {};
        this.customValidators = {};
        this.validatedForms = new Set();
        this.debounceTimers = {};
        this.debounceDelay = 300;
        
        this.initializeDefaultValidators();
    }

    /**
     * Initialize default validation rules
     */
    initializeDefaultValidators() {
        this.customValidators = {
            email: {
                test: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
                message: 'Please enter a valid email address'
            },
            phone: {
                test: (value) => /^[\+]?[1-9][\d]{0,15}$/.test(value.replace(/[\s\-\(\)]/g, '')),
                message: 'Please enter a valid phone number'
            },
            password: {
                test: (value) => value.length >= 8,
                message: 'Password must be at least 8 characters long'
            },
            strongPassword: {
                test: (value) => {
                    return value.length >= 8 &&
                           /[a-z]/.test(value) &&
                           /[A-Z]/.test(value) &&
                           /\d/.test(value) &&
                           /[!@#$%^&*(),.?":{}|<>]/.test(value);
                },
                message: 'Password must contain at least 8 characters with uppercase, lowercase, number, and special character'
            },
            date: {
                test: (value) => {
                    const date = new Date(value);
                    return date instanceof Date && !isNaN(date);
                },
                message: 'Please enter a valid date'
            },
            futureDate: {
                test: (value) => {
                    const date = new Date(value);
                    return date > new Date();
                },
                message: 'Date must be in the future'
            },
            pastDate: {
                test: (value) => {
                    const date = new Date(value);
                    return date < new Date();
                },
                message: 'Date must be in the past'
            },
            age: {
                test: (value) => {
                    const birthDate = new Date(value);
                    const today = new Date();
                    const age = today.getFullYear() - birthDate.getFullYear();
                    return age >= 0 && age <= 150;
                },
                message: 'Please enter a valid birth date'
            },
            minLength: (min) => ({
                test: (value) => value.length >= min,
                message: `Must be at least ${min} characters long`
            }),
            maxLength: (max) => ({
                test: (value) => value.length <= max,
                message: `Must be no more than ${max} characters long`
            }),
            numeric: {
                test: (value) => /^\d+$/.test(value),
                message: 'Please enter numbers only'
            },
            decimal: {
                test: (value) => /^\d+(\.\d+)?$/.test(value),
                message: 'Please enter a valid number'
            },
            url: {
                test: (value) => {
                    try {
                        new URL(value);
                        return true;
                    } catch {
                        return false;
                    }
                },
                message: 'Please enter a valid URL'
            }
        };
    }

    /**
     * Initialize form validation
     */
    initializeForm(formId, options = {}) {
        const form = document.getElementById(formId);
        if (!form) {
            console.warn(`Form with ID '${formId}' not found`);
            return false;
        }

        if (this.validatedForms.has(formId)) {
            console.warn(`Form '${formId}' is already initialized`);
            return false;
        }

        const config = {
            validateOnInput: true,
            validateOnBlur: true,
            showSuccessStates: true,
            submitValidation: true,
            ...options
        };

        this.validationRules[formId] = config.rules || {};
        this.validatedForms.add(formId);

        // Add event listeners
        this.addFormEventListeners(form, config);

        console.log(`Form validation initialized for '${formId}'`);
        return true;
    }

    /**
     * Add event listeners to form
     */
    addFormEventListeners(form, config) {
        const formId = form.id;

        // Input event listeners for real-time validation
        if (config.validateOnInput) {
            form.addEventListener('input', (event) => {
                if (event.target.matches('input, textarea, select')) {
                    this.debounceValidation(event.target, formId);
                }
            });
        }

        // Blur event listeners
        if (config.validateOnBlur) {
            form.addEventListener('blur', (event) => {
                if (event.target.matches('input, textarea, select')) {
                    this.validateField(event.target, formId);
                }
            }, true);
        }

        // Submit event listener
        if (config.submitValidation) {
            form.addEventListener('submit', (event) => {
                if (!this.validateForm(formId)) {
                    event.preventDefault();
                    event.stopPropagation();
                    
                    // Focus on first invalid field
                    const firstInvalid = form.querySelector('.is-invalid');
                    if (firstInvalid) {
                        firstInvalid.focus();
                        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                }
            });
        }

        // Password confirmation matching
        this.setupPasswordConfirmation(form);

        // Custom field interactions
        this.setupCustomFieldInteractions(form);
    }

    /**
     * Debounce validation to avoid excessive validation calls
     */
    debounceValidation(field, formId) {
        const fieldId = field.id || field.name;
        const timerId = `${formId}_${fieldId}`;

        clearTimeout(this.debounceTimers[timerId]);
        this.debounceTimers[timerId] = setTimeout(() => {
            this.validateField(field, formId);
        }, this.debounceDelay);
    }

    /**
     * Validate individual field
     */
    validateField(field, formId) {
        const fieldRules = this.getFieldRules(field, formId);
        const value = field.value.trim();
        const fieldName = field.getAttribute('data-field-name') || field.name || field.id;

        // Clear previous validation state
        this.clearFieldValidation(field);

        // Skip validation for optional empty fields
        if (!field.required && value === '') {
            return true;
        }

        // Required field validation
        if (field.required && value === '') {
            this.showFieldError(field, `${fieldName} is required`);
            return false;
        }

        // Apply custom validation rules
        for (const rule of fieldRules) {
            const validator = this.getValidator(rule);
            if (validator && !validator.test(value)) {
                this.showFieldError(field, validator.message);
                return false;
            }
        }

        // Show success state if enabled
        const formConfig = this.validationRules[formId];
        if (formConfig && formConfig.showSuccessStates !== false) {
            this.showFieldSuccess(field);
        }

        return true;
    }

    /**
     * Get validation rules for a field
     */
    getFieldRules(field, formId) {
        const rules = [];
        
        // Get rules from data attributes
        const dataRules = field.getAttribute('data-validate');
        if (dataRules) {
            rules.push(...dataRules.split(',').map(rule => rule.trim()));
        }

        // Get rules from form configuration
        const formRules = this.validationRules[formId];
        if (formRules && formRules[field.id]) {
            rules.push(...formRules[field.id]);
        }

        // Auto-detect rules based on input type and attributes
        if (field.type === 'email') rules.push('email');
        if (field.type === 'tel') rules.push('phone');
        if (field.type === 'url') rules.push('url');
        if (field.type === 'number') rules.push('numeric');
        if (field.type === 'date') rules.push('date');
        
        if (field.minLength) rules.push(`minLength:${field.minLength}`);
        if (field.maxLength) rules.push(`maxLength:${field.maxLength}`);

        return rules;
    }

    /**
     * Get validator function
     */
    getValidator(rule) {
        if (typeof rule === 'string') {
            // Handle parameterized rules (e.g., "minLength:5")
            const [ruleName, param] = rule.split(':');
            
            if (param && typeof this.customValidators[ruleName] === 'function') {
                return this.customValidators[ruleName](parseInt(param) || param);
            }
            
            return this.customValidators[ruleName];
        }
        
        return rule;
    }

    /**
     * Show field error
     */
    showFieldError(field, message) {
        field.classList.add('is-invalid');
        field.classList.remove('is-valid');

        // Remove existing feedback
        this.removeFieldFeedback(field);

        // Add error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'invalid-feedback';
        errorDiv.textContent = message;
        
        // Insert after field or after input group
        const insertAfter = field.closest('.input-group') || field;
        insertAfter.parentNode.insertBefore(errorDiv, insertAfter.nextSibling);

        // Log validation error
        if (typeof errorHandler !== 'undefined') {
            errorHandler.handleValidationError(field.id, message);
        }
    }

    /**
     * Show field success
     */
    showFieldSuccess(field) {
        field.classList.add('is-valid');
        field.classList.remove('is-invalid');

        // Remove existing feedback
        this.removeFieldFeedback(field);

        // Add success message if configured
        const successMessage = field.getAttribute('data-success-message');
        if (successMessage) {
            const successDiv = document.createElement('div');
            successDiv.className = 'valid-feedback';
            successDiv.textContent = successMessage;
            
            const insertAfter = field.closest('.input-group') || field;
            insertAfter.parentNode.insertBefore(successDiv, insertAfter.nextSibling);
        }
    }

    /**
     * Clear field validation state
     */
    clearFieldValidation(field) {
        field.classList.remove('is-invalid', 'is-valid');
        this.removeFieldFeedback(field);
    }

    /**
     * Remove field feedback messages
     */
    removeFieldFeedback(field) {
        const parent = field.parentNode;
        const feedbacks = parent.querySelectorAll('.invalid-feedback, .valid-feedback');
        feedbacks.forEach(feedback => feedback.remove());
    }

    /**
     * Validate entire form
     */
    validateForm(formId) {
        const form = document.getElementById(formId);
        if (!form) return false;

        let isValid = true;
        const fields = form.querySelectorAll('input, textarea, select');

        fields.forEach(field => {
            if (!this.validateField(field, formId)) {
                isValid = false;
            }
        });

        // Show form-level feedback
        if (isValid) {
            this.showFormSuccess(form);
        } else {
            this.showFormError(form);
        }

        return isValid;
    }

    /**
     * Show form success state
     */
    showFormSuccess(form) {
        form.classList.add('was-validated');
        
        // Remove any existing form error messages
        const existingErrors = form.querySelectorAll('.form-error-message');
        existingErrors.forEach(error => error.remove());
    }

    /**
     * Show form error state
     */
    showFormError(form) {
        form.classList.add('was-validated');
        
        // Remove existing form error message
        const existingError = form.querySelector('.form-error-message');
        if (existingError) {
            existingError.remove();
        }

        // Add form error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'alert alert-danger form-error-message mt-3';
        errorDiv.innerHTML = `
            <i class="bi bi-exclamation-triangle me-2"></i>
            Please correct the errors above and try again.
        `;
        
        form.appendChild(errorDiv);

        // Scroll to form error
        errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    /**
     * Setup password confirmation validation
     */
    setupPasswordConfirmation(form) {
        const passwordField = form.querySelector('input[type="password"]');
        const confirmField = form.querySelector('input[data-confirm-password]');

        if (passwordField && confirmField) {
            const validatePasswordMatch = () => {
                if (confirmField.value && passwordField.value !== confirmField.value) {
                    this.showFieldError(confirmField, 'Passwords do not match');
                    return false;
                } else if (confirmField.value) {
                    this.showFieldSuccess(confirmField);
                    return true;
                }
                return true;
            };

            passwordField.addEventListener('input', validatePasswordMatch);
            confirmField.addEventListener('input', validatePasswordMatch);
        }
    }

    /**
     * Setup custom field interactions
     */
    setupCustomFieldInteractions(form) {
        // Date field constraints
        const dateFields = form.querySelectorAll('input[type="date"]');
        dateFields.forEach(field => {
            if (field.hasAttribute('data-min-age')) {
                const minAge = parseInt(field.getAttribute('data-min-age'));
                const maxDate = new Date();
                maxDate.setFullYear(maxDate.getFullYear() - minAge);
                field.max = maxDate.toISOString().split('T')[0];
            }

            if (field.hasAttribute('data-max-age')) {
                const maxAge = parseInt(field.getAttribute('data-max-age'));
                const minDate = new Date();
                minDate.setFullYear(minDate.getFullYear() - maxAge);
                field.min = minDate.toISOString().split('T')[0];
            }
        });

        // Numeric field constraints
        const numericFields = form.querySelectorAll('input[type="number"]');
        numericFields.forEach(field => {
            field.addEventListener('input', () => {
                const value = parseFloat(field.value);
                if (field.min && value < parseFloat(field.min)) {
                    this.showFieldError(field, `Value must be at least ${field.min}`);
                } else if (field.max && value > parseFloat(field.max)) {
                    this.showFieldError(field, `Value must be no more than ${field.max}`);
                }
            });
        });
    }

    /**
     * Add custom validator
     */
    addCustomValidator(name, validator) {
        this.customValidators[name] = validator;
    }

    /**
     * Remove form validation
     */
    removeFormValidation(formId) {
        const form = document.getElementById(formId);
        if (form) {
            // Remove validation classes
            form.classList.remove('was-validated');
            
            // Clear all field validation states
            const fields = form.querySelectorAll('input, textarea, select');
            fields.forEach(field => this.clearFieldValidation(field));
            
            // Remove form error messages
            const errorMessages = form.querySelectorAll('.form-error-message');
            errorMessages.forEach(msg => msg.remove());
        }

        // Remove from tracking
        this.validatedForms.delete(formId);
        delete this.validationRules[formId];
    }

    /**
     * Get validation summary for form
     */
    getValidationSummary(formId) {
        const form = document.getElementById(formId);
        if (!form) return null;

        const fields = form.querySelectorAll('input, textarea, select');
        const summary = {
            total: fields.length,
            valid: 0,
            invalid: 0,
            errors: []
        };

        fields.forEach(field => {
            if (field.classList.contains('is-valid')) {
                summary.valid++;
            } else if (field.classList.contains('is-invalid')) {
                summary.invalid++;
                const errorMsg = field.parentNode.querySelector('.invalid-feedback');
                if (errorMsg) {
                    summary.errors.push({
                        field: field.id || field.name,
                        message: errorMsg.textContent
                    });
                }
            }
        });

        return summary;
    }
}

// Create global form validator instance
const formValidator = new FormValidator();

// Auto-initialize forms with data-validate-form attribute
document.addEventListener('DOMContentLoaded', function() {
    const autoForms = document.querySelectorAll('[data-validate-form]');
    autoForms.forEach(form => {
        const options = {};
        
        // Parse options from data attributes
        if (form.hasAttribute('data-validate-on-input')) {
            options.validateOnInput = form.getAttribute('data-validate-on-input') !== 'false';
        }
        if (form.hasAttribute('data-validate-on-blur')) {
            options.validateOnBlur = form.getAttribute('data-validate-on-blur') !== 'false';
        }
        if (form.hasAttribute('data-show-success')) {
            options.showSuccessStates = form.getAttribute('data-show-success') !== 'false';
        }

        formValidator.initializeForm(form.id, options);
    });
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FormValidator;
}