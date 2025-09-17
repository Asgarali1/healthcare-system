/**
 * LocalStorage utility functions for healthcare management system
 * Provides secure and reliable data persistence with comprehensive error handling
 */

class StorageManager {
    constructor() {
        this.prefix = 'healthcare_';
        this.version = '1.1';
        this.isAvailable = this.checkStorageAvailability();
        this.maxRetries = 3;
        this.retryDelay = 100;
        this.compressionEnabled = true;
        this.encryptionEnabled = false; // Can be enabled for sensitive data
        
        // Initialize data validation schemas
        this.schemas = this.initializeSchemas();
        
        // Initialize error tracking
        this.errorLog = [];
        this.maxErrorLogSize = 100;
        
        // Check for data migration needs
        this.checkDataMigration();
        
        // Initialize backup system
        this.initializeBackupSystem();
    }

    /**
     * Initialize data validation schemas
     */
    initializeSchemas() {
        return {
            user: {
                required: ['id', 'firstName', 'lastName', 'email'],
                types: {
                    id: 'string',
                    firstName: 'string',
                    lastName: 'string',
                    email: 'string',
                    phone: 'string',
                    dateOfBirth: 'string'
                }
            },
            appointment: {
                required: ['id', 'patientId', 'doctorId', 'date', 'time', 'status'],
                types: {
                    id: 'string',
                    patientId: 'string',
                    doctorId: 'string',
                    date: 'string',
                    time: 'string',
                    status: 'string',
                    type: 'string'
                }
            },
            healthRecord: {
                required: ['id', 'patientId', 'type', 'date'],
                types: {
                    id: 'string',
                    patientId: 'string',
                    type: 'string',
                    title: 'string',
                    date: 'string'
                }
            },
            notification: {
                required: ['id', 'userId', 'type', 'message'],
                types: {
                    id: 'string',
                    userId: 'string',
                    type: 'string',
                    message: 'string',
                    isRead: 'boolean'
                }
            }
        };
    }

    /**
     * Check for data migration needs
     */
    checkDataMigration() {
        if (!this.isAvailable) return;

        try {
            const currentVersion = this.getItem('_system_version') || '1.0';
            if (currentVersion !== this.version) {
                this.performDataMigration(currentVersion, this.version);
            }
        } catch (error) {
            this.logError('Migration check failed', error);
        }
    }

    /**
     * Initialize backup system
     */
    initializeBackupSystem() {
        if (!this.isAvailable) return;

        // Set up automatic backup every 24 hours
        const lastBackup = this.getItem('_last_backup_timestamp');
        const now = Date.now();
        const twentyFourHours = 24 * 60 * 60 * 1000;

        if (!lastBackup || (now - lastBackup) > twentyFourHours) {
            this.createAutomaticBackup();
        }
    }

