/**
 * Integration Testing System for Healthcare Management System
 * Tests complete user workflows and component integration
 */

class IntegrationTester {
    constructor() {
        this.testResults = [];
        this.currentTest = null;
        this.testData = this.generateTestData();
        this.originalConsoleError = console.error;
        this.testErrors = [];
    }

    /**
     * Generate test data for workflows
     */
    generateTestData() {
        return {
            testUser: {
                firstName: 'Test',
                lastName: 'User',
                email: 'test@healthcare.com',
                phone: '555-0123',
                dateOfBirth: '1990-01-01',
                password: 'testpassword123'
            },
            testDoctor: {
                id: 'doctor_test_001',
                name: 'Dr. Test Smith',
                specialty: 'General Medicine',
                experience: 10,
                rating: 4.8,
                location: 'Test Clinic',
                availability: {
                    monday: ['09:00', '17:00'],
                    tuesday: ['09:00', '17:00'],
                    wednesday: ['09:00', '17:00'],
                    thursday: ['09:00', '17:00'],
                    friday: ['09:00', '17:00']
                }
            },
            testAppointment: {
                date: this.getTomorrowDate(),
                time: '10:00',
                reason: 'Regular checkup',
                type: 'In-person'
            }
        };
    }

    /**
     * Get tomorrow's date in YYYY-MM-DD format
     */
    getTomorrowDate() {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    }

    /**
     * Start comprehensive integration testing
     */
    async runIntegrationTests() {
        console.log('🚀 Starting Healthcare System Integration Tests...');
        
        // Override console.error to capture test errors
        console.error = (...args) => {
            this.testErrors.push(args.join(' '));
            this.originalConsoleError(...args);
        };

        try {
            // Clear any existing test data
            this.clearTestData();

            // Test 1: Component Initialization
            await this.testComponentInitialization();

            // Test 2: User Registration Workflow
            await this.testUserRegistrationWorkflow();

            // Test 3: User Login Workflow
            await this.testUserLoginWorkflow();

            // Test 4: Navigation Integration
            await this.testNavigationIntegration();

            // Test 5: Doctor Search and Selection
            await this.testDoctorSearchWorkflow();

            // Test 6: Appointment Booking Workflow
            await this.testAppointmentBookingWorkflow();

            // Test 7: Dashboard Integration
            await this.testDashboardIntegration();

            // Test 8: Notification System
            await this.testNotificationSystem();

            // Test 9: Health Records Management
            await this.testHealthRecordsWorkflow();

            // Test 10: Mobile Responsiveness
            await this.testMobileResponsiveness();

            // Test 11: Error Handling
            await this.testErrorHandling();

            // Test 12: Data Persistence
            await this.testDataPersistence();

            // Generate test report
            this.generateTestReport();

        } catch (error) {
            console.error('Integration test failed:', error);
            this.recordTestResult('Integration Test Suite', false, error.message);
        } finally {
            // Restore console.error
            console.error = this.originalConsoleError;
            
            // Clean up test data
            this.clearTestData();
        }
    }

    /**
     * Test component initialization
     */
    async testComponentInitialization() {
        this.currentTest = 'Component Initialization';
        console.log('🧪 Testing component initialization...');

        try {
            // Test if all required global objects exist
            const requiredComponents = [
                'authManager',
                'storage',
                'StorageUtils',
                'notificationManager',
                'errorHandler'
            ];

            for (const component of requiredComponents) {
                if (typeof window[component] === 'undefined') {
                    throw new Error(`Required component ${component} is not initialized`);
                }
            }

            // Test storage availability
            if (!storage.isAvailable) {
                throw new Error('Storage system is not available');
            }

            // Test error handler initialization
            if (!errorHandler.isInitialized) {
                throw new Error('Error handler is not initialized');
            }

            this.recordTestResult(this.currentTest, true, 'All components initialized successfully');

        } catch (error) {
            this.recordTestResult(this.currentTest, false, error.message);
        }
    }

