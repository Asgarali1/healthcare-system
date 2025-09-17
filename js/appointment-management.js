/**
 * Appointment Management System
 * Handles viewing, filtering, cancelling, and rescheduling appointments
 */

class AppointmentManagement {
    constructor() {
        this.appointments = [];
        this.filteredAppointments = [];
        this.currentUser = null;
        this.filters = {
            search: '',
            status: '',
            type: '',
            dateRange: ''
        };
        this.selectedAppointment = null;
        
        this.init();
    }

    init() {
        // Check authentication
        this.currentUser = authManager.getCurrentUser();
        if (!this.currentUser) {
            this.redirectToLogin();
            return;
        }

        this.loadAppointments();
        this.setupEventListeners();
        this.renderAppointments();
    }

    redirectToLogin() {
        showToast('Please log in to view your appointments', 'warning');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    }

    loadAppointments() {
        const allAppointments = StorageUtils.getAppointments();
        // Filter appointments for current user
        this.appointments = allAppointments.filter(apt => apt.patientId === this.currentUser.id);
        this.filteredAppointments = [...this.appointments];
        
        // Sort by date and time (newest first)
        this.sortAppointments();
    }

    sortAppointments() {
        this.filteredAppointments.sort((a, b) => {
            const dateA = new Date(`${a.date} ${a.time}`);
            const dateB = new Date(`${b.date} ${b.time}`);
            return dateB - dateA;
        });
    }

