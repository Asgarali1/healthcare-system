// Healthcare Management System - Notification System

// Notification Manager Class
class NotificationManager {
    constructor() {
        this.storageKey = 'healthcare_notifications';
        this.userStorageKey = 'healthcare_currentUser';
        this.init();
    }

    // Initialize notification system
    init() {
        this.ensureNotificationStorage();
        this.createNotificationModal();
        this.bindEvents();
    }

    // Ensure notification storage exists
    ensureNotificationStorage() {
        try {
            const notifications = localStorage.getItem(this.storageKey);
            if (!notifications) {
                localStorage.setItem(this.storageKey, JSON.stringify([]));
            }
        } catch (error) {
            console.error('Error initializing notification storage:', error);
        }
    }

    // Get current user ID
    getCurrentUserId() {
        try {
            const user = JSON.parse(localStorage.getItem(this.userStorageKey));
            return user ? user.id : null;
        } catch (error) {
            console.error('Error getting current user:', error);
            return null;
        }
    }

    // Create notification object
    createNotification(data) {
        const notification = {
            id: this.generateId(),
            userId: data.userId || this.getCurrentUserId(),
            type: data.type || 'system', // appointment, medication, message, system
            title: data.title || 'Notification',
            message: data.message || '',
            isRead: false,
            createdAt: new Date().toISOString(),
            actionUrl: data.actionUrl || null,
            priority: data.priority || 'normal', // low, normal, high, urgent
            category: data.category || 'general',
            metadata: data.metadata || {}
        };

        return notification;
    }

    // Add new notification
    addNotification(data) {
        try {
            const notification = this.createNotification(data);
            const notifications = this.getAllNotifications();
            
            notifications.unshift(notification); // Add to beginning
            
            // Keep only last 100 notifications per user
            const userNotifications = notifications.filter(n => n.userId === notification.userId);
            if (userNotifications.length > 100) {
                const toRemove = userNotifications.slice(100);
                toRemove.forEach(n => {
                    const index = notifications.findIndex(notif => notif.id === n.id);
                    if (index > -1) notifications.splice(index, 1);
                });
            }
            
            localStorage.setItem(this.storageKey, JSON.stringify(notifications));
            
            // Update UI
            this.updateNotificationBadge();
            this.showToastNotification(notification);
            
            return notification;
        } catch (error) {
            console.error('Error adding notification:', error);
            return null;
        }
    }

    // Get all notifications from storage
    getAllNotifications() {
        try {
            return JSON.parse(localStorage.getItem(this.storageKey) || '[]');
        } catch (error) {
            console.error('Error getting notifications:', error);
            return [];
        }
    }