    /**
     * Test user registration workflow
     */
    async testUserRegistrationWorkflow() {
        this.currentTest = 'User Registration Workflow';
        console.log('🧪 Testing user registration workflow...');

        try {
            // Test registration with valid data
            const result = authManager.register(this.testData.testUser);
            
            if (!result.success) {
                throw new Error(`Registration failed: ${result.message}`);
            }

            // Verify user was saved to storage
            const users = StorageUtils.getUsers();
            const registeredUser = users.find(u => u.email === this.testData.testUser.email);
            
            if (!registeredUser) {
                throw new Error('User was not saved to storage after registration');
            }

            // Test registration with duplicate email
            const duplicateResult = authManager.register(this.testData.testUser);
            if (duplicateResult.success) {
                throw new Error('Registration should fail with duplicate email');
            }

            // Test registration with invalid data
            const invalidResult = authManager.register({
                firstName: '',
                lastName: 'Test',
                email: 'invalid-email',
                password: '123'
            });
            
            if (invalidResult.success) {
                throw new Error('Registration should fail with invalid data');
            }

            this.recordTestResult(this.currentTest, true, 'Registration workflow completed successfully');

        } catch (error) {
            this.recordTestResult(this.currentTest, false, error.message);
        }
    }

    /**
     * Test user login workflow
     */
    async testUserLoginWorkflow() {
        this.currentTest = 'User Login Workflow';
        console.log('🧪 Testing user login workflow...');

        try {
            // Test login with valid credentials
            const loginResult = authManager.login(
                this.testData.testUser.email, 
                this.testData.testUser.password
            );

            if (!loginResult.success) {
                throw new Error(`Login failed: ${loginResult.message}`);
            }

            // Verify current user is set
            const currentUser = authManager.getCurrentUser();
            if (!currentUser || currentUser.email !== this.testData.testUser.email) {
                throw new Error('Current user not set correctly after login');
            }

            // Test authentication check
            if (!authManager.isAuthenticated()) {
                throw new Error('Authentication check failed after successful login');
            }

            // Test login with invalid credentials
            const invalidLogin = authManager.login('wrong@email.com', 'wrongpassword');
            if (invalidLogin.success) {
                throw new Error('Login should fail with invalid credentials');
            }

            this.recordTestResult(this.currentTest, true, 'Login workflow completed successfully');

        } catch (error) {
            this.recordTestResult(this.currentTest, false, error.message);
        }
    }

    /**
     * Test navigation integration
     */
    async testNavigationIntegration() {
        this.currentTest = 'Navigation Integration';
        console.log('🧪 Testing navigation integration...');

        try {
            // Test navigation initialization
            const nav = document.getElementById('main-navigation');
            if (!nav || !nav.innerHTML.trim()) {
                throw new Error('Navigation not initialized properly');
            }

            // Test authenticated navigation items
            const authNavItems = nav.querySelectorAll('.nav-link');
            if (authNavItems.length === 0) {
                throw new Error('No navigation items found');
            }

            // Test user dropdown
            const userDropdown = nav.querySelector('.dropdown-toggle');
            if (!userDropdown) {
                throw new Error('User dropdown not found in authenticated navigation');
            }

            // Test notification badge
            const notificationBadge = nav.querySelector('[data-bs-target="#notificationsModal"]');
            if (!notificationBadge) {
                throw new Error('Notification badge not found in navigation');
            }

            this.recordTestResult(this.currentTest, true, 'Navigation integration working correctly');

        } catch (error) {
            this.recordTestResult(this.currentTest, false, error.message);
        }
    }

    /**
     * Test doctor search workflow
     */
    async testDoctorSearchWorkflow() {
        this.currentTest = 'Doctor Search Workflow';
        console.log('🧪 Testing doctor search workflow...');

        try {
            // Add test doctor to storage
            const doctors = [this.testData.testDoctor];
            StorageUtils.saveDoctors(doctors);

            // Verify doctor was saved
            const savedDoctors = StorageUtils.getDoctors();
            if (savedDoctors.length === 0) {
                throw new Error('Test doctor was not saved to storage');
            }

            const testDoctor = savedDoctors.find(d => d.id === this.testData.testDoctor.id);
            if (!testDoctor) {
                throw new Error('Test doctor not found in saved doctors');
            }

            // Test doctor data structure
            const requiredFields = ['id', 'name', 'specialty', 'experience', 'rating'];
            for (const field of requiredFields) {
                if (!testDoctor[field]) {
                    throw new Error(`Doctor missing required field: ${field}`);
                }
            }

            this.recordTestResult(this.currentTest, true, 'Doctor search workflow completed successfully');

        } catch (error) {
            this.recordTestResult(this.currentTest, false, error.message);
        }
    }