    /**
     * Check if localStorage is available
     */
    checkStorageAvailability() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            console.warn('LocalStorage is not available:', e);
            this.logError('Storage availability check failed', e);
            return false;
        }
    }

    /**
     * Generate prefixed key
     */
    getKey(key) {
        return this.prefix + key;
    }

    /**
     * Log error for debugging and monitoring
     */
    logError(message, error) {
        const errorEntry = {
            timestamp: Date.now(),
            message,
            error: error.toString(),
            stack: error.stack
        };

        this.errorLog.push(errorEntry);

        // Keep error log size manageable
        if (this.errorLog.length > this.maxErrorLogSize) {
            this.errorLog.shift();
        }

        console.error(`Storage Error: ${message}`, error);
    }

    /**
     * Validate data against schema
     */
    validateData(data, schemaName) {
        if (!data || !schemaName || !this.schemas[schemaName]) {
            return { valid: false, errors: ['Invalid data or schema'] };
        }

        const schema = this.schemas[schemaName];
        const errors = [];

        // Check required fields
        schema.required.forEach(field => {
            if (!(field in data) || data[field] === null || data[field] === undefined) {
                errors.push(`Required field '${field}' is missing`);
            }
        });

        // Check data types
        Object.keys(schema.types).forEach(field => {
            if (field in data && data[field] !== null && data[field] !== undefined) {
                const expectedType = schema.types[field];
                const actualType = typeof data[field];
                
                if (actualType !== expectedType) {
                    errors.push(`Field '${field}' should be ${expectedType}, got ${actualType}`);
                }
            }
        });

        return { valid: errors.length === 0, errors };
    }

    /**
     * Sanitize input data
     */
    sanitizeData(data) {
        if (typeof data !== 'object' || data === null) {
            return data;
        }

        const sanitized = Array.isArray(data) ? [] : {};

        for (const key in data) {
            if (data.hasOwnProperty(key)) {
                let value = data[key];

                // Sanitize strings
                if (typeof value === 'string') {
                    // Remove potential XSS vectors
                    value = value.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
                    value = value.replace(/javascript:/gi, '');
                    value = value.replace(/on\w+\s*=/gi, '');
                    // Trim whitespace
                    value = value.trim();
                }

                // Recursively sanitize objects and arrays
                if (typeof value === 'object' && value !== null) {
                    value = this.sanitizeData(value);
                }

                sanitized[key] = value;
            }
        }

        return sanitized;
    }

    /**
     * Set item in localStorage with comprehensive error handling and validation
     */
    setItem(key, value, schemaName = null) {
        if (!this.isAvailable) {
            this.logError('Storage not available', new Error('LocalStorage unavailable'));
            return false;
        }

        return this.retryOperation(() => {
            // Sanitize data
            const sanitizedValue = this.sanitizeData(value);

            // Validate data if schema provided
            if (schemaName) {
                const validation = this.validateData(sanitizedValue, schemaName);
                if (!validation.valid) {
                    throw new Error(`Data validation failed: ${validation.errors.join(', ')}`);
                }
            }

            const prefixedKey = this.getKey(key);
            const dataWrapper = {
                data: sanitizedValue,
                timestamp: Date.now(),
                version: this.version,
                checksum: this.generateChecksum(sanitizedValue)
            };

            // Compress data if enabled and data is large
            let serializedValue = JSON.stringify(dataWrapper);
            if (this.compressionEnabled && serializedValue.length > 1024) {
                serializedValue = this.compressData(serializedValue);
                dataWrapper.compressed = true;
            }

            localStorage.setItem(prefixedKey, JSON.stringify(dataWrapper));
            return true;
        }, `setItem(${key})`);
    }

    /**
     * Retry operation with exponential backoff
     */
    retryOperation(operation, operationName) {
        let lastError;
        
        for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
            try {
                return operation();
            } catch (error) {
                lastError = error;
                this.logError(`${operationName} failed (attempt ${attempt}/${this.maxRetries})`, error);
                
                if (attempt < this.maxRetries) {
                    // Wait before retrying with exponential backoff
                    const delay = this.retryDelay * Math.pow(2, attempt - 1);
                    this.sleep(delay);
                } else {
                    // Handle specific error types
                    if (error.name === 'QuotaExceededError') {
                        this.handleQuotaExceeded();
                        // Try one more time after cleanup
                        try {
                            return operation();
                        } catch (finalError) {
                            this.logError(`${operationName} failed after cleanup`, finalError);
                        }
                    }
                }
            }
        }
        
        throw lastError;
    }

    /**
     * Sleep for specified milliseconds (synchronous)
     */
    sleep(ms) {
        const start = Date.now();
        while (Date.now() - start < ms) {
            // Busy wait
        }
    }

    /**
     * Generate checksum for data integrity
     */
    generateChecksum(data) {
        const str = JSON.stringify(data);
        let hash = 0;
        
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        
        return Math.abs(hash).toString(16);
    }

    /**
     * Verify data integrity using checksum
     */
    verifyChecksum(data, expectedChecksum) {
        const actualChecksum = this.generateChecksum(data);
        return actualChecksum === expectedChecksum;
    }

    /**
     * Simple compression for large data
     */
    compressData(data) {
        // Simple run-length encoding for demonstration
        // In production, consider using a proper compression library
        return data.replace(/(.)\1{2,}/g, (match, char) => {
            return `${char}*${match.length}`;
        });
    }

    /**
     * Decompress data
     */
    decompressData(compressedData) {
        return compressedData.replace(/(.)\*(\d+)/g, (match, char, count) => {
            return char.repeat(parseInt(count));
        });
    }

    /**
     * Get item from localStorage with comprehensive error handling
     */
    getItem(key) {
        if (!this.isAvailable) {
            return null;
        }

        return this.retryOperation(() => {
            const prefixedKey = this.getKey(key);
            const item = localStorage.getItem(prefixedKey);
            
            if (!item) {
                return null;
            }

            let parsed;
            try {
                parsed = JSON.parse(item);
            } catch (parseError) {
                this.logError(`Failed to parse data for key: ${key}`, parseError);
                this.removeItem(key); // Remove corrupted data
                return null;
            }
            
            // Validate data structure
            if (!parsed.data || !parsed.timestamp) {
                this.logError(`Invalid data structure for key: ${key}`, new Error('Missing required fields'));
                this.removeItem(key);
                return null;
            }

            // Verify data integrity if checksum exists
            if (parsed.checksum && !this.verifyChecksum(parsed.data, parsed.checksum)) {
                this.logError(`Data integrity check failed for key: ${key}`, new Error('Checksum mismatch'));
                this.removeItem(key);
                return null;
            }

            // Decompress data if needed
            if (parsed.compressed) {
                try {
                    const decompressed = this.decompressData(JSON.stringify(parsed.data));
                    parsed.data = JSON.parse(decompressed);
                } catch (decompressionError) {
                    this.logError(`Failed to decompress data for key: ${key}`, decompressionError);
                    this.removeItem(key);
                    return null;
                }
            }

            return parsed.data;
        }, `getItem(${key})`);
    }

    /**
     * Remove item from localStorage
     */
    removeItem(key) {
        if (!this.isAvailable) {
            return false;
        }

        try {
            const prefixedKey = this.getKey(key);
            localStorage.removeItem(prefixedKey);
            return true;
        } catch (e) {
            console.error('Error removing from storage:', e);
            return false;
        }
    }

    /**
     * Clear all healthcare-related data
     */
    clear() {
        if (!this.isAvailable) {
            return false;
        }

        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(this.prefix)) {
                    localStorage.removeItem(key);
                }
            });
            return true;
        } catch (e) {
            console.error('Error clearing storage:', e);
            return false;
        }
    }

    /**
     * Get all keys with the healthcare prefix
     */
    getAllKeys() {
        if (!this.isAvailable) {
            return [];
        }

        try {
            const keys = Object.keys(localStorage);
            return keys
                .filter(key => key.startsWith(this.prefix))
                .map(key => key.replace(this.prefix, ''));
        } catch (e) {
            console.error('Error getting keys:', e);
            return [];
        }
    }

    /**
     * Handle storage quota exceeded
     */
    handleQuotaExceeded() {
        console.warn('Storage quota exceeded. Attempting cleanup...');
        
        try {
            // Remove old data (older than 30 days)
            const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
            const keys = Object.keys(localStorage);
            
            keys.forEach(key => {
                if (key.startsWith(this.prefix)) {
                    try {
                        const item = JSON.parse(localStorage.getItem(key));
                        if (item.timestamp && item.timestamp < thirtyDaysAgo) {
                            localStorage.removeItem(key);
                        }
                    } catch (e) {
                        // Remove corrupted items
                        localStorage.removeItem(key);
                    }
                }
            });
        } catch (e) {
            console.error('Error during cleanup:', e);
        }
    }

    /**
     * Get storage usage information
     */
    getStorageInfo() {
        if (!this.isAvailable) {
            return { available: false };
        }

        try {
            let totalSize = 0;
            let itemCount = 0;
            
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(this.prefix)) {
                    totalSize += localStorage.getItem(key).length;
                    itemCount++;
                }
            });

            return {
                available: true,
                itemCount,
                totalSize,
                totalSizeKB: Math.round(totalSize / 1024 * 100) / 100
            };
        } catch (e) {
            console.error('Error getting storage info:', e);
            return { available: false };
        }
    }

    /**
     * Backup data to JSON
     */
    exportData() {
        if (!this.isAvailable) {
            return null;
        }

        try {
            const data = {};
            const keys = this.getAllKeys();
            
            keys.forEach(key => {
                data[key] = this.getItem(key);
            });

            return {
                version: '1.0',
                timestamp: Date.now(),
                data
            };
        } catch (e) {
            console.error('Error exporting data:', e);
            return null;
        }
    }

    /**
     * Restore data from backup
     */
    importData(backupData) {
        if (!this.isAvailable || !backupData || !backupData.data) {
            return false;
        }

        try {
            Object.keys(backupData.data).forEach(key => {
                this.setItem(key, backupData.data[key]);
            });
            return true;
        } catch (e) {
            console.error('Error importing data:', e);
            return false;
        }
    }

    /**
     * Perform data migration between versions
     */
    performDataMigration(fromVersion, toVersion) {
        console.log(`Migrating data from version ${fromVersion} to ${toVersion}`);
        
        try {
            // Migration logic based on version changes
            if (fromVersion === '1.0' && toVersion === '1.1') {
                this.migrateFrom1_0To1_1();
            }
            
            // Update system version
            this.setItem('_system_version', toVersion);
            console.log('Data migration completed successfully');
            
        } catch (error) {
            this.logError('Data migration failed', error);
            throw error;
        }
    }

    /**
     * Migrate data from version 1.0 to 1.1
     */
    migrateFrom1_0To1_1() {
        const keys = this.getAllKeys();
        
        keys.forEach(key => {
            if (key.startsWith('_system')) return; // Skip system keys
            
            try {
                const prefixedKey = this.getKey(key);
                const rawData = localStorage.getItem(prefixedKey);
                
                if (rawData) {
                    const parsed = JSON.parse(rawData);
                    
                    // Check if data is in old format (missing checksum)
                    if (!parsed.checksum && parsed.data) {
                        // Add checksum to existing data
                        parsed.checksum = this.generateChecksum(parsed.data);
                        parsed.version = '1.1';
                        
                        localStorage.setItem(prefixedKey, JSON.stringify(parsed));
                    }
                }
            } catch (error) {
                this.logError(`Failed to migrate key: ${key}`, error);
            }
        });
    }

    /**
     * Create automatic backup
     */
    createAutomaticBackup() {
        try {
            const backupData = this.exportData();
            if (backupData) {
                // Store backup in localStorage with special key
                const backupKey = `_backup_${Date.now()}`;
                localStorage.setItem(this.getKey(backupKey), JSON.stringify(backupData));
                
                // Update last backup timestamp
                this.setItem('_last_backup_timestamp', Date.now());
                
                // Clean up old backups (keep only last 5)
                this.cleanupOldBackups();
                
                console.log('Automatic backup created successfully');
            }
        } catch (error) {
            this.logError('Automatic backup failed', error);
        }
    }

    /**
     * Clean up old backups
     */
    cleanupOldBackups() {
        try {
            const keys = Object.keys(localStorage);
            const backupKeys = keys
                .filter(key => key.startsWith(this.prefix + '_backup_'))
                .sort()
                .reverse(); // Most recent first
            
            // Remove old backups (keep only 5 most recent)
            if (backupKeys.length > 5) {
                backupKeys.slice(5).forEach(key => {
                    localStorage.removeItem(key);
                });
            }
        } catch (error) {
            this.logError('Backup cleanup failed', error);
        }
    }

    /**
     * Get available backups
     */
    getAvailableBackups() {
        if (!this.isAvailable) {
            return [];
        }

        try {
            const keys = Object.keys(localStorage);
            const backupKeys = keys
                .filter(key => key.startsWith(this.prefix + '_backup_'))
                .map(key => {
                    const timestamp = parseInt(key.replace(this.prefix + '_backup_', ''));
                    return {
                        key,
                        timestamp,
                        date: new Date(timestamp).toLocaleString()
                    };
                })
                .sort((a, b) => b.timestamp - a.timestamp);
            
            return backupKeys;
        } catch (error) {
            this.logError('Failed to get available backups', error);
            return [];
        }
    }

    /**
     * Restore from specific backup
     */
    restoreFromBackup(backupKey) {
        if (!this.isAvailable) {
            return false;
        }

        try {
            const backupData = localStorage.getItem(backupKey);
            if (!backupData) {
                throw new Error('Backup not found');
            }

            const parsed = JSON.parse(backupData);
            return this.importData(parsed);
        } catch (error) {
            this.logError('Backup restoration failed', error);
            return false;
        }
    }

    /**
     * Get error log for debugging
     */
    getErrorLog() {
        return [...this.errorLog]; // Return copy to prevent modification
    }

    /**
     * Clear error log
     */
    clearErrorLog() {
        this.errorLog = [];
    }

    /**
     * Get system health status
     */
    getSystemHealth() {
        const info = this.getStorageInfo();
        const recentErrors = this.errorLog.filter(
            error => Date.now() - error.timestamp < 60000 // Last minute
        );

        return {
            storageAvailable: this.isAvailable,
            storageInfo: info,
            recentErrorCount: recentErrors.length,
            totalErrorCount: this.errorLog.length,
            lastBackup: this.getItem('_last_backup_timestamp'),
            systemVersion: this.version,
            dataVersion: this.getItem('_system_version') || '1.0'
        };
    }
}

