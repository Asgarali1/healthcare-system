/**
 * Appointment management functionality
 * Handles appointment booking, calendar interface, and availability checking
 */

class AppointmentManager {
    constructor() {
        this.appointments = [];
        this.selectedDoctor = null;
        this.selectedDate = null;
        this.selectedTime = null;
        this.currentMonth = new Date().getMonth();
        this.currentYear = new Date().getFullYear();
        
        this.init();
    }

    init() {
        this.loadAppointments();
        this.loadSelectedDoctor();
        this.setupEventListeners();
        this.renderBookingInterface();
    }

    loadAppointments() {
        this.appointments = StorageUtils.getAppointments();
    }

    loadSelectedDoctor() {
        const selectedDoctorId = localStorage.getItem('selectedDoctorId');
        if (selectedDoctorId) {
            // Get doctor data from available doctors
            const doctors = this.getDoctors();
            this.selectedDoctor = doctors.find(d => d.id === selectedDoctorId);
            
            // Clear the selection after loading
            localStorage.removeItem('selectedDoctorId');
        }
    }

    setupEventListeners() {
        // Calendar navigation
        const prevMonth = document.getElementById('prevMonth');
        const nextMonth = document.getElementById('nextMonth');
        
        if (prevMonth) {
            prevMonth.addEventListener('click', () => this.navigateMonth(-1));
        }
        
        if (nextMonth) {
            nextMonth.addEventListener('click', () => this.navigateMonth(1));
        }

        // Doctor selection
        const doctorSelect = document.getElementById('doctorSelect');
        if (doctorSelect) {
            doctorSelect.addEventListener('change', (e) => {
                this.selectDoctor(e.target.value);
            });
        }

        // Appointment form submission
        const appointmentForm = document.getElementById('appointmentForm');
        if (appointmentForm) {
            appointmentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.bookAppointment();
            });
        }

        // Time slot selection
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('time-slot')) {
                this.selectTimeSlot(e.target);
            }
        });

        // Date selection
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('calendar-day') && !e.target.classList.contains('disabled')) {
                this.selectDate(e.target);
            }
        });
    }

    renderBookingInterface() {
        const container = document.getElementById('appointmentBookingContainer');
        if (!container) return;

        container.innerHTML = `
            <div class="row">
                <div class="col-lg-8">
                    <div class="card shadow-sm">
                        <div class="card-header">
                            <h5 class="mb-0">
                                <i class="bi bi-calendar-plus me-2"></i>
                                Book New Appointment
                            </h5>
                        </div>
                        <div class="card-body">
                            ${this.renderDoctorSelection()}
                            ${this.renderCalendar()}
                            ${this.renderTimeSlots()}
                        </div>
                    </div>
                </div>
                <div class="col-lg-4">
                    <div class="card shadow-sm">
                        <div class="card-header">
                            <h5 class="mb-0">
                                <i class="bi bi-info-circle me-2"></i>
                                Appointment Summary
                            </h5>
                        </div>
                        <div class="card-body">
                            ${this.renderAppointmentSummary()}
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.renderCalendarDays();
        this.updateTimeSlots();
    }

    renderDoctorSelection() {
        const doctors = this.getDoctors();
        
        return `
            <div class="mb-4">
                <label for="doctorSelect" class="form-label">
                    <i class="bi bi-person-badge me-1"></i>
                    Select Doctor
                </label>
                <select class="form-select" id="doctorSelect" required>
                    <option value="">Choose a doctor...</option>
                    ${doctors.map(doctor => `
                        <option value="${doctor.id}" ${this.selectedDoctor && this.selectedDoctor.id === doctor.id ? 'selected' : ''}>
                            ${doctor.name} - ${doctor.specialtyDisplay}
                        </option>
                    `).join('')}
                </select>
                ${this.selectedDoctor ? `
                    <div class="mt-2 p-3 bg-light rounded">
                        <div class="d-flex align-items-center">
                            <img src="${this.selectedDoctor.image}" alt="${this.selectedDoctor.name}" 
                                 class="rounded-circle me-3" width="50" height="50"
                                 onerror="this.src='../assets/images/default-doctor.svg'">
                            <div>
                                <h6 class="mb-1">${this.selectedDoctor.name}</h6>
                                <p class="text-muted mb-1">${this.selectedDoctor.specialtyDisplay}</p>
                                <small class="text-success">
                                    <i class="bi bi-geo-alt me-1"></i>
                                    ${this.selectedDoctor.locationDisplay}
                                </small>
                            </div>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderCalendar() {
        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];

        return `
            <div class="mb-4">
                <label class="form-label">
                    <i class="bi bi-calendar me-1"></i>
                    Select Date
                </label>
                <div class="calendar-container">
                    <div class="calendar-header d-flex justify-content-between align-items-center mb-3">
                        <button type="button" class="btn btn-outline-primary btn-sm" id="prevMonth">
                            <i class="bi bi-chevron-left"></i>
                        </button>
                        <h6 class="mb-0">${monthNames[this.currentMonth]} ${this.currentYear}</h6>
                        <button type="button" class="btn btn-outline-primary btn-sm" id="nextMonth">
                            <i class="bi bi-chevron-right"></i>
                        </button>
                    </div>
                    <div class="calendar-grid">
                        <div class="calendar-weekdays">
                            <div class="weekday">Sun</div>
                            <div class="weekday">Mon</div>
                            <div class="weekday">Tue</div>
                            <div class="weekday">Wed</div>
                            <div class="weekday">Thu</div>
                            <div class="weekday">Fri</div>
                            <div class="weekday">Sat</div>
                        </div>
                        <div class="calendar-days" id="calendarDays">
                            <!-- Calendar days will be rendered here -->
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderTimeSlots() {
        return `
            <div class="mb-4">
                <label class="form-label">
                    <i class="bi bi-clock me-1"></i>
                    Select Time
                </label>
                <div id="timeSlotsContainer">
                    <div class="text-muted text-center py-3">
                        <i class="bi bi-calendar-x fs-1 d-block mb-2"></i>
                        Please select a doctor and date first
                    </div>
                </div>
            </div>
        `;
    }

    renderAppointmentSummary() {
        if (!this.selectedDoctor || !this.selectedDate || !this.selectedTime) {
            return `
                <div class="text-center text-muted">
                    <i class="bi bi-calendar-check fs-1 d-block mb-3"></i>
                    <p>Select doctor, date, and time to see appointment summary</p>
                </div>
            `;
        }

        return `
            <div class="appointment-summary">
                <div class="mb-3">
                    <h6>Doctor</h6>
                    <div class="d-flex align-items-center">
                        <img src="${this.selectedDoctor.image}" alt="${this.selectedDoctor.name}" 
                             class="rounded-circle me-2" width="40" height="40"
                             onerror="this.src='../assets/images/default-doctor.svg'">
                        <div>
                            <div class="fw-medium">${this.selectedDoctor.name}</div>
                            <small class="text-muted">${this.selectedDoctor.specialtyDisplay}</small>
                        </div>
                    </div>
                </div>
                
                <div class="mb-3">
                    <h6>Date & Time</h6>
                    <div class="d-flex align-items-center">
                        <i class="bi bi-calendar me-2 text-primary"></i>
                        <span>${this.formatDate(this.selectedDate)}</span>
                    </div>
                    <div class="d-flex align-items-center mt-1">
                        <i class="bi bi-clock me-2 text-primary"></i>
                        <span>${this.selectedTime}</span>
                    </div>
                </div>
                
                <div class="mb-3">
                    <h6>Location</h6>
                    <div class="d-flex align-items-center">
                        <i class="bi bi-geo-alt me-2 text-primary"></i>
                        <span>${this.selectedDoctor.locationDisplay}</span>
                    </div>
                </div>
                
                <form id="appointmentForm">
                    <div class="mb-3">
                        <label for="appointmentReason" class="form-label">Reason for Visit</label>
                        <textarea class="form-control" id="appointmentReason" rows="3" 
                                  placeholder="Please describe your symptoms or reason for the appointment" required></textarea>
                    </div>
                    
                    <div class="mb-3">
                        <label for="appointmentType" class="form-label">Appointment Type</label>
                        <select class="form-select" id="appointmentType" required>
                            <option value="">Select type...</option>
                            <option value="consultation">Consultation</option>
                            <option value="follow-up">Follow-up</option>
                            <option value="check-up">Regular Check-up</option>
                            <option value="emergency">Emergency</option>
                        </select>
                    </div>
                    
                    <div class="mb-3">
                        <label class="form-label">Consultation Type</label>
                        <div class="form-check">
                            <input class="form-check-input" type="radio" name="consultationType" id="inPersonOption" value="in-person" checked>
                            <label class="form-check-label" for="inPersonOption">
                                <i class="bi bi-hospital me-1"></i>
                                In-Person Visit
                            </label>
                        </div>
                        <div class="form-check">
                            <input class="form-check-input" type="radio" name="consultationType" id="telemedicineOption" value="telemedicine">
                            <label class="form-check-label" for="telemedicineOption">
                                <i class="bi bi-camera-video me-1"></i>
                                Telemedicine (Video Consultation)
                            </label>
                        </div>
                        <small class="text-muted">Video consultations are available for follow-ups and non-emergency consultations</small>
                    </div>
                    
                    <button type="submit" class="btn btn-primary w-100">
                        <i class="bi bi-check-lg me-1"></i>
                        Confirm Appointment
                    </button>
                </form>
            </div>
        `;
    }

    renderCalendarDays() {
        const calendarDays = document.getElementById('calendarDays');
        if (!calendarDays) return;

        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const today = new Date();
        
        let daysHTML = '';
        
        // Add empty cells for days before the first day of the month
        for (let i = 0; i < firstDay.getDay(); i++) {
            daysHTML += '<div class="calendar-day empty"></div>';
        }
        
        // Add days of the month
        for (let day = 1; day <= lastDay.getDate(); day++) {
            const currentDate = new Date(this.currentYear, this.currentMonth, day);
            const isPast = currentDate < today.setHours(0, 0, 0, 0);
            const isSelected = this.selectedDate && 
                              this.selectedDate.getDate() === day && 
                              this.selectedDate.getMonth() === this.currentMonth &&
                              this.selectedDate.getFullYear() === this.currentYear;
            const isAvailable = this.isDayAvailable(currentDate);
            
            let classes = 'calendar-day';
            if (isPast) classes += ' disabled';
            if (isSelected) classes += ' selected';
            if (!isAvailable && !isPast) classes += ' unavailable';
            
            daysHTML += `
                <div class="${classes}" data-date="${this.currentYear}-${(this.currentMonth + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}">
                    ${day}
                </div>
            `;
        }
        
        calendarDays.innerHTML = daysHTML;
    }

    navigateMonth(direction) {
        this.currentMonth += direction;
        
        if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        } else if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        }
        
        this.renderBookingInterface();
    }

    selectDoctor(doctorId) {
        if (!doctorId) {
            this.selectedDoctor = null;
        } else {
            const doctors = this.getDoctors();
            this.selectedDoctor = doctors.find(d => d.id === doctorId);
        }
        
        this.selectedDate = null;
        this.selectedTime = null;
        this.renderBookingInterface();
    }

    selectDate(dateElement) {
        // Remove previous selection
        document.querySelectorAll('.calendar-day.selected').forEach(day => {
            day.classList.remove('selected');
        });
        
        // Add selection to clicked date
        dateElement.classList.add('selected');
        
        // Store selected date
        const dateStr = dateElement.dataset.date;
        this.selectedDate = new Date(dateStr);
        this.selectedTime = null;
        
        this.updateTimeSlots();
        this.updateAppointmentSummary();
    }

    selectTimeSlot(timeSlotElement) {
        // Remove previous selection
        document.querySelectorAll('.time-slot.selected').forEach(slot => {
            slot.classList.remove('selected');
        });
        
        // Add selection to clicked time slot
        timeSlotElement.classList.add('selected');
        
        // Store selected time
        this.selectedTime = timeSlotElement.dataset.time;
        
        this.updateAppointmentSummary();
    }

    updateTimeSlots() {
        const container = document.getElementById('timeSlotsContainer');
        if (!container || !this.selectedDoctor || !this.selectedDate) return;

        const timeSlots = this.generateTimeSlots();
        
        if (timeSlots.length === 0) {
            container.innerHTML = `
                <div class="text-center text-muted py-3">
                    <i class="bi bi-calendar-x fs-1 d-block mb-2"></i>
                    <p>No available time slots for this date</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="time-slots-grid">
                ${timeSlots.map(slot => `
                    <button type="button" class="time-slot ${slot.available ? '' : 'disabled'}" 
                            data-time="${slot.time}" ${!slot.available ? 'disabled' : ''}>
                        ${slot.time}
                    </button>
                `).join('')}
            </div>
        `;
    }

    updateAppointmentSummary() {
        const summaryContainer = document.querySelector('.card-body');
        if (summaryContainer && summaryContainer.closest('.col-lg-4')) {
            const summaryCard = summaryContainer.closest('.col-lg-4').querySelector('.card-body');
            if (summaryCard) {
                summaryCard.innerHTML = this.renderAppointmentSummary();
                
                // Re-attach form event listener
                const appointmentForm = document.getElementById('appointmentForm');
                if (appointmentForm) {
                    appointmentForm.addEventListener('submit', (e) => {
                        e.preventDefault();
                        this.bookAppointment();
                    });
                }
            }
        }
    }

    generateTimeSlots() {
        if (!this.selectedDoctor || !this.selectedDate) return [];

        const dayName = this.selectedDate.toLocaleDateString('en-US', { weekday: 'lowercase' });
        const availability = this.selectedDoctor.availability[dayName];
        
        if (!availability) return [];

        const [startTime, endTime] = availability;
        const slots = [];
        
        // Generate 30-minute slots
        let currentTime = this.parseTime(startTime);
        const endTimeMinutes = this.parseTime(endTime);
        
        while (currentTime < endTimeMinutes) {
            const timeStr = this.formatTime(currentTime);
            const isAvailable = this.isTimeSlotAvailable(this.selectedDate, timeStr);
            
            slots.push({
                time: timeStr,
                available: isAvailable
            });
            
            currentTime += 30; // 30-minute intervals
        }
        
        return slots;
    }

    parseTime(timeStr) {
        const [hours, minutes] = timeStr.split(':').map(Number);
        return hours * 60 + minutes;
    }

    formatTime(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    }

    isDayAvailable(date) {
        if (!this.selectedDoctor) return false;
        
        const dayName = date.toLocaleDateString('en-US', { weekday: 'lowercase' });
        return this.selectedDoctor.availability[dayName] !== undefined;
    }

    isTimeSlotAvailable(date, time) {
        const dateStr = date.toISOString().split('T')[0];
        
        // Check if slot is already booked
        const existingAppointment = this.appointments.find(apt => 
            apt.doctorId === this.selectedDoctor.id &&
            apt.date === dateStr &&
            apt.time === time &&
            apt.status !== 'cancelled'
        );
        
        return !existingAppointment;
    }

    bookAppointment() {
        const currentUser = authManager.getCurrentUser();
        if (!currentUser) {
            showToast('Please log in to book an appointment', 'error');
            // Redirect to login page
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
            return;
        }

        if (!this.selectedDoctor || !this.selectedDate || !this.selectedTime) {
            showToast('Please select doctor, date, and time', 'error');
            return;
        }

        const reason = document.getElementById('appointmentReason').value.trim();
        const type = document.getElementById('appointmentType').value;
        const consultationType = document.querySelector('input[name="consultationType"]:checked').value;

        if (!reason || !type) {
            showToast('Please fill in all required fields', 'error');
            return;
        }

        // Show loading state
        const submitBtn = document.querySelector('#appointmentForm button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="bi bi-hourglass-split me-1"></i>Booking...';

        // Simulate API call delay
        setTimeout(() => {
            // Check if slot is still available
            if (!this.isTimeSlotAvailable(this.selectedDate, this.selectedTime)) {
                showToast('This time slot is no longer available', 'error');
                this.updateTimeSlots();
                
                // Reset button
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
                return;
            }

            // Create appointment
            const appointment = {
                id: 'apt_' + Date.now(),
                patientId: currentUser.id,
                patientName: `${currentUser.firstName} ${currentUser.lastName}`,
                patientEmail: currentUser.email,
                patientPhone: currentUser.phone || '',
                doctorId: this.selectedDoctor.id,
                doctorName: this.selectedDoctor.name,
                doctorSpecialty: this.selectedDoctor.specialtyDisplay,
                doctorLocation: this.selectedDoctor.locationDisplay,
                doctorImage: this.selectedDoctor.image,
                date: this.selectedDate.toISOString().split('T')[0],
                time: this.selectedTime,
                type: consultationType,
                appointmentType: type,
                reason: reason,
                status: 'scheduled',
                createdAt: new Date().toISOString(),
                notes: '',
                confirmationNumber: this.generateConfirmationNumber(),
                // Telemedicine specific fields
                meetingLink: consultationType === 'telemedicine' ? this.generateMeetingLink() : null,
                meetingId: consultationType === 'telemedicine' ? this.generateMeetingId() : null,
                canJoinCall: false, // Will be enabled 15 minutes before appointment
                sessionSummary: null,
                sessionNotes: ''
            };

            // Save appointment
            this.appointments.push(appointment);
            StorageUtils.saveAppointments(this.appointments);

            // Show confirmation modal
            this.showConfirmationModal(appointment);

            // Reset button
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;

        }, 1500); // Simulate network delay
    }

    generateConfirmationNumber() {
        const prefix = 'HC';
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `${prefix}${timestamp}${random}`;
    }

    generateMeetingLink() {
        const meetingId = this.generateMeetingId();
        return `${window.location.origin}/healthcare-system/pages/telemedicine.html?meeting=${meetingId}`;
    }

    generateMeetingId() {
        const prefix = 'meet';
        const timestamp = Date.now().toString();
        const random = Math.random().toString(36).substring(2, 8);
        return `${prefix}-${timestamp}-${random}`;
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

    showConfirmationModal(appointment) {
        const modal = new bootstrap.Modal(document.getElementById('appointmentConfirmModal'));
        const detailsContainer = document.getElementById('appointmentDetails');
        
        if (detailsContainer) {
            detailsContainer.innerHTML = `
                <div class="card">
                    <div class="card-body">
                        <div class="row">
                            <div class="col-md-6">
                                <h6 class="text-primary">Confirmation Number</h6>
                                <p class="fw-bold">${appointment.confirmationNumber}</p>
                                
                                <h6 class="text-primary">Doctor</h6>
                                <div class="d-flex align-items-center mb-2">
                                    <img src="${appointment.doctorImage}" alt="${appointment.doctorName}" 
                                         class="rounded-circle me-2" width="30" height="30"
                                         onerror="this.src='../assets/images/default-doctor.svg'">
                                    <div>
                                        <div class="fw-medium">${appointment.doctorName}</div>
                                        <small class="text-muted">${appointment.doctorSpecialty}</small>
                                    </div>
                                </div>
                                
                                <h6 class="text-primary">Location</h6>
                                <p><i class="bi bi-geo-alt me-1"></i>${appointment.doctorLocation}</p>
                            </div>
                            <div class="col-md-6">
                                <h6 class="text-primary">Date & Time</h6>
                                <p><i class="bi bi-calendar me-1"></i>${this.formatDate(new Date(appointment.date))}</p>
                                <p><i class="bi bi-clock me-1"></i>${appointment.time}</p>
                                
                                <h6 class="text-primary">Type</h6>
                                <p>
                                    <i class="bi bi-${appointment.type === 'telemedicine' ? 'camera-video' : 'hospital'} me-1"></i>
                                    ${appointment.type === 'telemedicine' ? 'Telemedicine' : 'In-Person'} - ${appointment.appointmentType}
                                </p>
                                
                                <h6 class="text-primary">Status</h6>
                                <span class="badge bg-success">Scheduled</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
        
        modal.show();
        
        // Reset form after showing modal
        setTimeout(() => {
            this.resetBookingForm();
        }, 1000);
    }

    resetBookingForm() {
        this.selectedDoctor = null;
        this.selectedDate = null;
        this.selectedTime = null;
        
        // Reset form elements
        const doctorSelect = document.getElementById('doctorSelect');
        if (doctorSelect) doctorSelect.value = '';
        
        // Re-render the interface
        this.renderBookingInterface();
    }

    getDoctors() {
        // Get doctors from localStorage or use sample data
        const storedDoctors = StorageUtils.getDoctors();
        if (storedDoctors.length > 0) {
            return storedDoctors;
        }

        // Return sample doctors if none stored
        return [
            {
                id: 'dr001',
                name: 'Dr. Sarah Johnson',
                specialty: 'cardiology',
                specialtyDisplay: 'Cardiology',
                locationDisplay: 'Downtown Medical Center',
                image: '../assets/images/doctor-1.jpg',
                availability: {
                    monday: ['09:00', '17:00'],
                    tuesday: ['09:00', '17:00'],
                    wednesday: ['09:00', '17:00'],
                    thursday: ['09:00', '17:00'],
                    friday: ['09:00', '15:00']
                }
            },
            {
                id: 'dr002',
                name: 'Dr. Michael Chen',
                specialty: 'dermatology',
                specialtyDisplay: 'Dermatology',
                locationDisplay: 'Northside Clinic',
                image: '../assets/images/doctor-2.jpg',
                availability: {
                    monday: ['08:00', '16:00'],
                    tuesday: ['08:00', '16:00'],
                    wednesday: ['08:00', '16:00'],
                    thursday: ['08:00', '16:00'],
                    friday: ['08:00', '14:00']
                }
            },
            {
                id: 'dr003',
                name: 'Dr. Emily Rodriguez',
                specialty: 'pediatrics',
                specialtyDisplay: 'Pediatrics',
                locationDisplay: 'West End Hospital',
                image: '../assets/images/doctor-3.jpg',
                availability: {
                    monday: ['09:00', '18:00'],
                    tuesday: ['09:00', '18:00'],
                    wednesday: ['09:00', '18:00'],
                    thursday: ['09:00', '18:00'],
                    friday: ['09:00', '16:00']
                }
            }
        ];
    }

    formatDate(date) {
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
}

// Initialize appointment manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('appointmentBookingContainer')) {
        new AppointmentManager();
    }
});