    // Get notifications for current user
    getUserNotifications(userId = null) {
        const currentUserId = userId || this.getCurrentUserId();
        if (!currentUserId) return [];
        
        return this.getAllNotifications()
            .filter(notification => notification.userId === currentUserId)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    // Get unread notifications count
    getUnreadCount(userId = null) {
        return this.getUserNotifications(userId).filter(n => !n.isRead).length;
    }

    // Mark notification as read
    markAsRead(notificationId) {
        try {
            const notifications = this.getAllNotifications();
            const notification = notifications.find(n => n.id === notificationId);
            
            if (notification) {
                notification.isRead = true;
                localStorage.setItem(this.storageKey, JSON.stringify(notifications));
                this.updateNotificationBadge();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error marking notification as read:', error);
            return false;
        }
    }

    // Mark all notifications as read for user
    markAllAsRead(userId = null) {
        try {
            const currentUserId = userId || this.getCurrentUserId();
            if (!currentUserId) return false;
            
            const notifications = this.getAllNotifications();
            let updated = false;
            
            notifications.forEach(notification => {
                if (notification.userId === currentUserId && !notification.isRead) {
                    notification.isRead = true;
                    updated = true;
                }
            });
            
            if (updated) {
                localStorage.setItem(this.storageKey, JSON.stringify(notifications));
                this.updateNotificationBadge();
            }
            
            return updated;
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
            return false;
        }
    }

    // Delete notification
    deleteNotification(notificationId) {
        try {
            const notifications = this.getAllNotifications();
            const index = notifications.findIndex(n => n.id === notificationId);
            
            if (index > -1) {
                notifications.splice(index, 1);
                localStorage.setItem(this.storageKey, JSON.stringify(notifications));
                this.updateNotificationBadge();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error deleting notification:', error);
            return false;
        }
    }

    // Clear all notifications for user
    clearAllNotifications(userId = null) {
        try {
            const currentUserId = userId || this.getCurrentUserId();
            if (!currentUserId) return false;
            
            const notifications = this.getAllNotifications();
            const filteredNotifications = notifications.filter(n => n.userId !== currentUserId);
            
            localStorage.setItem(this.storageKey, JSON.stringify(filteredNotifications));
            this.updateNotificationBadge();
            return true;
        } catch (error) {
            console.error('Error clearing notifications:', error);
            return false;
        }
    }

    // Generate unique ID
    generateId() {
        return 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Update notification badge in navigation
    updateNotificationBadge() {
        const unreadCount = this.getUnreadCount();
        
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

    // Show toast notification
    showToastNotification(notification) {
        // Don't show toast for low priority notifications
        if (notification.priority === 'low') return;
        
        const toastId = 'toast-' + notification.id;
        const priorityClass = this.getPriorityClass(notification.priority);
        const iconClass = this.getNotificationIcon(notification.type);
        const isMobile = window.innerWidth <= 768;
        
        // Create toast container if it doesn't exist
        let toastContainer = document.getElementById('toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toast-container';
            toastContainer.className = isMobile 
                ? 'toast-container position-fixed top-0 start-0 end-0 p-2' 
                : 'toast-container position-fixed top-0 end-0 p-3';
            toastContainer.style.zIndex = '1055';
            document.body.appendChild(toastContainer);
        }
        
        const toastHTML = `
            <div id="${toastId}" class="toast ${priorityClass}" role="alert" data-bs-autohide="${notification.priority !== 'urgent'}">
                <div class="toast-header">
                    <i class="bi ${iconClass} me-2"></i>
                    <strong class="me-auto">${notification.title}</strong>
                    <small class="text-muted">${this.getTimeAgo(notification.createdAt)}</small>
                    <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
                </div>
                <div class="toast-body">
                    ${notification.message}
                    ${notification.actionUrl ? `
                        <div class="mt-2">
                            <a href="${notification.actionUrl}" class="btn btn-sm btn-primary">View</a>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
        
        toastContainer.insertAdjacentHTML('beforeend', toastHTML);
        
        // Initialize and show toast
        const toastElement = document.getElementById(toastId);
        const toast = new bootstrap.Toast(toastElement, {
            autohide: notification.priority !== 'urgent',
            delay: notification.priority === 'urgent' ? 10000 : 5000
        });
        
        toast.show();
        
        // Mark as read when toast is clicked
        toastElement.addEventListener('click', () => {
            this.markAsRead(notification.id);
        });
        
        // Remove toast element after it's hidden
        toastElement.addEventListener('hidden.bs.toast', function() {
            toastElement.remove();
        });
    }

    // Get priority CSS class
    getPriorityClass(priority) {
        const classes = {
            'low': '',
            'normal': '',
            'high': 'border-warning',
            'urgent': 'border-danger bg-danger-subtle'
        };
        return classes[priority] || '';
    }

    // Get notification icon based on type
    getNotificationIcon(type) {
        const icons = {
            'appointment': 'bi-calendar-check',
            'medication': 'bi-capsule',
            'message': 'bi-chat-dots',
            'system': 'bi-info-circle',
            'reminder': 'bi-alarm',
            'alert': 'bi-exclamation-triangle'
        };
        return icons[type] || 'bi-bell';
    }

    // Create notification modal
    createNotificationModal() {
        // Remove existing modal if present
        const existingModal = document.getElementById('notificationsModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        const modalHTML = `
            <div class="modal fade" id="notificationsModal" tabindex="-1" aria-labelledby="notificationsModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="notificationsModalLabel">
                                <i class="bi bi-bell me-2"></i>Notifications
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body p-0">
                            <div class="notification-actions border-bottom p-3">
                                <div class="d-flex justify-content-between align-items-center">
                                    <div>
                                        <button class="btn btn-sm btn-outline-primary" onclick="notificationManager.markAllAsRead()">
                                            <i class="bi bi-check-all me-1"></i>Mark All Read
                                        </button>
                                        <button class="btn btn-sm btn-outline-danger ms-2" onclick="notificationManager.clearAllNotifications()">
                                            <i class="bi bi-trash me-1"></i>Clear All
                                        </button>
                                    </div>
                                    <div class="notification-filter">
                                        <select class="form-select form-select-sm" id="notificationFilter" onchange="notificationManager.filterNotifications(this.value)">
                                            <option value="all">All Notifications</option>
                                            <option value="unread">Unread Only</option>
                                            <option value="appointment">Appointments</option>
                                            <option value="medication">Medications</option>
                                            <option value="message">Messages</option>
                                            <option value="system">System</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div id="notificationsList" class="notification-list">
                                <!-- Notifications will be loaded here -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    // Load and display notifications in modal
    loadNotificationsModal() {
        const notifications = this.getUserNotifications();
        const container = document.getElementById('notificationsList');
        
        if (!container) return;
        
        if (notifications.length === 0) {
            container.innerHTML = `
                <div class="empty-state p-4 text-center">
                    <i class="bi bi-bell-slash fs-1 text-muted mb-3"></i>
                    <h5>No notifications</h5>
                    <p class="text-muted">You're all caught up! No new notifications.</p>
                </div>
            `;
            return;
        }
        
        const notificationsHTML = notifications.map(notification => this.createNotificationItem(notification)).join('');
        container.innerHTML = notificationsHTML;
    }

    // Create individual notification item HTML
    createNotificationItem(notification) {
        const timeAgo = this.getTimeAgo(notification.createdAt);
        const iconClass = this.getNotificationIcon(notification.type);
        const priorityClass = notification.priority === 'urgent' ? 'border-start border-danger border-3' : '';
        
        return `
            <div class="notification-item ${notification.isRead ? 'read' : 'unread'} ${priorityClass}" data-notification-id="${notification.id}">
                <div class="d-flex p-3 border-bottom">
                    <div class="notification-icon me-3">
                        <i class="bi ${iconClass} fs-4 ${notification.isRead ? 'text-muted' : 'text-primary'}"></i>
                    </div>
                    <div class="notification-content flex-grow-1">
                        <div class="d-flex justify-content-between align-items-start mb-1">
                            <h6 class="notification-title mb-0 ${notification.isRead ? 'text-muted' : ''}">${notification.title}</h6>
                            <div class="notification-actions">
                                ${!notification.isRead ? `
                                    <button class="btn btn-sm btn-link p-0 me-2" onclick="notificationManager.markAsRead('${notification.id}')" title="Mark as read">
                                        <i class="bi bi-check"></i>
                                    </button>
                                ` : ''}
                                <button class="btn btn-sm btn-link p-0 text-danger" onclick="notificationManager.deleteNotification('${notification.id}')" title="Delete">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </div>
                        </div>
                        <p class="notification-message mb-1 ${notification.isRead ? 'text-muted' : ''}">${notification.message}</p>
                        <div class="d-flex justify-content-between align-items-center">
                            <small class="text-muted">${timeAgo}</small>
                            ${notification.actionUrl ? `
                                <a href="${notification.actionUrl}" class="btn btn-sm btn-outline-primary" onclick="notificationManager.markAsRead('${notification.id}')">
                                    View Details
                                </a>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Filter notifications in modal
    filterNotifications(filterType) {
        const notifications = this.getUserNotifications();
        let filteredNotifications = notifications;
        
        switch (filterType) {
            case 'unread':
                filteredNotifications = notifications.filter(n => !n.isRead);
                break;
            case 'appointment':
            case 'medication':
            case 'message':
            case 'system':
                filteredNotifications = notifications.filter(n => n.type === filterType);
                break;
            default:
                filteredNotifications = notifications;
        }
        
        const container = document.getElementById('notificationsList');
        if (!container) return;
        
        if (filteredNotifications.length === 0) {
            container.innerHTML = `
                <div class="empty-state p-4 text-center">
                    <i class="bi bi-funnel fs-1 text-muted mb-3"></i>
                    <h5>No notifications found</h5>
                    <p class="text-muted">No notifications match the selected filter.</p>
                </div>
            `;
            return;
        }
        
        const notificationsHTML = filteredNotifications.map(notification => this.createNotificationItem(notification)).join('');
        container.innerHTML = notificationsHTML;
    }

    // Get time ago string
    getTimeAgo(dateString) {
        const now = new Date();
        const date = new Date(dateString);
        const diffInSeconds = Math.floor((now - date) / 1000);
        
        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
        
        return date.toLocaleDateString();
    }

    // Bind event listeners
    bindEvents() {
        // Listen for modal show event to load notifications
        document.addEventListener('show.bs.modal', (event) => {
            if (event.target.id === 'notificationsModal') {
                this.loadNotificationsModal();
            }
        });
        
        // Listen for notification actions
        document.addEventListener('click', (event) => {
            const notificationItem = event.target.closest('.notification-item');
            if (notificationItem && !event.target.closest('.notification-actions')) {
                const notificationId = notificationItem.dataset.notificationId;
                this.markAsRead(notificationId);
            }
        });
    }
}

// Initialize notification manager when DOM is loaded
let notificationManager;

document.addEventListener('DOMContentLoaded', function() {
    notificationManager = new NotificationManager();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NotificationManager;
}
// Notification Trigger System
class NotificationTriggers {
    constructor(notificationManager) {
        this.notificationManager = notificationManager;
        this.storageKey = 'healthcare_notification_triggers';
        this.checkInterval = 60000; // Check every minute
        this.intervalId = null;
        this.init();
    }

    init() {
        this.startAutomatedChecks();
        this.bindEvents();
    }

    // Start automated notification checks
    startAutomatedChecks() {
        // Clear any existing interval
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }

        // Start checking for triggers
        this.intervalId = setInterval(() => {
            this.checkAppointmentReminders();
            this.checkMedicationReminders();
            this.checkSystemNotifications();
        }, this.checkInterval);

        // Run initial check
        setTimeout(() => {
            this.checkAppointmentReminders();
            this.checkMedicationReminders();
            this.checkSystemNotifications();
        }, 1000);
    }

    // Stop automated checks
    stopAutomatedChecks() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    // Check for appointment reminders (24-hour notifications)
    checkAppointmentReminders() {
        try {
            const currentUser = this.notificationManager.getCurrentUserId();
            if (!currentUser) return;

            const appointments = this.getUserAppointments(currentUser);
            const now = new Date();
            const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

            appointments.forEach(appointment => {
                if (appointment.status !== 'scheduled') return;

                const appointmentDate = new Date(`${appointment.date} ${appointment.time}`);
                const timeDiff = appointmentDate.getTime() - now.getTime();
                const hoursUntil = timeDiff / (1000 * 60 * 60);

                // Send reminder 24 hours before appointment
                if (hoursUntil <= 24 && hoursUntil > 23) {
                    const reminderKey = `appointment_reminder_${appointment.id}`;
                    
                    if (!this.hasTriggered(reminderKey)) {
                        this.notificationManager.addNotification({
                            type: 'appointment',
                            title: 'Appointment Reminder',
                            message: `You have an appointment with ${appointment.doctorName} tomorrow at ${appointment.time}.`,
                            priority: 'normal',
                            category: 'reminder',
                            actionUrl: '../pages/my-appointments.html',
                            metadata: {
                                appointmentId: appointment.id,
                                reminderType: '24hour'
                            }
                        });

                        this.markTriggered(reminderKey);
                    }
                }

                // Send reminder 2 hours before appointment
                if (hoursUntil <= 2 && hoursUntil > 1.5) {
                    const reminderKey = `appointment_reminder_2h_${appointment.id}`;
                    
                    if (!this.hasTriggered(reminderKey)) {
                        this.notificationManager.addNotification({
                            type: 'appointment',
                            title: 'Appointment Starting Soon',
                            message: `Your appointment with ${appointment.doctorName} starts in 2 hours at ${appointment.time}.`,
                            priority: 'high',
                            category: 'reminder',
                            actionUrl: '../pages/my-appointments.html',
                            metadata: {
                                appointmentId: appointment.id,
                                reminderType: '2hour'
                            }
                        });

                        this.markTriggered(reminderKey);
                    }
                }

                // Send reminder for telemedicine appointments 15 minutes before
                if (appointment.type === 'Telemedicine' && hoursUntil <= 0.25 && hoursUntil > 0.2) {
                    const reminderKey = `telemedicine_reminder_${appointment.id}`;
                    
                    if (!this.hasTriggered(reminderKey)) {
                        this.notificationManager.addNotification({
                            type: 'appointment',
                            title: 'Telemedicine Appointment Ready',
                            message: `Your video consultation with ${appointment.doctorName} starts in 15 minutes. Click to join.`,
                            priority: 'urgent',
                            category: 'telemedicine',
                            actionUrl: '../pages/telemedicine.html',
                            metadata: {
                                appointmentId: appointment.id,
                                reminderType: 'telemedicine_15min'
                            }
                        });

                        this.markTriggered(reminderKey);
                    }
                }
            });
        } catch (error) {
            console.error('Error checking appointment reminders:', error);
        }
    }

    // Check for medication refill reminders
    checkMedicationReminders() {
        try {
            const currentUser = this.notificationManager.getCurrentUserId();
            if (!currentUser) return;

            const prescriptions = this.getUserPrescriptions(currentUser);
            const now = new Date();

            prescriptions.forEach(prescription => {
                if (!prescription.isActive) return;

                // Calculate days remaining based on prescription data
                const prescribedDate = new Date(prescription.prescribedDate);
                const daysSupply = prescription.daysSupply || 30;
                const refillDate = new Date(prescribedDate.getTime() + daysSupply * 24 * 60 * 60 * 1000);
                const daysUntilRefill = Math.ceil((refillDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

                // Send refill reminder 7 days before running out
                if (daysUntilRefill <= 7 && daysUntilRefill > 0) {
                    const reminderKey = `medication_refill_7d_${prescription.id}`;
                    
                    if (!this.hasTriggered(reminderKey)) {
                        this.notificationManager.addNotification({
                            type: 'medication',
                            title: 'Medication Refill Reminder',
                            message: `Your prescription for ${prescription.medicationName} needs refilling in ${daysUntilRefill} days.`,
                            priority: 'normal',
                            category: 'medication',
                            actionUrl: '../pages/health-records.html',
                            metadata: {
                                prescriptionId: prescription.id,
                                reminderType: 'refill_7day',
                                daysRemaining: daysUntilRefill
                            }
                        });

                        this.markTriggered(reminderKey);
                    }
                }

                // Send urgent refill reminder 2 days before running out
                if (daysUntilRefill <= 2 && daysUntilRefill > 0) {
                    const reminderKey = `medication_refill_2d_${prescription.id}`;
                    
                    if (!this.hasTriggered(reminderKey)) {
                        this.notificationManager.addNotification({
                            type: 'medication',
                            title: 'Urgent: Medication Refill Needed',
                            message: `Your prescription for ${prescription.medicationName} runs out in ${daysUntilRefill} days. Please refill immediately.`,
                            priority: 'urgent',
                            category: 'medication',
                            actionUrl: '../pages/health-records.html',
                            metadata: {
                                prescriptionId: prescription.id,
                                reminderType: 'refill_urgent',
                                daysRemaining: daysUntilRefill
                            }
                        });

                        this.markTriggered(reminderKey);
                    }
                }

                // Send overdue notification if medication has run out
                if (daysUntilRefill <= 0) {
                    const reminderKey = `medication_overdue_${prescription.id}`;
                    
                    if (!this.hasTriggered(reminderKey)) {
                        this.notificationManager.addNotification({
                            type: 'medication',
                            title: 'Medication Overdue',
                            message: `Your prescription for ${prescription.medicationName} has expired. Contact your doctor for a new prescription.`,
                            priority: 'urgent',
                            category: 'medication',
                            actionUrl: '../pages/health-records.html',
                            metadata: {
                                prescriptionId: prescription.id,
                                reminderType: 'overdue',
                                daysOverdue: Math.abs(daysUntilRefill)
                            }
                        });

                        this.markTriggered(reminderKey);
                    }
                }
            });
        } catch (error) {
            console.error('Error checking medication reminders:', error);
        }
    }

    // Check for system notifications
    checkSystemNotifications() {
        try {
            const currentUser = this.notificationManager.getCurrentUserId();
            if (!currentUser) return;

            // Check for new messages from healthcare providers
            this.checkNewMessages(currentUser);
            
            // Check for system updates
            this.checkSystemUpdates(currentUser);
            
            // Check for health record updates
            this.checkHealthRecordUpdates(currentUser);
        } catch (error) {
            console.error('Error checking system notifications:', error);
        }
    }

    // Check for new messages from healthcare providers
    checkNewMessages(userId) {
        try {
            const messages = this.getUserMessages(userId);
            
            messages.forEach(message => {
                if (message.isRead) return;

                const messageKey = `new_message_${message.id}`;
                
                if (!this.hasTriggered(messageKey)) {
                    this.notificationManager.addNotification({
                        type: 'message',
                        title: 'New Message from Healthcare Provider',
                        message: `You have a new message from ${message.senderName}: ${message.subject}`,
                        priority: 'normal',
                        category: 'message',
                        actionUrl: '../pages/messages.html',
                        metadata: {
                            messageId: message.id,
                            senderId: message.senderId,
                            senderName: message.senderName
                        }
                    });

                    this.markTriggered(messageKey);
                }
            });
        } catch (error) {
            console.error('Error checking new messages:', error);
        }
    }

    // Check for system updates
    checkSystemUpdates(userId) {
        try {
            const lastUpdateCheck = this.getLastUpdateCheck(userId);
            const now = new Date();
            const daysSinceLastCheck = Math.floor((now.getTime() - lastUpdateCheck.getTime()) / (1000 * 60 * 60 * 24));

            // Send system update notification once per week
            if (daysSinceLastCheck >= 7) {
                const updateKey = `system_update_${now.toDateString()}`;
                
                if (!this.hasTriggered(updateKey)) {
                    this.notificationManager.addNotification({
                        type: 'system',
                        title: 'System Features Update',
                        message: 'New features and improvements are available in your healthcare portal. Check out what\'s new!',
                        priority: 'low',
                        category: 'system',
                        metadata: {
                            updateType: 'weekly_features'
                        }
                    });

                    this.markTriggered(updateKey);
                    this.setLastUpdateCheck(userId, now);
                }
            }
        } catch (error) {
            console.error('Error checking system updates:', error);
        }
    }

    // Check for health record updates
    checkHealthRecordUpdates(userId) {
        try {
            const healthRecords = this.getUserHealthRecords(userId);
            
            healthRecords.forEach(record => {
                if (record.notificationSent) return;

                const recordDate = new Date(record.createdAt);
                const now = new Date();
                const hoursSinceCreated = (now.getTime() - recordDate.getTime()) / (1000 * 60 * 60);

                // Notify about new health records after 1 hour (to allow for processing)
                if (hoursSinceCreated >= 1) {
                    const recordKey = `health_record_${record.id}`;
                    
                    if (!this.hasTriggered(recordKey)) {
                        this.notificationManager.addNotification({
                            type: 'system',
                            title: 'New Health Record Available',
                            message: `A new ${record.type} has been added to your health records: ${record.title}`,
                            priority: 'normal',
                            category: 'health_record',
                            actionUrl: '../pages/health-records.html',
                            metadata: {
                                recordId: record.id,
                                recordType: record.type
                            }
                        });

                        this.markTriggered(recordKey);
                        
                        // Mark record as notification sent
                        this.markHealthRecordNotified(record.id);
                    }
                }
            });
        } catch (error) {
            console.error('Error checking health record updates:', error);
        }
    }

    // Helper methods for data retrieval
    getUserAppointments(userId) {
        try {
            const appointments = JSON.parse(localStorage.getItem('healthcare_appointments') || '[]');
            return appointments.filter(apt => apt.userId === userId);
        } catch (error) {
            console.error('Error getting user appointments:', error);
            return [];
        }
    }

    getUserPrescriptions(userId) {
        try {
            const healthRecords = JSON.parse(localStorage.getItem('healthcare_healthRecords') || '[]');
            return healthRecords.filter(record => 
                record.userId === userId && 
                record.type === 'prescription' && 
                record.isActive
            );
        } catch (error) {
            console.error('Error getting user prescriptions:', error);
            return [];
        }
    }

    getUserMessages(userId) {
        try {
            const messages = JSON.parse(localStorage.getItem('healthcare_messages') || '[]');
            return messages.filter(msg => msg.recipientId === userId && !msg.isRead);
        } catch (error) {
            console.error('Error getting user messages:', error);
            return [];
        }
    }

    getUserHealthRecords(userId) {
        try {
            const healthRecords = JSON.parse(localStorage.getItem('healthcare_healthRecords') || '[]');
            return healthRecords.filter(record => record.userId === userId);
        } catch (error) {
            console.error('Error getting user health records:', error);
            return [];
        }
    }

    // Trigger tracking methods
    hasTriggered(triggerKey) {
        try {
            const triggers = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
            return triggers[triggerKey] || false;
        } catch (error) {
            console.error('Error checking trigger status:', error);
            return false;
        }
    }

    markTriggered(triggerKey) {
        try {
            const triggers = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
            triggers[triggerKey] = new Date().toISOString();
            localStorage.setItem(this.storageKey, JSON.stringify(triggers));
        } catch (error) {
            console.error('Error marking trigger:', error);
        }
    }

    getLastUpdateCheck(userId) {
        try {
            const checks = JSON.parse(localStorage.getItem('healthcare_update_checks') || '{}');
            const lastCheck = checks[userId];
            return lastCheck ? new Date(lastCheck) : new Date(0);
        } catch (error) {
            console.error('Error getting last update check:', error);
            return new Date(0);
        }
    }

    setLastUpdateCheck(userId, date) {
        try {
            const checks = JSON.parse(localStorage.getItem('healthcare_update_checks') || '{}');
            checks[userId] = date.toISOString();
            localStorage.setItem('healthcare_update_checks', JSON.stringify(checks));
        } catch (error) {
            console.error('Error setting last update check:', error);
        }
    }

    markHealthRecordNotified(recordId) {
        try {
            const healthRecords = JSON.parse(localStorage.getItem('healthcare_healthRecords') || '[]');
            const record = healthRecords.find(r => r.id === recordId);
            if (record) {
                record.notificationSent = true;
                localStorage.setItem('healthcare_healthRecords', JSON.stringify(healthRecords));
            }
        } catch (error) {
            console.error('Error marking health record as notified:', error);
        }
    }

    // Event binding for real-time triggers
    bindEvents() {
        // Listen for appointment bookings
        document.addEventListener('appointmentBooked', (event) => {
            this.scheduleAppointmentReminders(event.detail.appointment);
        });

        // Listen for prescription updates
        document.addEventListener('prescriptionAdded', (event) => {
            this.scheduleMedicationReminders(event.detail.prescription);
        });

        // Listen for new messages
        document.addEventListener('messageReceived', (event) => {
            this.handleNewMessage(event.detail.message);
        });
    }

    // Schedule appointment reminders when appointment is booked
    scheduleAppointmentReminders(appointment) {
        // Clear any existing triggers for this appointment
        const reminderKeys = [
            `appointment_reminder_${appointment.id}`,
            `appointment_reminder_2h_${appointment.id}`,
            `telemedicine_reminder_${appointment.id}`
        ];

        reminderKeys.forEach(key => {
            this.clearTrigger(key);
        });
    }

    // Schedule medication reminders when prescription is added
    scheduleMedicationReminders(prescription) {
        // Clear any existing triggers for this prescription
        const reminderKeys = [
            `medication_refill_7d_${prescription.id}`,
            `medication_refill_2d_${prescription.id}`,
            `medication_overdue_${prescription.id}`
        ];

        reminderKeys.forEach(key => {
            this.clearTrigger(key);
        });
    }

    // Handle new message immediately
    handleNewMessage(message) {
        this.notificationManager.addNotification({
            type: 'message',
            title: 'New Message Received',
            message: `You have a new message from ${message.senderName}: ${message.subject}`,
            priority: 'normal',
            category: 'message',
            actionUrl: '../pages/messages.html',
            metadata: {
                messageId: message.id,
                senderId: message.senderId,
                senderName: message.senderName
            }
        });
    }

    // Clear a specific trigger
    clearTrigger(triggerKey) {
        try {
            const triggers = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
            delete triggers[triggerKey];
            localStorage.setItem(this.storageKey, JSON.stringify(triggers));
        } catch (error) {
            console.error('Error clearing trigger:', error);
        }
    }

    // Clear all triggers for a user
    clearUserTriggers(userId) {
        try {
            const triggers = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
            const keysToDelete = Object.keys(triggers).filter(key => key.includes(userId));
            
            keysToDelete.forEach(key => {
                delete triggers[key];
            });
            
            localStorage.setItem(this.storageKey, JSON.stringify(triggers));
        } catch (error) {
            console.error('Error clearing user triggers:', error);
        }
    }

    // Cleanup method
    cleanup() {
        this.stopAutomatedChecks();
    }
}

// Initialize notification triggers when notification manager is ready
let notificationTriggers;

// Update the notification manager initialization
document.addEventListener('DOMContentLoaded', function() {
    // Wait for notification manager to be ready
    setTimeout(() => {
        if (typeof notificationManager !== 'undefined' && notificationManager) {
            notificationTriggers = new NotificationTriggers(notificationManager);
        }
    }, 1000);
});

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    if (notificationTriggers) {
        notificationTriggers.cleanup();
    }
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NotificationManager, NotificationTriggers };
}