// Create global storage instance
const storage = new StorageManager();

// Enhanced convenience functions with validation
const StorageUtils = {
    // User management with validation
    saveUser: (userData) => storage.setItem('currentUser', userData, 'user'),
    getCurrentUser: () => storage.getItem('currentUser'),
    removeUser: () => storage.removeItem('currentUser'),

    // Users database with validation
    saveUsers: (users) => {
        // Validate each user in the array
        if (Array.isArray(users)) {
            for (const user of users) {
                const validation = storage.validateData(user, 'user');
                if (!validation.valid) {
                    console.warn('Invalid user data:', validation.errors);
                    return false;
                }
            }
        }
        return storage.setItem('users', users);
    },
    getUsers: () => storage.getItem('users') || [],

    // Appointments with validation
    saveAppointments: (appointments) => {
        if (Array.isArray(appointments)) {
            for (const appointment of appointments) {
                const validation = storage.validateData(appointment, 'appointment');
                if (!validation.valid) {
                    console.warn('Invalid appointment data:', validation.errors);
                    return false;
                }
            }
        }
        return storage.setItem('appointments', appointments);
    },
    getAppointments: () => storage.getItem('appointments') || [],

    // Single appointment operations
    saveAppointment: (appointment) => {
        const appointments = StorageUtils.getAppointments();
        const existingIndex = appointments.findIndex(a => a.id === appointment.id);
        
        if (existingIndex >= 0) {
            appointments[existingIndex] = appointment;
        } else {
            appointments.push(appointment);
        }
        
        return StorageUtils.saveAppointments(appointments);
    },

    // Doctors
    saveDoctors: (doctors) => storage.setItem('doctors', doctors),
    getDoctors: () => storage.getItem('doctors') || [],

    // Health records with validation
    saveHealthRecords: (records) => {
        if (Array.isArray(records)) {
            for (const record of records) {
                const validation = storage.validateData(record, 'healthRecord');
                if (!validation.valid) {
                    console.warn('Invalid health record data:', validation.errors);
                    return false;
                }
            }
        }
        return storage.setItem('healthRecords', records);
    },
    getHealthRecords: () => storage.getItem('healthRecords') || [],

    // Single health record operations
    saveHealthRecord: (record) => {
        const records = StorageUtils.getHealthRecords();
        const existingIndex = records.findIndex(r => r.id === record.id);
        
        if (existingIndex >= 0) {
            records[existingIndex] = record;
        } else {
            records.push(record);
        }
        
        return StorageUtils.saveHealthRecords(records);
    },

    // Notifications with validation
    saveNotifications: (notifications) => {
        if (Array.isArray(notifications)) {
            for (const notification of notifications) {
                const validation = storage.validateData(notification, 'notification');
                if (!validation.valid) {
                    console.warn('Invalid notification data:', validation.errors);
                    return false;
                }
            }
        }
        return storage.setItem('notifications', notifications);
    },
    getNotifications: () => storage.getItem('notifications') || [],

    // Single notification operations
    saveNotification: (notification) => {
        const notifications = StorageUtils.getNotifications();
        const existingIndex = notifications.findIndex(n => n.id === notification.id);
        
        if (existingIndex >= 0) {
            notifications[existingIndex] = notification;
        } else {
            notifications.push(notification);
        }
        
        return StorageUtils.saveNotifications(notifications);
    },

    // Settings
    saveSettings: (settings) => storage.setItem('settings', settings),
    getSettings: () => storage.getItem('settings') || {},

    // Session management
    setSession: (sessionData) => storage.setItem('session', sessionData),
    getSession: () => storage.getItem('session'),
    clearSession: () => storage.removeItem('session'),

    // Data management utilities
    validateData: (data, schemaName) => storage.validateData(data, schemaName),
    getSystemHealth: () => storage.getSystemHealth(),
    getErrorLog: () => storage.getErrorLog(),
    clearErrorLog: () => storage.clearErrorLog(),
    
    // Backup and recovery
    exportData: () => storage.exportData(),
    importData: (backupData) => storage.importData(backupData),
    getAvailableBackups: () => storage.getAvailableBackups(),
    restoreFromBackup: (backupKey) => storage.restoreFromBackup(backupKey),
    createBackup: () => storage.createAutomaticBackup(),

    // Clear all data
    clearAllData: () => storage.clear()
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { StorageManager, StorageUtils };
}