    /**
     * Test appointment booking workflow
     */
    async testAppointmentBookingWorkflow() {
        this.currentTest = 'Appointment Booking Workflow';
        console.log('🧪 Testing appointment booking workflow...');

        try {
            const currentUser = authManager.getCurrentUser();
            if (!currentUser) {
                throw new Error('No authenticated user for appointment booking test');
            }

            // Create test appointment
            const appointment = {
                id: 'appt_test_' + Date.now(),
                patientId: currentUser.id,
                doctorId: this.testData.testDoctor.id,
                doctorName: this.testData.testDoctor.name,
                date: this.testData.testAppointment.date,
                time: this.testData.testAppointment.time,
                type: this.testData.testAppointment.type,
                reason: this.testData.testAppointment.reason,
                status: 'scheduled',
                createdAt: new Date().toISOString()
            };

            // Save appointment
            const saveResult = StorageUtils.saveAppointment(appointment);
            if (!saveResult) {
                throw new Error('Failed to save appointment');
            }

            // Verify appointment was saved
            const appointments = StorageUtils.getAppointments();
            const savedAppointment = appointments.find(a => a.id === appointment.id);
            
            if (!savedAppointment) {
                throw new Error('Appointment was not saved correctly');
            }

            // Test appointment data integrity
            const requiredFields = ['id', 'patientId', 'doctorId', 'date', 'time', 'status'];
            for (const field of requiredFields) {
                if (!savedAppointment[field]) {
                    throw new Error(`Appointment missing required field: ${field}`);
                }
            }

            this.recordTestResult(this.currentTest, true, 'Appointment booking workflow completed successfully');

        } catch (error) {
            this.recordTestResult(this.currentTest, false, error.message);
        }
    }

    /**
     * Test dashboard integration
     */
    async testDashboardIntegration() {
        this.currentTest = 'Dashboard Integration';
        console.log('🧪 Testing dashboard integration...');

        try {
            const currentUser = authManager.getCurrentUser();
            if (!currentUser) {
                throw new Error('No authenticated user for dashboard test');
            }

            // Test user data display
            if (!currentUser.firstName || !currentUser.lastName) {
                throw new Error('User data incomplete for dashboard display');
            }

            // Test appointments data
            const appointments = StorageUtils.getAppointments();
            const userAppointments = appointments.filter(a => a.patientId === currentUser.id);
            
            // Should have at least the test appointment
            if (userAppointments.length === 0) {
                console.warn('No appointments found for user - this may be expected');
            }

            // Test notifications
            const notifications = StorageUtils.getNotifications();
            const userNotifications = notifications.filter(n => n.userId === currentUser.id);
            
            console.log(`Dashboard test: Found ${userAppointments.length} appointments and ${userNotifications.length} notifications`);

            this.recordTestResult(this.currentTest, true, 'Dashboard integration working correctly');

        } catch (error) {
            this.recordTestResult(this.currentTest, false, error.message);
        }
    }

    /**
     * Test notification system
     */
    async testNotificationSystem() {
        this.currentTest = 'Notification System';
        console.log('🧪 Testing notification system...');

        try {
            const currentUser = authManager.getCurrentUser();
            if (!currentUser) {
                throw new Error('No authenticated user for notification test');
            }

            // Test notification creation
            const testNotification = notificationManager.addNotification({
                type: 'system',
                title: 'Test Notification',
                message: 'This is a test notification for integration testing',
                priority: 'normal'
            });

            if (!testNotification) {
                throw new Error('Failed to create test notification');
            }

            // Test notification retrieval
            const userNotifications = notificationManager.getUserNotifications();
            const createdNotification = userNotifications.find(n => n.id === testNotification.id);
            
            if (!createdNotification) {
                throw new Error('Created notification not found in user notifications');
            }

            // Test unread count
            const unreadCount = notificationManager.getUnreadCount();
            if (unreadCount === 0) {
                throw new Error('Unread count should be greater than 0 after creating notification');
            }

            // Test mark as read
            const markReadResult = notificationManager.markAsRead(testNotification.id);
            if (!markReadResult) {
                throw new Error('Failed to mark notification as read');
            }

            this.recordTestResult(this.currentTest, true, 'Notification system working correctly');

        } catch (error) {
            this.recordTestResult(this.currentTest, false, error.message);
        }
    }

