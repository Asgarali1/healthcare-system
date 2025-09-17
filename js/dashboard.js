// Dashboard functionality
class Dashboard {
    constructor() {
        this.currentUser = null;
        this.appointments = [];
        this.notifications = [];
        this.healthRecords = [];
        this.refreshInterval = null;
        this.customization = {
            showUpcomingAppointments: true,
            showNotifications: true,
            showHealthSummary: true,
            showQuickActions: true,
            refreshRate: 30000 // 30 seconds
        };
        this.init();
    }

    init() {
        // Check authentication
        if (!authManager.isAuthenticated()) {
            window.location.href = '../pages/login.html';
            return;
        }

        this.currentUser = authManager.getCurrentUser();
        this.loadCustomization();
        this.loadDashboardData();
        
        // Initialize sample data if user has no data
        this.initializeSampleData();
        
        // Reload data after sample data creation
        this.loadDashboardData();
        
        this.setupEventListeners();
        this.updateWelcomeMessage();
        this.updateCurrentDate();
        this.updateLastLogin();
        this.startRealTimeUpdates();
        this.applyCustomization();
    }

    loadDashboardData() {
        // Load appointments for current user
        this.appointments = this.getUserAppointments();
        
        // Load notifications for current user
        this.notifications = this.getUserNotifications();
        
        // Load health records for current user
        this.healthRecords = this.getUserHealthRecords();

        // Update dashboard widgets
        this.updateStatistics();
        this.updateUpcomingAppointments();
        this.updateRecentNotifications();
        this.updateHealthSummary();
    }

    getUserAppointments() {
        const allAppointments = storage.getItem('appointments') || [];
        return allAppointments.filter(appointment => 
            appointment.userId === this.currentUser.id
        );
    }

    getUserNotifications() {
        const allNotifications = storage.getItem('notifications') || [];
        return allNotifications.filter(notification => 
            notification.userId === this.currentUser.id
        );
    }

    getUserHealthRecords() {
        const allHealthRecords = storage.getItem('healthRecords') || [];
        return allHealthRecords.filter(record => 
            record.userId === this.currentUser.id
        );
    }

    loadCustomization() {
        const savedCustomization = storage.getItem('dashboardCustomization');
        if (savedCustomization && savedCustomization[this.currentUser.id]) {
            this.customization = {
                ...this.customization,
                ...savedCustomization[this.currentUser.id]
            };
        }
    }

    saveCustomization() {
        const allCustomizations = storage.getItem('dashboardCustomization') || {};
        allCustomizations[this.currentUser.id] = this.customization;
        storage.setItem('dashboardCustomization', allCustomizations);
    }

    applyCustomization() {
        // Apply widget visibility based on customization
        const widgets = {
            'upcoming-appointments': this.customization.showUpcomingAppointments,
            'notifications': this.customization.showNotifications,
            'health-summary': this.customization.showHealthSummary,
            'quick-actions': this.customization.showQuickActions
        };

        Object.keys(widgets).forEach(widgetId => {
            const widget = document.querySelector(`[data-widget="${widgetId}"]`);
            if (widget) {
                widget.style.display = widgets[widgetId] ? 'block' : 'none';
            }
        });
    }

    startRealTimeUpdates() {
        // Clear existing interval
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }

        // Set up periodic refresh
        this.refreshInterval = setInterval(() => {
            this.loadDashboardData();
        }, this.customization.refreshRate);