    setupEventListeners() {
        // Search input
        const searchInput = document.getElementById('searchAppointments');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filters.search = e.target.value.toLowerCase();
                this.applyFilters();
            });
        }

        // Filter dropdowns
        const statusFilter = document.getElementById('statusFilter');
        if (statusFilter) {
            statusFilter.addEventListener('change', (e) => {
                this.filters.status = e.target.value;
                this.applyFilters();
            });
        }

        const typeFilter = document.getElementById('typeFilter');
        if (typeFilter) {
            typeFilter.addEventListener('change', (e) => {
                this.filters.type = e.target.value;
                this.applyFilters();
            });
        }

        const dateFilter = document.getElementById('dateFilter');
        if (dateFilter) {
            dateFilter.addEventListener('change', (e) => {
                this.filters.dateRange = e.target.value;
                this.applyFilters();
            });
        }

        // Clear filters button
        const clearFilters = document.getElementById('clearFilters');
        if (clearFilters) {
            clearFilters.addEventListener('click', () => {
                this.clearFilters();
            });
        }

        // Export appointments
        const exportBtn = document.getElementById('exportAppointments');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportAppointments();
            });
        }

        // Cancel appointment confirmation
        const confirmCancellation = document.getElementById('confirmCancellation');
        if (confirmCancellation) {
            confirmCancellation.addEventListener('click', () => {
                this.cancelAppointment();
            });
        }

        // Reschedule confirmation
        const confirmReschedule = document.getElementById('confirmReschedule');
        if (confirmReschedule) {
            confirmReschedule.addEventListener('click', () => {
                this.confirmReschedule();
            });
        }
    }

    applyFilters() {
        this.filteredAppointments = this.appointments.filter(appointment => {
            // Search filter
            const searchMatch = !this.filters.search || 
                appointment.doctorName.toLowerCase().includes(this.filters.search) ||
                appointment.doctorSpecialty.toLowerCase().includes(this.filters.search) ||
                appointment.reason.toLowerCase().includes(this.filters.search) ||
                appointment.appointmentType.toLowerCase().includes(this.filters.search);

            // Status filter
            const statusMatch = !this.filters.status || appointment.status === this.filters.status;

            // Type filter
            const typeMatch = !this.filters.type || appointment.type === this.filters.type;

            // Date range filter
            const dateMatch = this.checkDateRange(appointment);

            return searchMatch && statusMatch && typeMatch && dateMatch;
        });

        this.sortAppointments();
        this.renderAppointments();
        this.updateResultsCount();
    }

    checkDateRange(appointment) {
        if (!this.filters.dateRange) return true;

        const appointmentDate = new Date(appointment.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        switch (this.filters.dateRange) {
            case 'upcoming':
                return appointmentDate >= today;
            case 'past':
                return appointmentDate < today;
            case 'today':
                const todayStr = today.toISOString().split('T')[0];
                return appointment.date === todayStr;
            case 'this-week':
                const weekStart = new Date(today);
                weekStart.setDate(today.getDate() - today.getDay());
                const weekEnd = new Date(weekStart);
                weekEnd.setDate(weekStart.getDate() + 6);
                return appointmentDate >= weekStart && appointmentDate <= weekEnd;
            case 'this-month':
                return appointmentDate.getMonth() === today.getMonth() && 
                       appointmentDate.getFullYear() === today.getFullYear();
            default:
                return true;
        }
    }

    renderAppointments() {
        const loadingState = document.getElementById('loadingState');
        const emptyState = document.getElementById('emptyState');
        const container = document.getElementById('appointmentsContainer');
        const resultsInfo = document.getElementById('resultsInfo');

        // Hide loading state
        if (loadingState) {
            loadingState.classList.add('d-none');
        }

        if (this.filteredAppointments.length === 0) {
            // Show empty state
            if (emptyState) {
                emptyState.classList.remove('d-none');
            }
            if (container) {
                container.classList.add('d-none');
            }
            if (resultsInfo) {
                resultsInfo.classList.add('d-none');
            }
            return;
        }

        // Hide empty state and show appointments
        if (emptyState) {
            emptyState.classList.add('d-none');
        }
        if (container) {
            container.classList.remove('d-none');
        }
        if (resultsInfo) {
            resultsInfo.classList.remove('d-none');
        }

        // Render appointment cards
        if (container) {
            container.innerHTML = this.filteredAppointments.map(appointment => 
                this.createAppointmentCard(appointment)
            ).join('');

            // Attach event listeners to cards
            this.attachCardEventListeners();
        }
    }

    createAppointmentCard(appointment) {
        const appointmentDate = new Date(appointment.date);
        const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
        const now = new Date();
        const isPast = appointmentDateTime < now;
        const isToday = appointmentDate.toDateString() === now.toDateString();
        const canCancel = this.canCancelAppointment(appointment);
        const canReschedule = this.canRescheduleAppointment(appointment);

        const statusBadge = this.getStatusBadge(appointment.status);
        const typeBadge = this.getTypeBadge(appointment.type);

        return `
            <div class="card shadow-sm mb-3 appointment-card" data-appointment-id="${appointment.id}">
                <div class="card-body">
                    <div class="row align-items-center">
                        <!-- Doctor Info -->
                        <div class="col-md-3">
                            <div class="d-flex align-items-center">
                                <img src="${appointment.doctorImage}" alt="${appointment.doctorName}" 
                                     class="rounded-circle me-3" width="50" height="50"
                                     onerror="this.src='../assets/images/default-doctor.svg'">
                                <div>
                                    <h6 class="mb-1">${appointment.doctorName}</h6>
                                    <small class="text-muted">${appointment.doctorSpecialty}</small>
                                </div>
                            </div>
                        </div>

                        <!-- Date & Time -->
                        <div class="col-md-2">
                            <div class="text-center">
                                <div class="fw-bold ${isToday ? 'text-primary' : ''}">${this.formatDate(appointmentDate)}</div>
                                <div class="text-muted">${appointment.time}</div>
                                ${isToday ? '<small class="badge bg-primary">Today</small>' : ''}
                            </div>
                        </div>

                        <!-- Type & Status -->
                        <div class="col-md-2">
                            <div class="text-center">
                                ${typeBadge}
                                <div class="mt-1">${statusBadge}</div>
                            </div>
                        </div>

                        <!-- Details -->
                        <div class="col-md-3">
                            <div>
                                <div class="fw-medium mb-1">${appointment.appointmentType}</div>
                                <div class="text-muted small">${appointment.reason.substring(0, 60)}${appointment.reason.length > 60 ? '...' : ''}</div>
                                <div class="text-muted small mt-1">
                                    <i class="bi bi-geo-alt me-1"></i>${appointment.doctorLocation}
                                </div>
                            </div>
                        </div>

                        <!-- Actions -->
                        <div class="col-md-2">
                            <div class="d-flex flex-column gap-1">
                                <button class="btn btn-outline-primary btn-sm view-details-btn">
                                    <i class="bi bi-eye me-1"></i>Details
                                </button>
                                ${appointment.status === 'scheduled' ? `
                                    <div class="btn-group">
                                        <button class="btn btn-outline-secondary btn-sm dropdown-toggle" 
                                                type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                            <i class="bi bi-three-dots"></i>
                                        </button>
                                        <ul class="dropdown-menu">
                                            ${canReschedule ? `
                                                <li>
                                                    <a class="dropdown-item reschedule-btn" href="#">
                                                        <i class="bi bi-arrow-repeat me-2"></i>Reschedule
                                                    </a>
                                                </li>
                                            ` : ''}
                                            ${canCancel ? `
                                                <li>
                                                    <a class="dropdown-item text-danger cancel-btn" href="#">
                                                        <i class="bi bi-x-circle me-2"></i>Cancel
                                                    </a>
                                                </li>
                                            ` : `
                                                <li>
                                                    <span class="dropdown-item-text text-muted">
                                                        <i class="bi bi-info-circle me-2"></i>Cannot cancel within 24h
                                                    </span>
                                                </li>
                                            `}
                                            ${appointment.type === 'telemedicine' && appointment.status === 'scheduled' ? `
                                                <li><hr class="dropdown-divider"></li>
                                                <li>
                                                    ${this.canJoinVideoCall(appointment) ? `
                                                        <a class="dropdown-item text-success join-call-btn" href="#">
                                                            <i class="bi bi-camera-video me-2"></i>Join Video Call
                                                        </a>
                                                    ` : `
                                                        <span class="dropdown-item-text text-muted">
                                                            <i class="bi bi-info-circle me-2"></i>
                                                            ${this.getVideoCallStatus(appointment)}
                                                        </span>
                                                    `}
                                                </li>
                                            ` : ''}
                                        </ul>
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                    </div>

                    <!-- Confirmation Number -->
                    <div class="row mt-2">
                        <div class="col-12">
                            <small class="text-muted">
                                Confirmation: <span class="fw-medium">${appointment.confirmationNumber}</span>
                                ${appointment.createdAt ? ` • Booked on ${this.formatDateTime(new Date(appointment.createdAt))}` : ''}
                            </small>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    attachCardEventListeners() {
        // View details buttons
        document.querySelectorAll('.view-details-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const card = e.target.closest('.appointment-card');
                const appointmentId = card.dataset.appointmentId;
                this.showAppointmentDetails(appointmentId);
            });
        });

        // Cancel buttons
        document.querySelectorAll('.cancel-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const card = e.target.closest('.appointment-card');
                const appointmentId = card.dataset.appointmentId;
                this.showCancelModal(appointmentId);
            });
        });

        // Reschedule buttons
        document.querySelectorAll('.reschedule-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const card = e.target.closest('.appointment-card');
                const appointmentId = card.dataset.appointmentId;
                this.showRescheduleModal(appointmentId);
            });
        });

        // Join video call buttons
        document.querySelectorAll('.join-call-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const card = e.target.closest('.appointment-card');
                const appointmentId = card.dataset.appointmentId;
                this.joinVideoCall(appointmentId);
            });
        });
    }

    showAppointmentDetails(appointmentId) {
        const appointment = this.appointments.find(apt => apt.id === appointmentId);
        if (!appointment) return;

        const modal = new bootstrap.Modal(document.getElementById('appointmentDetailsModal'));
        const content = document.getElementById('appointmentDetailsContent');
        const actions = document.getElementById('appointmentActions');

        if (content) {
            content.innerHTML = this.createAppointmentDetailsHTML(appointment);
        }

        if (actions) {
            actions.innerHTML = this.createAppointmentActionsHTML(appointment);
        }

        modal.show();
    }

    createAppointmentDetailsHTML(appointment) {
        const appointmentDate = new Date(appointment.date);
        const statusBadge = this.getStatusBadge(appointment.status);
        const typeBadge = this.getTypeBadge(appointment.type);

        return `
            <div class="row">
                <div class="col-md-6">
                    <h6 class="text-primary mb-3">Appointment Information</h6>
                    
                    <div class="mb-3">
                        <label class="fw-medium">Confirmation Number</label>
                        <div class="text-muted">${appointment.confirmationNumber}</div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="fw-medium">Date & Time</label>
                        <div class="text-muted">
                            <i class="bi bi-calendar me-1"></i>${this.formatDate(appointmentDate)}
                            <br>
                            <i class="bi bi-clock me-1"></i>${appointment.time}
                        </div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="fw-medium">Type</label>
                        <div>${typeBadge} ${appointment.appointmentType}</div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="fw-medium">Status</label>
                        <div>${statusBadge}</div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="fw-medium">Reason for Visit</label>
                        <div class="text-muted">${appointment.reason}</div>
                    </div>
                </div>
                
                <div class="col-md-6">
                    <h6 class="text-primary mb-3">Doctor Information</h6>
                    
                    <div class="d-flex align-items-center mb-3">
                        <img src="${appointment.doctorImage}" alt="${appointment.doctorName}" 
                             class="rounded-circle me-3" width="60" height="60"
                             onerror="this.src='../assets/images/default-doctor.svg'">
                        <div>
                            <h6 class="mb-1">${appointment.doctorName}</h6>
                            <div class="text-muted">${appointment.doctorSpecialty}</div>
                        </div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="fw-medium">Location</label>
                        <div class="text-muted">
                            <i class="bi bi-geo-alt me-1"></i>${appointment.doctorLocation}
                        </div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="fw-medium">Patient Information</label>
                        <div class="text-muted">
                            ${appointment.patientName}<br>
                            ${appointment.patientEmail}
                            ${appointment.patientPhone ? `<br>${appointment.patientPhone}` : ''}
                        </div>
                    </div>
                    
                    ${appointment.notes ? `
                        <div class="mb-3">
                            <label class="fw-medium">Notes</label>
                            <div class="text-muted">${appointment.notes}</div>
                        </div>
                    ` : ''}
                    
                    <div class="mb-3">
                        <label class="fw-medium">Booked On</label>
                        <div class="text-muted">${this.formatDateTime(new Date(appointment.createdAt))}</div>
                    </div>
                </div>
            </div>
        `;
    }

    createAppointmentActionsHTML(appointment) {
        const canCancel = this.canCancelAppointment(appointment);
        const canReschedule = this.canRescheduleAppointment(appointment);
        const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
        const isPast = appointmentDateTime < new Date();

        let actions = '';

        if (appointment.status === 'scheduled') {
            if (canReschedule) {
                actions += `
                    <button type="button" class="btn btn-outline-primary me-2" onclick="appointmentManager.showRescheduleModal('${appointment.id}')">
                        <i class="bi bi-arrow-repeat me-1"></i>
                        Reschedule
                    </button>
                `;
            }

            if (canCancel) {
                actions += `
                    <button type="button" class="btn btn-outline-danger me-2" onclick="appointmentManager.showCancelModal('${appointment.id}')">
                        <i class="bi bi-x-circle me-1"></i>
                        Cancel
                    </button>
                `;
            }

            if (appointment.type === 'telemedicine' && !isPast) {
                actions += `
                    <button type="button" class="btn btn-success me-2" onclick="appointmentManager.joinVideoCall('${appointment.id}')">
                        <i class="bi bi-camera-video me-1"></i>
                        Join Video Call
                    </button>
                `;
            }
        }

        return actions;
    }

    showCancelModal(appointmentId) {
        const appointment = this.appointments.find(apt => apt.id === appointmentId);
        if (!appointment) return;

        if (!this.canCancelAppointment(appointment)) {
            showToast('Appointments cannot be cancelled within 24 hours of the scheduled time', 'warning');
            return;
        }

        this.selectedAppointment = appointment;
        const modal = new bootstrap.Modal(document.getElementById('cancelAppointmentModal'));
        const detailsContainer = document.getElementById('cancelAppointmentDetails');

        if (detailsContainer) {
            detailsContainer.innerHTML = `
                <div class="d-flex align-items-center">
                    <img src="${appointment.doctorImage}" alt="${appointment.doctorName}" 
                         class="rounded-circle me-3" width="40" height="40"
                         onerror="this.src='../assets/images/default-doctor.svg'">
                    <div>
                        <div class="fw-medium">${appointment.doctorName}</div>
                        <div class="text-muted">${appointment.doctorSpecialty}</div>
                        <div class="text-muted">
                            <i class="bi bi-calendar me-1"></i>${this.formatDate(new Date(appointment.date))} 
                            <i class="bi bi-clock me-1"></i>${appointment.time}
                        </div>
                    </div>
                </div>
            `;
        }

        modal.show();
    }

    cancelAppointment() {
        if (!this.selectedAppointment) return;

        const reason = document.getElementById('cancellationReason').value.trim();
        
        // Update appointment status
        const appointmentIndex = this.appointments.findIndex(apt => apt.id === this.selectedAppointment.id);
        if (appointmentIndex !== -1) {
            this.appointments[appointmentIndex].status = 'cancelled';
            this.appointments[appointmentIndex].cancellationReason = reason;
            this.appointments[appointmentIndex].cancelledAt = new Date().toISOString();

            // Save to storage
            const allAppointments = StorageUtils.getAppointments();
            const globalIndex = allAppointments.findIndex(apt => apt.id === this.selectedAppointment.id);
            if (globalIndex !== -1) {
                allAppointments[globalIndex] = this.appointments[appointmentIndex];
                StorageUtils.saveAppointments(allAppointments);
            }

            // Update filtered appointments
            this.applyFilters();

            // Close modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('cancelAppointmentModal'));
            modal.hide();

            // Clear form
            document.getElementById('cancellationReason').value = '';

            showToast('Appointment cancelled successfully', 'success');
        }
    }

    showRescheduleModal(appointmentId) {
        const appointment = this.appointments.find(apt => apt.id === appointmentId);
        if (!appointment) return;

        if (!this.canRescheduleAppointment(appointment)) {
            showToast('This appointment cannot be rescheduled', 'warning');
            return;
        }

        this.selectedAppointment = appointment;
        const modal = new bootstrap.Modal(document.getElementById('rescheduleModal'));
        
        // Show current appointment info
        const currentInfo = document.getElementById('currentAppointmentInfo');
        if (currentInfo) {
            currentInfo.innerHTML = `
                <div class="d-flex align-items-center">
                    <img src="${appointment.doctorImage}" alt="${appointment.doctorName}" 
                         class="rounded-circle me-3" width="40" height="40"
                         onerror="this.src='../assets/images/default-doctor.svg'">
                    <div>
                        <div class="fw-medium">${appointment.doctorName}</div>
                        <div class="text-muted">${appointment.doctorSpecialty}</div>
                        <div class="text-muted">
                            <i class="bi bi-calendar me-1"></i>${this.formatDate(new Date(appointment.date))} 
                            <i class="bi bi-clock me-1"></i>${appointment.time}
                        </div>
                    </div>
                </div>
            `;
        }

        // Render reschedule calendar (simplified version)
        const calendarContainer = document.getElementById('rescheduleCalendar');
        if (calendarContainer) {
            calendarContainer.innerHTML = `
                <div class="alert alert-info">
                    <i class="bi bi-info-circle me-2"></i>
                    <strong>Reschedule Feature</strong><br>
                    This feature would show available time slots for the same doctor. 
                    For this demo, you can select a new date and time.
                </div>
                <div class="mb-3">
                    <label for="newDate" class="form-label">New Date</label>
                    <input type="date" class="form-control" id="newDate" min="${new Date().toISOString().split('T')[0]}">
                </div>
                <div class="mb-3">
                    <label for="newTime" class="form-label">New Time</label>
                    <select class="form-select" id="newTime">
                        <option value="">Select time...</option>
                        <option value="09:00">09:00 AM</option>
                        <option value="09:30">09:30 AM</option>
                        <option value="10:00">10:00 AM</option>
                        <option value="10:30">10:30 AM</option>
                        <option value="11:00">11:00 AM</option>
                        <option value="11:30">11:30 AM</option>
                        <option value="14:00">02:00 PM</option>
                        <option value="14:30">02:30 PM</option>
                        <option value="15:00">03:00 PM</option>
                        <option value="15:30">03:30 PM</option>
                        <option value="16:00">04:00 PM</option>
                        <option value="16:30">04:30 PM</option>
                    </select>
                </div>
            `;

            // Enable confirm button when both date and time are selected
            const newDate = document.getElementById('newDate');
            const newTime = document.getElementById('newTime');
            const confirmBtn = document.getElementById('confirmReschedule');

            const checkSelection = () => {
                if (newDate.value && newTime.value) {
                    confirmBtn.disabled = false;
                } else {
                    confirmBtn.disabled = true;
                }
            };

            newDate.addEventListener('change', checkSelection);
            newTime.addEventListener('change', checkSelection);
        }

        modal.show();
    }

    confirmReschedule() {
        if (!this.selectedAppointment) return;

        const newDate = document.getElementById('newDate').value;
        const newTime = document.getElementById('newTime').value;

        if (!newDate || !newTime) {
            showToast('Please select both date and time', 'warning');
            return;
        }

        // Update appointment
        const appointmentIndex = this.appointments.findIndex(apt => apt.id === this.selectedAppointment.id);
        if (appointmentIndex !== -1) {
            this.appointments[appointmentIndex].date = newDate;
            this.appointments[appointmentIndex].time = newTime;
            this.appointments[appointmentIndex].rescheduledAt = new Date().toISOString();

            // Save to storage
            const allAppointments = StorageUtils.getAppointments();
            const globalIndex = allAppointments.findIndex(apt => apt.id === this.selectedAppointment.id);
            if (globalIndex !== -1) {
                allAppointments[globalIndex] = this.appointments[appointmentIndex];
                StorageUtils.saveAppointments(allAppointments);
            }

            // Update filtered appointments
            this.applyFilters();

            // Close modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('rescheduleModal'));
            modal.hide();

            showToast('Appointment rescheduled successfully', 'success');
        }
    }

    joinVideoCall(appointmentId) {
        const appointment = this.appointments.find(apt => apt.id === appointmentId);
        if (!appointment) {
            showToast('Appointment not found', 'error');
            return;
        }

        if (appointment.type !== 'telemedicine') {
            showToast('This is not a telemedicine appointment', 'warning');
            return;
        }

        if (appointment.status !== 'scheduled') {
            showToast('This appointment is not scheduled', 'warning');
            return;
        }

        // Check timing restrictions
        const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
        const now = new Date();
        const timeDiff = appointmentDateTime.getTime() - now.getTime();
        const minutesDiff = Math.floor(timeDiff / (1000 * 60));

        // Allow joining 15 minutes before and up to 30 minutes after appointment time
        if (minutesDiff > 15) {
            const waitTime = minutesDiff - 15;
            showToast(`Video call will be available ${waitTime} minutes before your appointment time`, 'info');
            return;
        }

        if (minutesDiff < -30) {
            showToast('This video call session has expired', 'warning');
            return;
        }

        // Store appointment data for the video call session
        sessionStorage.setItem('currentAppointment', JSON.stringify(appointment));
        
        // Navigate to telemedicine page with meeting ID
        const meetingUrl = appointment.meetingLink || `telemedicine.html?meeting=${appointment.meetingId}`;
        window.location.href = meetingUrl;
    }

    canJoinVideoCall(appointment) {
        if (appointment.type !== 'telemedicine' || appointment.status !== 'scheduled') {
            return false;
        }

        const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
        const now = new Date();
        const timeDiff = appointmentDateTime.getTime() - now.getTime();
        const minutesDiff = Math.floor(timeDiff / (1000 * 60));

        // Allow joining 15 minutes before and up to 30 minutes after appointment time
        return minutesDiff <= 15 && minutesDiff >= -30;
    }

    getVideoCallStatus(appointment) {
        if (appointment.type !== 'telemedicine') {
            return 'Not a video call';
        }

        const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
        const now = new Date();
        const timeDiff = appointmentDateTime.getTime() - now.getTime();
        const minutesDiff = Math.floor(timeDiff / (1000 * 60));

        if (minutesDiff > 15) {
            const waitTime = minutesDiff - 15;
            return `Available in ${waitTime} min`;
        } else if (minutesDiff < -30) {
            return 'Session expired';
        } else {
            return 'Ready to join';
        }
    }

    canCancelAppointment(appointment) {
        if (appointment.status !== 'scheduled') return false;
        
        const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
        const now = new Date();
        const timeDiff = appointmentDateTime.getTime() - now.getTime();
        const hoursDiff = timeDiff / (1000 * 60 * 60);
        
        return hoursDiff >= 24;
    }

    canRescheduleAppointment(appointment) {
        if (appointment.status !== 'scheduled') return false;
        
        const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
        const now = new Date();
        const timeDiff = appointmentDateTime.getTime() - now.getTime();
        const hoursDiff = timeDiff / (1000 * 60 * 60);
        
        return hoursDiff >= 24;
    }

    getStatusBadge(status) {
        const badges = {
            'scheduled': '<span class="badge bg-success">Scheduled</span>',
            'completed': '<span class="badge bg-primary">Completed</span>',
            'cancelled': '<span class="badge bg-danger">Cancelled</span>',
            'no-show': '<span class="badge bg-warning">No Show</span>'
        };
        return badges[status] || '<span class="badge bg-secondary">Unknown</span>';
    }

    getTypeBadge(type) {
        const badges = {
            'in-person': '<span class="badge bg-info"><i class="bi bi-hospital me-1"></i>In-Person</span>',
            'telemedicine': '<span class="badge bg-success"><i class="bi bi-camera-video me-1"></i>Telemedicine</span>'
        };
        return badges[type] || '<span class="badge bg-secondary">Unknown</span>';
    }

    formatDate(date) {
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    formatDateTime(date) {
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        });
    }

    clearFilters() {
        this.filters = {
            search: '',
            status: '',
            type: '',
            dateRange: ''
        };

        // Reset form elements
        const searchInput = document.getElementById('searchAppointments');
        const statusFilter = document.getElementById('statusFilter');
        const typeFilter = document.getElementById('typeFilter');
        const dateFilter = document.getElementById('dateFilter');

        if (searchInput) searchInput.value = '';
        if (statusFilter) statusFilter.value = '';
        if (typeFilter) typeFilter.value = '';
        if (dateFilter) dateFilter.value = '';

        this.applyFilters();
    }

    updateResultsCount() {
        const resultsCount = document.getElementById('resultsCount');
        if (resultsCount) {
            const count = this.filteredAppointments.length;
            resultsCount.textContent = `Showing ${count} appointment${count !== 1 ? 's' : ''}`;
        }
    }

    exportAppointments() {
        if (this.filteredAppointments.length === 0) {
            showToast('No appointments to export', 'warning');
            return;
        }

        // Create CSV content
        const headers = ['Date', 'Time', 'Doctor', 'Specialty', 'Type', 'Status', 'Reason', 'Confirmation'];
        const csvContent = [
            headers.join(','),
            ...this.filteredAppointments.map(apt => [
                apt.date,
                apt.time,
                `"${apt.doctorName}"`,
                `"${apt.doctorSpecialty}"`,
                apt.type,
                apt.status,
                `"${apt.reason.replace(/"/g, '""')}"`,
                apt.confirmationNumber
            ].join(','))
        ].join('\n');

        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `appointments-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

        showToast('Appointments exported successfully', 'success');
    }
}

// Initialize appointment management when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('appointmentsContainer')) {
        window.appointmentManager = new AppointmentManagement();
    }
});on>
                    </select>
                </div>
            `;

            // Enable confirm button when both date and time are selected
            const newDate = document.getElementById('newDate');
            const newTime = document.getElementById('newTime');
            const confirmBtn = document.getElementById('confirmReschedule');

            const checkSelection = () => {
                if (newDate.value && newTime.value) {
                    confirmBtn.disabled = false;
                } else {
                    confirmBtn.disabled = true;
                }
            };

            newDate.addEventListener('change', checkSelection);
            newTime.addEventListener('change', checkSelection);
        }

        modal.show();
    }

    joinVideoCall(appointmentId) {
        const appointment = this.appointments.find(apt => apt.id === appointmentId);
        if (!appointment) {
            showToast('Appointment not found', 'error');
            return;
        }

        if (appointment.type !== 'telemedicine') {
            showToast('This is not a telemedicine appointment', 'warning');
            return;
        }

        if (appointment.status !== 'scheduled') {
            showToast('This appointment is not scheduled', 'warning');
            return;
        }

        // Check timing restrictions
        const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
        const now = new Date();
        const timeDiff = appointmentDateTime.getTime() - now.getTime();
        const minutesDiff = Math.floor(timeDiff / (1000 * 60));

        // Allow joining 15 minutes before and up to 30 minutes after appointment time
        if (minutesDiff > 15) {
            const waitTime = minutesDiff - 15;
            showToast(`Video call will be available ${waitTime} minutes before your appointment time`, 'info');
            return;
        }

        if (minutesDiff < -30) {
            showToast('This video call session has expired', 'warning');
            return;
        }

        // Store appointment data for the video call session
        sessionStorage.setItem('currentAppointment', JSON.stringify(appointment));
        
        // Navigate to telemedicine page with meeting ID
        const meetingUrl = appointment.meetingLink || `telemedicine.html?meeting=${appointment.meetingId}`;
        window.location.href = meetingUrl;
    }

    canJoinVideoCall(appointment) {
        if (appointment.type !== 'telemedicine' || appointment.status !== 'scheduled') {
            return false;
        }

        const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
        const now = new Date();
        const timeDiff = appointmentDateTime.getTime() - now.getTime();
        const minutesDiff = Math.floor(timeDiff / (1000 * 60));

        // Allow joining 15 minutes before and up to 30 minutes after appointment time
        return minutesDiff <= 15 && minutesDiff >= -30;
    }

    getVideoCallStatus(appointment) {
        if (appointment.type !== 'telemedicine') {
            return 'Not a video call';
        }

        const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
        const now = new Date();
        const timeDiff = appointmentDateTime.getTime() - now.getTime();
        const minutesDiff = Math.floor(timeDiff / (1000 * 60));

        if (minutesDiff > 15) {
            const waitTime = minutesDiff - 15;
            return `Available in ${waitTime} min`;
        } else if (minutesDiff < -30) {
            return 'Session expired';
        } else {
            return 'Ready to join';
        }
    }

    canCancelAppointment(appointment) {
        if (appointment.status !== 'scheduled') return false;
        
        const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
        const now = new Date();
        const timeDiff = appointmentDateTime.getTime() - now.getTime();
        const hoursDiff = timeDiff / (1000 * 60 * 60);
        
        return hoursDiff >= 24;
    }

    canRescheduleAppointment(appointment) {
        if (appointment.status !== 'scheduled') return false;
        
        const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
        const now = new Date();
        const timeDiff = appointmentDateTime.getTime() - now.getTime();
        const hoursDiff = timeDiff / (1000 * 60 * 60);
        
        return hoursDiff >= 24;
    }

    getStatusBadge(status) {
        const badges = {
            'scheduled': '<span class="badge bg-success">Scheduled</span>',
            'completed': '<span class="badge bg-primary">Completed</span>',
            'cancelled': '<span class="badge bg-danger">Cancelled</span>',
            'no-show': '<span class="badge bg-warning">No Show</span>'
        };
        return badges[status] || '<span class="badge bg-secondary">Unknown</span>';
    }

    getTypeBadge(type) {
        const badges = {
            'in-person': '<span class="badge bg-info"><i class="bi bi-hospital me-1"></i>In-Person</span>',
            'telemedicine': '<span class="badge bg-success"><i class="bi bi-camera-video me-1"></i>Telemedicine</span>'
        };
        return badges[type] || '<span class="badge bg-secondary">Unknown</span>';
    }

    formatDate(date) {
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    formatDateTime(date) {
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        });
    }

    clearFilters() {
        this.filters = {
            search: '',
            status: '',
            type: '',
            dateRange: ''
        };

        // Reset form elements
        const searchInput = document.getElementById('searchAppointments');
        const statusFilter = document.getElementById('statusFilter');
        const typeFilter = document.getElementById('typeFilter');
        const dateFilter = document.getElementById('dateFilter');

        if (searchInput) searchInput.value = '';
        if (statusFilter) statusFilter.value = '';
        if (typeFilter) typeFilter.value = '';
        if (dateFilter) dateFilter.value = '';

        this.applyFilters();
    }

    updateResultsCount() {
        const resultsCount = document.getElementById('resultsCount');
        if (resultsCount) {
            const count = this.filteredAppointments.length;
            resultsCount.textContent = `Showing ${count} appointment${count !== 1 ? 's' : ''}`;
        }
    }

    exportAppointments() {
        if (this.filteredAppointments.length === 0) {
            showToast('No appointments to export', 'warning');
            return;
        }

        // Create CSV content
        const headers = ['Date', 'Time', 'Doctor', 'Specialty', 'Type', 'Status', 'Reason', 'Confirmation'];
        const csvContent = [
            headers.join(','),
            ...this.filteredAppointments.map(apt => [
                apt.date,
                apt.time,
                `"${apt.doctorName}"`,
                `"${apt.doctorSpecialty}"`,
                apt.type,
                apt.status,
                `"${apt.reason.replace(/"/g, '""')}"`,
                apt.confirmationNumber
            ].join(','))
        ].join('\n');

        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `appointments-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

        showToast('Appointments exported successfully', 'success');
            };

            newDate.addEventListener('change', checkSelection);
            newTime.addEventListener('change', checkSelection);
        }

        modal.show();
    }

    confirmReschedule() {
        if (!this.selectedAppointment) return;

        const newDate = document.getElementById('newDate').value;
        const newTime = document.getElementById('newTime').value;

        if (!newDate || !newTime) {
            showToast('Please select both date and time', 'error');
            return;
        }

        // Update appointment
        const appointmentIndex = this.appointments.findIndex(apt => apt.id === this.selectedAppointment.id);
        if (appointmentIndex !== -1) {
            this.appointments[appointmentIndex].date = newDate;
            this.appointments[appointmentIndex].time = newTime;
            this.appointments[appointmentIndex].rescheduledAt = new Date().toISOString();

            // Save to storage
            const allAppointments = StorageUtils.getAppointments();
            const globalIndex = allAppointments.findIndex(apt => apt.id === this.selectedAppointment.id);
            if (globalIndex !== -1) {
                allAppointments[globalIndex] = this.appointments[appointmentIndex];
                StorageUtils.saveAppointments(allAppointments);
            }

            // Update filtered appointments
            this.applyFilters();

            // Close modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('rescheduleModal'));
            modal.hide();

            showToast('Appointment rescheduled successfully', 'success');
        }
    }

    joinVideoCall(appointmentId) {
        const appointment = this.appointments.find(apt => apt.id === appointmentId);
        if (!appointment) return;

        if (appointment.type !== 'telemedicine') {
            showToast('This is not a telemedicine appointment', 'error');
            return;
        }

        // Check if appointment is today or within 15 minutes
        const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
        const now = new Date();
        const timeDiff = appointmentDateTime - now;
        const fifteenMinutes = 15 * 60 * 1000;

        if (timeDiff > fifteenMinutes) {
            showToast('Video call will be available 15 minutes before your appointment', 'info');
            return;
        }

        // Redirect to telemedicine page with appointment ID
        window.location.href = `telemedicine.html?appointment=${appointmentId}`;
    }

    canCancelAppointment(appointment) {
        if (appointment.status !== 'scheduled') return false;

        const appointmentDateTime = new Date(`${appointment.date} ${appointment.time}`);
        const now = new Date();
        const timeDiff = appointmentDateTime - now;
        const twentyFourHours = 24 * 60 * 60 * 1000;

        return timeDiff > twentyFourHours;
    }

    canRescheduleAppointment(appointment) {
        return appointment.status === 'scheduled' && this.canCancelAppointment(appointment);
    }

    getStatusBadge(status) {
        const badges = {
            'scheduled': '<span class="badge bg-success">Scheduled</span>',
            'completed': '<span class="badge bg-primary">Completed</span>',
            'cancelled': '<span class="badge bg-danger">Cancelled</span>',
            'no-show': '<span class="badge bg-warning">No Show</span>'
        };
        return badges[status] || '<span class="badge bg-secondary">Unknown</span>';
    }

    getTypeBadge(type) {
        const badges = {
            'in-person': '<span class="badge bg-light text-dark"><i class="bi bi-hospital me-1"></i>In-Person</span>',
            'telemedicine': '<span class="badge bg-info"><i class="bi bi-camera-video me-1"></i>Telemedicine</span>'
        };
        return badges[type] || '<span class="badge bg-secondary">Unknown</span>';
    }

    clearFilters() {
        // Reset filter inputs
        document.getElementById('searchAppointments').value = '';
        document.getElementById('statusFilter').value = '';
        document.getElementById('typeFilter').value = '';
        document.getElementById('dateFilter').value = '';

        // Reset filter state
        this.filters = {
            search: '',
            status: '',
            type: '',
            dateRange: ''
        };

        // Apply filters
        this.applyFilters();
    }

    updateResultsCount() {
        const resultsCount = document.getElementById('resultsCount');
        if (resultsCount) {
            const count = this.filteredAppointments.length;
            const total = this.appointments.length;
            resultsCount.textContent = `Showing ${count} of ${total} appointments`;
        }
    }

    exportAppointments() {
        if (this.filteredAppointments.length === 0) {
            showToast('No appointments to export', 'warning');
            return;
        }

        // Create CSV content
        const headers = ['Date', 'Time', 'Doctor', 'Specialty', 'Type', 'Status', 'Reason', 'Location', 'Confirmation'];
        const csvContent = [
            headers.join(','),
            ...this.filteredAppointments.map(apt => [
                apt.date,
                apt.time,
                `"${apt.doctorName}"`,
                `"${apt.doctorSpecialty}"`,
                apt.type,
                apt.status,
                `"${apt.reason}"`,
                `"${apt.doctorLocation}"`,
                apt.confirmationNumber
            ].join(','))
        ].join('\n');

        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `appointments_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

        showToast('Appointments exported successfully', 'success');
    }

    formatDate(date) {
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    formatDateTime(date) {
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        });
    }
}

// Initialize appointment management when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('appointmentsContainer')) {
        window.appointmentManager = new AppointmentManagement();
    }
});