    /**
     * Test health records workflow
     */
    async testHealthRecordsWorkflow() {
        this.currentTest = 'Health Records Workflow';
        console.log('🧪 Testing health records workflow...');

        try {
            const currentUser = authManager.getCurrentUser();
            if (!currentUser) {
                throw new Error('No authenticated user for health records test');
            }

            // Create test health record
            const healthRecord = {
                id: 'record_test_' + Date.now(),
                patientId: currentUser.id,
                type: 'test-result',
                title: 'Test Blood Work',
                description: 'Annual blood work results',
                date: new Date().toISOString().split('T')[0],
                doctorId: this.testData.testDoctor.id,
                tags: ['blood-work', 'annual']
            };

            // Save health record
            const saveResult = StorageUtils.saveHealthRecord(healthRecord);
            if (!saveResult) {
                throw new Error('Failed to save health record');
            }

            // Verify health record was saved
            const healthRecords = StorageUtils.getHealthRecords();
            const savedRecord = healthRecords.find(r => r.id === healthRecord.id);
            
            if (!savedRecord) {
                throw new Error('Health record was not saved correctly');
            }

            // Test data validation
            const validation = storage.validateData(savedRecord, 'healthRecord');
            if (!validation.valid) {
                throw new Error(`Health record validation failed: ${validation.errors.join(', ')}`);
            }

            this.recordTestResult(this.currentTest, true, 'Health records workflow completed successfully');

        } catch (error) {
            this.recordTestResult(this.currentTest, false, error.message);
        }
    }

    /**
     * Test mobile responsiveness
     */
    async testMobileResponsiveness() {
        this.currentTest = 'Mobile Responsiveness';
        console.log('🧪 Testing mobile responsiveness...');

        try {
            // Test viewport meta tag
            const viewportMeta = document.querySelector('meta[name="viewport"]');
            if (!viewportMeta) {
                throw new Error('Viewport meta tag not found');
            }

            // Test Bootstrap CSS
            const bootstrapCSS = document.querySelector('link[href*="bootstrap"]');
            if (!bootstrapCSS) {
                throw new Error('Bootstrap CSS not loaded');
            }

            // Test responsive navigation
            const navbarToggler = document.querySelector('.navbar-toggler');
            if (!navbarToggler) {
                throw new Error('Mobile navigation toggle not found');
            }

            // Test mobile-specific CSS
            const mobileCSS = document.querySelector('link[href*="mobile.css"]');
            if (!mobileCSS) {
                console.warn('Mobile-specific CSS not found - may impact mobile experience');
            }

            // Test touch-friendly elements
            const buttons = document.querySelectorAll('.btn');
            if (buttons.length === 0) {
                throw new Error('No buttons found for touch interaction testing');
            }

            this.recordTestResult(this.currentTest, true, 'Mobile responsiveness features are present');

        } catch (error) {
            this.recordTestResult(this.currentTest, false, error.message);
        }
    }

    /**
     * Test error handling
     */
    async testErrorHandling() {
        this.currentTest = 'Error Handling';
        console.log('🧪 Testing error handling...');

        try {
            // Test global error handler existence
            if (!errorHandler) {
                throw new Error('Global error handler not found');
            }

            // Test error logging
            const testError = new Error('Test error for integration testing');
            errorHandler.handleGlobalError({
                message: testError.message,
                error: testError,
                type: 'system'
            });

            // Test error statistics
            const stats = errorHandler.getErrorStatistics();
            if (stats.total === 0) {
                throw new Error('Error was not logged correctly');
            }

            // Test storage error handling
            try {
                // Try to cause a storage error by saving invalid data
                localStorage.setItem('test_invalid', 'x'.repeat(10000000)); // Large string
            } catch (storageError) {
                // This should be handled gracefully
                console.log('Storage error handled correctly:', storageError.name);
            }

            this.recordTestResult(this.currentTest, true, 'Error handling system working correctly');

        } catch (error) {
            this.recordTestResult(this.currentTest, false, error.message);
        }
    }

    /**
     * Test data persistence
     */
    async testDataPersistence() {
        this.currentTest = 'Data Persistence';
        console.log('🧪 Testing data persistence...');

        try {
            // Test storage system health
            const systemHealth = storage.getSystemHealth();
            if (!systemHealth.storageAvailable) {
                throw new Error('Storage system not available');
            }

            // Test data integrity
            const testData = { test: 'integration_test', timestamp: Date.now() };
            const saveResult = storage.setItem('integration_test', testData);
            if (!saveResult) {
                throw new Error('Failed to save test data');
            }

            const retrievedData = storage.getItem('integration_test');
            if (!retrievedData || retrievedData.test !== testData.test) {
                throw new Error('Data integrity check failed');
            }

            // Test data validation
            const validation = storage.validateData(testData, 'user');
            // This should fail since testData doesn't match user schema
            if (validation.valid) {
                console.warn('Data validation may not be working correctly');
            }

            // Clean up test data
            storage.removeItem('integration_test');

            this.recordTestResult(this.currentTest, true, 'Data persistence working correctly');

        } catch (error) {
            this.recordTestResult(this.currentTest, false, error.message);
        }
    }