        // Listen for storage changes from other tabs
        window.addEventListener('storage', (e) => {
            if (e.key && e.key.startsWith('healthcare_')) {
                this.loadDashboardData();
            }
        });
    }

    setupEventListeners() {
        // Sidebar navigation
        document.querySelectorAll('.dashboard-sidebar .nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleSidebarNavigation(e.target.closest('.nav-link'));
            });
        });

        // Quick action buttons
        document.getElementById('book-appointment-btn')?.addEventListener('click', () => {
            window.location.href = '../pages/appointments.html';
        });

        document.getElementById('video-consultation-btn')?.addEventListener('click', () => {
            window.location.href = '../pages/telemedicine.html';
        });

        document.getElementById('find-doctors-btn')?.addEventListener('click', () => {
            window.location.href = '../pages/doctors.html';
        });

        document.getElementById('health-records-btn')?.addEventListener('click', () => {
            window.location.href = '../pages/health-records.html';
        });

        document.getElementById('view-all-notifications')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showAllNotifications();
        });
    }

    handleSidebarNavigation(link) {
        // Remove active class from all links
        document.querySelectorAll('.dashboard-sidebar .nav-link').forEach(l => {
            l.classList.remove('active');
        });

        // Add active class to clicked link
        link.classList.add('active');

        const section = link.dataset.section;
        
        // Navigate to appropriate page based on section
        switch(section) {
            case 'overview':
                // Already on dashboard, just refresh
                this.loadDashboardData();
                break;
            case 'appointments':
                window.location.href = '../pages/appointments.html';
                break;
            case 'health-records':
                window.location.href = '../pages/health-records.html';
                break;
            case 'telemedicine':
                window.location.href = '../pages/telemedicine.html';
                break;
            case 'doctors':
                window.location.href = '../pages/doctors.html';
                break;
            case 'health-library':
                window.location.href = '../pages/health-library.html';
                break;
            case 'notifications':
                this.showAllNotifications();
                break;
        }
    }

    updateWelcomeMessage() {
        const welcomeElement = document.getElementById('welcome-message');
        if (welcomeElement && this.currentUser) {
            const firstName = this.currentUser.firstName || 'User';
            welcomeElement.textContent = `Welcome back, ${firstName}!`;
        }
    }

    updateCurrentDate() {
        const dateElement = document.getElementById('current-date');
        if (dateElement) {
            const now = new Date();
            const options = { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            };
            dateElement.textContent = now.toLocaleDateString('en-US', options);
        }
    }

    updateLastLogin() {
        const lastLoginElement = document.getElementById('last-login');
        if (lastLoginElement && this.currentUser && this.currentUser.lastLogin) {
            const lastLogin = new Date(this.currentUser.lastLogin);
            const options = { 
                month: 'short', 
                day: 'numeric', 
                hour: '2-digit', 
                minute: '2-digit' 
            };
            lastLoginElement.textContent = lastLogin.toLocaleDateString('en-US', options);
        }

        // Update profile image
        const profileImageElement = document.getElementById('profile-image');
        if (profileImageElement) {
            if (this.currentUser && this.currentUser.profileImage) {
                profileImageElement.src = this.currentUser.profileImage;
                profileImageElement.style.display = 'block';
            } else {
                // Use a placeholder icon instead of broken image
                profileImageElement.style.display = 'none';
                const imageContainer = profileImageElement.parentElement;
                if (imageContainer && !imageContainer.querySelector('.profile-icon')) {
                    const iconElement = document.createElement('i');
                    iconElement.className = 'bi bi-person-circle profile-icon';
                    iconElement.style.fontSize = '2.5rem';
                    iconElement.style.color = '#6c757d';
                    imageContainer.appendChild(iconElement);
                }
            }
        }
    }

    updateStatistics() {
        // Update upcoming appointments count
        const upcomingAppointments = this.getUpcomingAppointments();
        document.getElementById('upcoming-appointments-count').textContent = upcomingAppointments.length;

        // Update total appointments count
        document.getElementById('total-appointments-count').textContent = this.appointments.length;

        // Update health records count
        document.getElementById('health-records-count').textContent = this.healthRecords.length;

        // Update unread notifications count
        const unreadNotifications = this.notifications.filter(n => !n.isRead);
        document.getElementById('unread-notifications-count').textContent = unreadNotifications.length;

        // Update notification badge in sidebar
        const notificationBadge = document.getElementById('notification-count');
        if (unreadNotifications.length > 0) {
            notificationBadge.textContent = unreadNotifications.length;
            notificationBadge.style.display = 'inline-block';
        } else {
            notificationBadge.style.display = 'none';
        }
    }

    getUpcomingAppointments() {
        const now = new Date();
        return this.appointments.filter(appointment => {
            const appointmentDate = new Date(`${appointment.date} ${appointment.time}`);
            return appointmentDate > now && appointment.status === 'scheduled';
        }).sort((a, b) => {
            const dateA = new Date(`${a.date} ${a.time}`);
            const dateB = new Date(`${b.date} ${b.time}`);
            return dateA - dateB;
        });
    }

    updateUpcomingAppointments() {
        const upcomingAppointments = this.getUpcomingAppointments();
        const appointmentsList = document.getElementById('upcoming-appointments-list');
        const noAppointmentsMessage = document.getElementById('no-appointments-message');

        if (upcomingAppointments.length === 0) {
            noAppointmentsMessage.style.display = 'block';
            return;
        }

        noAppointmentsMessage.style.display = 'none';
        
        // Show only the next 3 appointments
        const appointmentsToShow = upcomingAppointments.slice(0, 3);
        
        appointmentsList.innerHTML = appointmentsToShow.map(appointment => {
            const appointmentDate = new Date(`${appointment.date} ${appointment.time}`);
            const formattedDate = appointmentDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
            });
            const formattedTime = appointmentDate.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
            });

            return `
                <div class="appointment-card card mb-3">
                    <div class="card-body">
                        <div class="row align-items-center">
                            <div class="col-auto">
                                <div class="bg-primary bg-opacity-10 rounded-circle p-2">
                                    <i class="bi bi-person-badge text-primary"></i>
                                </div>
                            </div>
                            <div class="col">
                                <h6 class="mb-1">${appointment.doctorName || 'Dr. Smith'}</h6>
                                <p class="text-muted mb-1">${appointment.reason || 'General Consultation'}</p>
                                <small class="appointment-time">
                                    <i class="bi bi-calendar me-1"></i>${formattedDate}
                                    <i class="bi bi-clock ms-2 me-1"></i>${formattedTime}
                                </small>
                            </div>
                            <div class="col-auto">
                                <span class="badge bg-success">${appointment.type || 'In-person'}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    updateRecentNotifications() {
        const recentNotifications = this.notifications
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);

        const notificationsList = document.getElementById('recent-notifications-list');
        const noNotificationsMessage = document.getElementById('no-notifications-message');

        if (recentNotifications.length === 0) {
            noNotificationsMessage.style.display = 'block';
            return;
        }

        noNotificationsMessage.style.display = 'none';

        notificationsList.innerHTML = recentNotifications.map(notification => {
            const createdAt = new Date(notification.createdAt);
            const timeAgo = this.getTimeAgo(createdAt);
            const iconClass = this.getNotificationIcon(notification.type);

            return `
                <div class="d-flex align-items-start mb-3 ${!notification.isRead ? 'bg-light rounded p-2' : ''}">
                    <div class="flex-shrink-0 me-3">
                        <i class="${iconClass} text-primary"></i>
                    </div>
                    <div class="flex-grow-1">
                        <h6 class="mb-1 fs-6">${notification.title}</h6>
                        <p class="mb-1 small text-muted">${notification.message}</p>
                        <small class="text-muted">${timeAgo}</small>
                    </div>
                    ${!notification.isRead ? '<div class="flex-shrink-0"><span class="badge bg-primary rounded-pill">New</span></div>' : ''}
                </div>
            `;
        }).join('');
    }

    updateHealthSummary() {
        // Update last checkup
        const lastCheckupElement = document.getElementById('last-checkup');
        const completedAppointments = this.appointments.filter(a => a.status === 'completed');
        if (completedAppointments.length > 0) {
            const lastAppointment = completedAppointments.sort((a, b) => 
                new Date(b.date) - new Date(a.date)
            )[0];
            const lastDate = new Date(lastAppointment.date);
            lastCheckupElement.textContent = lastDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
        }

        // Update active prescriptions
        const prescriptions = this.healthRecords.filter(record => 
            record.type === 'prescription' && record.isActive
        );
        document.getElementById('active-prescriptions').textContent = 
            `${prescriptions.length} prescription${prescriptions.length !== 1 ? 's' : ''}`;

        // Update health score (placeholder)
        document.getElementById('health-score').textContent = 'Good';
    }

    getNotificationIcon(type) {
        switch(type) {
            case 'appointment':
                return 'bi bi-calendar-check';
            case 'medication':
                return 'bi bi-prescription2';
            case 'message':
                return 'bi bi-chat-dots';
            case 'system':
                return 'bi bi-info-circle';
            default:
                return 'bi bi-bell';
        }
    }

    getTimeAgo(date) {
        const now = new Date();
        const diffInMinutes = Math.floor((now - date) / (1000 * 60));
        
        if (diffInMinutes < 1) return 'Just now';
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
        
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours}h ago`;
        
        const diffInDays = Math.floor(diffInHours / 24);
        if (diffInDays < 7) return `${diffInDays}d ago`;
        
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    showAllNotifications() {
        // Create a modal to show all notifications
        this.createNotificationsModal();
    }

    createNotificationsModal() {
        // Remove existing modal if present
        const existingModal = document.getElementById('notificationsModal');
        if (existingModal) {
            existingModal.remove();
        }

        const modalHTML = `
            <div class="modal fade" id="notificationsModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-bell me-2"></i>All Notifications
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div id="all-notifications-list">
                                ${this.renderAllNotifications()}
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-outline-secondary" onclick="dashboard.markAllNotificationsRead()">
                                Mark All as Read
                            </button>
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        const modal = new bootstrap.Modal(document.getElementById('notificationsModal'));
        modal.show();
    }

    renderAllNotifications() {
        if (this.notifications.length === 0) {
            return `
                <div class="text-center py-4 text-muted">
                    <i class="bi bi-bell-slash" style="font-size: 3rem; opacity: 0.3;"></i>
                    <p class="mt-2 mb-0">No notifications</p>
                </div>
            `;
        }

        return this.notifications
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .map(notification => {
                const createdAt = new Date(notification.createdAt);
                const timeAgo = this.getTimeAgo(createdAt);
                const iconClass = this.getNotificationIcon(notification.type);

                return `
                    <div class="d-flex align-items-start p-3 border-bottom ${!notification.isRead ? 'bg-light' : ''}">
                        <div class="flex-shrink-0 me-3">
                            <i class="${iconClass} text-primary fs-5"></i>
                        </div>
                        <div class="flex-grow-1">
                            <h6 class="mb-1">${notification.title}</h6>
                            <p class="mb-2 text-muted">${notification.message}</p>
                            <small class="text-muted">${timeAgo}</small>
                        </div>
                        <div class="flex-shrink-0">
                            ${!notification.isRead ? 
                                `<button class="btn btn-sm btn-outline-primary" onclick="dashboard.markNotificationRead('${notification.id}')">
                                    Mark as Read
                                </button>` : 
                                '<span class="badge bg-success">Read</span>'
                            }
                        </div>
                    </div>
                `;
            }).join('');
    }

    markNotificationRead(notificationId) {
        // Update notification in memory
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.isRead = true;
        }

        // Update in storage
        const allNotifications = storage.getItem('notifications') || [];
        const notificationIndex = allNotifications.findIndex(n => n.id === notificationId);
        if (notificationIndex !== -1) {
            allNotifications[notificationIndex].isRead = true;
            storage.setItem('notifications', allNotifications);
        }

        // Refresh dashboard
        this.loadDashboardData();

        // Update modal if open
        const modalBody = document.getElementById('all-notifications-list');
        if (modalBody) {
            modalBody.innerHTML = this.renderAllNotifications();
        }
    }

    markAllNotificationsRead() {
        // Update notifications in memory
        this.notifications.forEach(notification => {
            notification.isRead = true;
        });

        // Update in storage
        const allNotifications = storage.getItem('notifications') || [];
        allNotifications.forEach(notification => {
            if (notification.userId === this.currentUser.id) {
                notification.isRead = true;
            }
        });
        storage.setItem('notifications', allNotifications);

        // Refresh dashboard
        this.loadDashboardData();

        // Update modal if open
        const modalBody = document.getElementById('all-notifications-list');
        if (modalBody) {
            modalBody.innerHTML = this.renderAllNotifications();
        }
    }

    // Initialize sample data if none exists
    initializeSampleData() {
        // Only create sample data if user has no existing data
        if (this.appointments.length === 0 && this.notifications.length === 0) {
            this.createSampleAppointments();
            this.createSampleNotifications();
            this.createSampleHealthRecords();
            this.createSampleMessages();
        }
    }

    createSampleAppointments() {
        const sampleAppointments = [
            {
                id: 'apt_' + Date.now() + '_1',
                userId: this.currentUser.id,
                doctorId: 'doc_1',
                doctorName: 'Dr. Sarah Johnson',
                specialty: 'General Medicine',
                date: this.getDateString(2), // 2 days from now
                time: '10:00',
                reason: 'Annual Checkup',
                type: 'In-person',
                status: 'scheduled',
                createdAt: new Date().toISOString()
            },
            {
                id: 'apt_' + Date.now() + '_2',
                userId: this.currentUser.id,
                doctorId: 'doc_2',
                doctorName: 'Dr. Michael Chen',
                specialty: 'Cardiology',
                date: this.getDateString(7), // 7 days from now
                time: '14:30',
                reason: 'Heart Health Consultation',
                type: 'Telemedicine',
                status: 'scheduled',
                createdAt: new Date().toISOString()
            }
        ];

        const allAppointments = storage.getItem('appointments') || [];
        allAppointments.push(...sampleAppointments);
        storage.setItem('appointments', allAppointments);
    }

    createSampleNotifications() {
        // Use NotificationManager if available, otherwise fallback to storage
        if (typeof notificationManager !== 'undefined') {
            // Add sample notifications using NotificationManager
            const sampleNotifications = [
                {
                    userId: this.currentUser.id,
                    type: 'appointment',
                    title: 'Upcoming Appointment Reminder',
                    message: 'You have an appointment with Dr. Sarah Johnson in 2 days at 10:00 AM.',
                    priority: 'normal',
                    category: 'appointment',
                    actionUrl: '../pages/my-appointments.html'
                },
                {
                    userId: this.currentUser.id,
                    type: 'system',
                    title: 'Welcome to HealthCare System',
                    message: 'Your account has been successfully created. Explore our features to manage your health better.',
                    priority: 'normal',
                    category: 'welcome'
                },
                {
                    userId: this.currentUser.id,
                    type: 'medication',
                    title: 'Medication Reminder',
                    message: 'Time to refill your prescription. Contact your pharmacy or doctor.',
                    priority: 'high',
                    category: 'medication',
                    actionUrl: '../pages/health-records.html'
                }
            ];

            // Add each notification
            sampleNotifications.forEach(notification => {
                notificationManager.addNotification(notification);
            });

            // Mark the medication reminder as read (simulate older notification)
            setTimeout(() => {
                const notifications = notificationManager.getUserNotifications();
                const medicationNotif = notifications.find(n => n.type === 'medication');
                if (medicationNotif) {
                    notificationManager.markAsRead(medicationNotif.id);
                }
            }, 100);
        } else {
            // Fallback to old storage method
            const sampleNotifications = [
                {
                    id: 'not_' + Date.now() + '_1',
                    userId: this.currentUser.id,
                    type: 'appointment',
                    title: 'Upcoming Appointment Reminder',
                    message: 'You have an appointment with Dr. Sarah Johnson in 2 days at 10:00 AM.',
                    isRead: false,
                    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
                },
                {
                    id: 'not_' + Date.now() + '_2',
                    userId: this.currentUser.id,
                    type: 'system',
                    title: 'Welcome to HealthCare System',
                    message: 'Your account has been successfully created. Explore our features to manage your health better.',
                    isRead: false,
                    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
                },
                {
                    id: 'not_' + Date.now() + '_3',
                    userId: this.currentUser.id,
                    type: 'medication',
                    title: 'Medication Reminder',
                    message: 'Time to refill your prescription. Contact your pharmacy or doctor.',
                    isRead: true,
                    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
                }
            ];

            const allNotifications = storage.getItem('notifications') || [];
            allNotifications.push(...sampleNotifications);
            storage.setItem('notifications', allNotifications);
        }
    }

    createSampleHealthRecords() {
        const sampleHealthRecords = [
            {
                id: 'hr_' + Date.now() + '_1',
                userId: this.currentUser.id,
                type: 'prescription',
                title: 'Blood Pressure Medication',
                description: 'Lisinopril 10mg - Take once daily',
                medicationName: 'Lisinopril 10mg',
                prescribedDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(), // 20 days ago
                daysSupply: 30,
                isActive: true,
                createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 'hr_' + Date.now() + '_2',
                userId: this.currentUser.id,
                type: 'prescription',
                title: 'Diabetes Medication',
                description: 'Metformin 500mg - Take twice daily with meals',
                medicationName: 'Metformin 500mg',
                prescribedDate: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(), // 25 days ago
                daysSupply: 30,
                isActive: true,
                createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 'hr_' + Date.now() + '_3',
                userId: this.currentUser.id,
                type: 'prescription',
                title: 'Pain Relief Medication',
                description: 'Ibuprofen 400mg - Take as needed for pain',
                medicationName: 'Ibuprofen 400mg',
                prescribedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
                daysSupply: 14,
                isActive: true,
                createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 'hr_' + Date.now() + '_4',
                userId: this.currentUser.id,
                type: 'lab_result',
                title: 'Blood Test Results',
                description: 'Complete Blood Count - All values within normal range',
                isActive: false,
                createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString() // 60 days ago
            }
        ];

        // Use the correct storage key for health records
        const allHealthRecords = storage.getItem('healthcare_healthRecords') || [];
        allHealthRecords.push(...sampleHealthRecords);
        storage.setItem('healthcare_healthRecords', allHealthRecords);
    }

    createSampleMessages() {
        const sampleMessages = [
            {
                id: 'msg_' + Date.now() + '_1',
                recipientId: this.currentUser.id,
                senderId: 'doc_1',
                senderName: 'Dr. Sarah Johnson',
                subject: 'Lab Results Available',
                message: 'Your recent blood test results are now available. Please review them in your health records.',
                isRead: false,
                createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
                priority: 'normal'
            },
            {
                id: 'msg_' + Date.now() + '_2',
                recipientId: this.currentUser.id,
                senderId: 'doc_2',
                senderName: 'Dr. Michael Chen',
                subject: 'Appointment Follow-up',
                message: 'Thank you for your visit today. Please continue taking your medication as prescribed and schedule a follow-up in 3 months.',
                isRead: false,
                createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
                priority: 'normal'
            },
            {
                id: 'msg_' + Date.now() + '_3',
                recipientId: this.currentUser.id,
                senderId: 'nurse_1',
                senderName: 'Nurse Jennifer Smith',
                subject: 'Vaccination Reminder',
                message: 'It\'s time for your annual flu vaccination. Please schedule an appointment at your convenience.',
                isRead: false,
                createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(), // 10 minutes ago
                priority: 'low'
            }
        ];

        const allMessages = storage.getItem('healthcare_messages') || [];
        allMessages.push(...sampleMessages);
        storage.setItem('healthcare_messages', allMessages);
    }

    getDateString(daysFromNow) {
        const date = new Date();
        date.setDate(date.getDate() + daysFromNow);
        return date.toISOString().split('T')[0]; // YYYY-MM-DD format
    }

    // Method to refresh dashboard data (can be called from other parts of the app)
    refresh() {
        this.loadDashboardData();
    }

    // Cleanup method
    destroy() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }
        window.removeEventListener('storage', this.loadDashboardData);
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new Dashboard();
});