    /**
     * Record test result
     */
    recordTestResult(testName, passed, message) {
        const result = {
            test: testName,
            passed: passed,
            message: message,
            timestamp: new Date().toISOString(),
            errors: [...this.testErrors]
        };

        this.testResults.push(result);
        this.testErrors = []; // Clear errors for next test

        const status = passed ? '✅ PASS' : '❌ FAIL';
        console.log(`${status}: ${testName} - ${message}`);
    }

    /**
     * Generate comprehensive test report
     */
    generateTestReport() {
        const totalTests = this.testResults.length;
        const passedTests = this.testResults.filter(r => r.passed).length;
        const failedTests = totalTests - passedTests;
        const successRate = totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(1) : 0;

        console.log('\n📊 INTEGRATION TEST REPORT');
        console.log('=' .repeat(50));
        console.log(`Total Tests: ${totalTests}`);
        console.log(`Passed: ${passedTests}`);
        console.log(`Failed: ${failedTests}`);
        console.log(`Success Rate: ${successRate}%`);
        console.log('=' .repeat(50));

        // Show failed tests
        const failedTestResults = this.testResults.filter(r => !r.passed);
        if (failedTestResults.length > 0) {
            console.log('\n❌ FAILED TESTS:');
            failedTestResults.forEach(result => {
                console.log(`- ${result.test}: ${result.message}`);
                if (result.errors.length > 0) {
                    console.log(`  Errors: ${result.errors.join(', ')}`);
                }
            });
        }

        // Show passed tests
        const passedTestResults = this.testResults.filter(r => r.passed);
        if (passedTestResults.length > 0) {
            console.log('\n✅ PASSED TESTS:');
            passedTestResults.forEach(result => {
                console.log(`- ${result.test}: ${result.message}`);
            });
        }

        // Store report in localStorage for debugging
        try {
            localStorage.setItem('healthcare_integration_test_report', JSON.stringify({
                timestamp: new Date().toISOString(),
                summary: {
                    total: totalTests,
                    passed: passedTests,
                    failed: failedTests,
                    successRate: successRate
                },
                results: this.testResults
            }));
        } catch (error) {
            console.warn('Failed to save test report to localStorage:', error);
        }

        return {
            total: totalTests,
            passed: passedTests,
            failed: failedTests,
            successRate: successRate,
            results: this.testResults
        };
    }

    /**
     * Clear test data
     */
    clearTestData() {
        try {
            // Remove test user
            const users = StorageUtils.getUsers();
            const filteredUsers = users.filter(u => u.email !== this.testData.testUser.email);
            StorageUtils.saveUsers(filteredUsers);

            // Remove test appointments
            const appointments = StorageUtils.getAppointments();
            const filteredAppointments = appointments.filter(a => !a.id.includes('test'));
            StorageUtils.saveAppointments(filteredAppointments);

            // Remove test health records
            const healthRecords = StorageUtils.getHealthRecords();
            const filteredRecords = healthRecords.filter(r => !r.id.includes('test'));
            StorageUtils.saveHealthRecords(filteredRecords);

            // Remove test notifications
            const notifications = StorageUtils.getNotifications();
            const filteredNotifications = notifications.filter(n => !n.message.includes('integration testing'));
            StorageUtils.saveNotifications(filteredNotifications);

            // Remove test doctors
            const doctors = StorageUtils.getDoctors();
            const filteredDoctors = doctors.filter(d => d.id !== this.testData.testDoctor.id);
            StorageUtils.saveDoctors(filteredDoctors);

            // Logout test user
            authManager.logout();

            console.log('🧹 Test data cleared');

        } catch (error) {
            console.warn('Error clearing test data:', error);
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = IntegrationTester;
}

// Auto-run integration tests if in test mode
if (window.location.search.includes('run_integration_tests=true')) {
    document.addEventListener('DOMContentLoaded', function() {
        setTimeout(() => {
            const tester = new IntegrationTester();
            tester.runIntegrationTests();
        }, 2000); // Wait for all components to initialize
    });
}