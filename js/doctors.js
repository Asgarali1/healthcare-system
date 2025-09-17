/**
 * Doctor search and selection functionality
 * Handles doctor data, search, filtering, and profile display
 */

class DoctorManager {
    constructor() {
        this.doctors = [];
        this.filteredDoctors = [];
        this.currentView = 'grid';
        this.currentSort = 'rating';
        this.filters = {
            search: '',
            specialty: '',
            location: ''
        };

        this.init();
    }

    init() {
        this.loadSampleDoctors();
        this.setupEventListeners();
        this.displayDoctors();
    }

    loadSampleDoctors() {
        // Sample doctor data for demonstration
        this.doctors = [
            {
                id: 'dr001',
                name: 'Dr. Sarah Johnson',
                specialty: 'cardiology',
                specialtyDisplay: 'Cardiology',
                experience: 15,
                education: 'MD from Harvard Medical School',
                rating: 4.9,
                reviewCount: 127,
                location: 'downtown',
                locationDisplay: 'Downtown Medical Center',
                image: '../assets/images/doctor-1.jpg',
                bio: 'Dr. Johnson is a board-certified cardiologist with over 15 years of experience in treating heart conditions. She specializes in preventive cardiology and cardiac imaging.',
                availability: {
                    monday: ['09:00', '17:00'],
                    tuesday: ['09:00', '17:00'],
                    wednesday: ['09:00', '17:00'],
                    thursday: ['09:00', '17:00'],
                    friday: ['09:00', '15:00']
                },
                languages: ['English', 'Spanish'],
                insuranceAccepted: ['Blue Cross', 'Aetna', 'Cigna'],
                nextAvailable: '2024-02-15'
            },
            {
                id: 'dr002',
                name: 'Dr. Michael Chen',
                specialty: 'dermatology',
                specialtyDisplay: 'Dermatology',
                experience: 12,
                education: 'MD from Johns Hopkins University',
                rating: 4.8,
                reviewCount: 89,
                location: 'northside',
                locationDisplay: 'Northside Clinic',
                image: '../assets/images/doctor-2.jpg',
                bio: 'Dr. Chen is a dermatologist specializing in skin cancer detection and cosmetic dermatology. He has published numerous research papers on melanoma treatment.',
                availability: {
                    monday: ['08:00', '16:00'],
                    tuesday: ['08:00', '16:00'],
                    wednesday: ['08:00', '16:00'],
                    thursday: ['08:00', '16:00'],
                    friday: ['08:00', '14:00']
                },
                languages: ['English', 'Mandarin'],
                insuranceAccepted: ['Blue Cross', 'United Healthcare'],
                nextAvailable: '2024-02-12'
            },
            {
                id: 'dr003',
                name: 'Dr. Emily Rodriguez',
                specialty: 'pediatrics',
                specialtyDisplay: 'Pediatrics',
                experience: 8,
                education: 'MD from Stanford University',
                rating: 4.9,
                reviewCount: 156,
                location: 'westend',
                locationDisplay: 'West End Hospital',
                image: '../assets/images/doctor-3.jpg',
                bio: 'Dr. Rodriguez is a pediatrician who specializes in child development and adolescent medicine. She is known for her gentle approach with young patients.',
                availability: {
                    monday: ['09:00', '18:00'],
                    tuesday: ['09:00', '18:00'],
                    wednesday: ['09:00', '18:00'],
                    thursday: ['09:00', '18:00'],
                    friday: ['09:00', '16:00']
                },
                languages: ['English', 'Spanish'],
                insuranceAccepted: ['Blue Cross', 'Aetna', 'Medicaid'],
                nextAvailable: '2024-02-10'
            },
            {
                id: 'dr004',
                name: 'Dr. James Wilson',
                specialty: 'orthopedics',
                specialtyDisplay: 'Orthopedics',
                experience: 20,
                education: 'MD from Mayo Clinic College of Medicine',
                rating: 4.7,
                reviewCount: 203,
                location: 'eastside',
                locationDisplay: 'Eastside Medical Plaza',
                image: '../assets/images/doctor-4.jpg',
                bio: 'Dr. Wilson is an orthopedic surgeon specializing in sports medicine and joint replacement. He has treated professional athletes and weekend warriors alike.',
                availability: {
                    monday: ['07:00', '15:00'],
                    tuesday: ['07:00', '15:00'],
                    wednesday: ['07:00', '15:00'],
                    thursday: ['07:00', '15:00'],
                    friday: ['07:00', '13:00']
                },
                languages: ['English'],
                insuranceAccepted: ['Blue Cross', 'Aetna', 'Cigna', 'United Healthcare'],
                nextAvailable: '2024-02-18'
            },
            {
                id: 'dr005',
                name: 'Dr. Lisa Thompson',
                specialty: 'family-medicine',
                specialtyDisplay: 'Family Medicine',
                experience: 10,
                education: 'MD from University of California, San Francisco',
                rating: 4.8,
                reviewCount: 94,
                location: 'southgate',
                locationDisplay: 'Southgate Health Center',
                image: '../assets/images/doctor-5.jpg',
                bio: 'Dr. Thompson is a family medicine physician providing comprehensive care for patients of all ages. She focuses on preventive care and chronic disease management.',
                availability: {
                    monday: ['08:00', '17:00'],
                    tuesday: ['08:00', '17:00'],
                    wednesday: ['08:00', '17:00'],
                    thursday: ['08:00', '17:00'],
                    friday: ['08:00', '15:00']
                },
                languages: ['English', 'French'],
                insuranceAccepted: ['Blue Cross', 'Aetna', 'Medicaid'],
                nextAvailable: '2024-02-14'
            },
            {
                id: 'dr006',
                name: 'Dr. Robert Kim',
                specialty: 'neurology',
                specialtyDisplay: 'Neurology',
                experience: 18,
                education: 'MD from Columbia University',
                rating: 4.9,
                reviewCount: 78,
                location: 'downtown',
                locationDisplay: 'Downtown Medical Center',
                image: '../assets/images/doctor-6.jpg',
                bio: 'Dr. Kim is a neurologist specializing in stroke treatment and epilepsy management. He leads the stroke response team at Downtown Medical Center.',
                availability: {
                    monday: ['09:00', '16:00'],
                    tuesday: ['09:00', '16:00'],
                    wednesday: ['09:00', '16:00'],
                    thursday: ['09:00', '16:00'],
                    friday: ['09:00', '14:00']
                },
                languages: ['English', 'Korean'],
                insuranceAccepted: ['Blue Cross', 'Cigna', 'United Healthcare'],
                nextAvailable: '2024-02-16'
            }
        ];

        this.filteredDoctors = [...this.doctors];
    }

    setupEventListeners() {
        // Search input
        const searchInput = document.getElementById('doctorSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filters.search = e.target.value.toLowerCase();
                this.applyFilters();
            });
        }

        // Filter dropdowns
        const specialtyFilter = document.getElementById('specialtyFilter');
        if (specialtyFilter) {
            specialtyFilter.addEventListener('change', (e) => {
                this.filters.specialty = e.target.value;
                this.applyFilters();
            });
        }

        const locationFilter = document.getElementById('locationFilter');
        if (locationFilter) {
            locationFilter.addEventListener('change', (e) => {
                this.filters.location = e.target.value;
                this.applyFilters();
            });
        }

        // Sort dropdown
        const sortBy = document.getElementById('sortBy');
        if (sortBy) {
            sortBy.addEventListener('change', (e) => {
                this.currentSort = e.target.value;
                this.sortDoctors();
                this.displayDoctors();
            });
        }

        // View mode toggles
        const gridView = document.getElementById('gridView');
        const listView = document.getElementById('listView');

        if (gridView) {
            gridView.addEventListener('change', () => {
                this.currentView = 'grid';
                this.displayDoctors();
            });
        }

        if (listView) {
            listView.addEventListener('change', () => {
                this.currentView = 'list';
                this.displayDoctors();
            });
        }

        // Filter buttons
        const applyFilters = document.getElementById('applyFilters');
        if (applyFilters) {
            applyFilters.addEventListener('click', () => {
                this.applyFilters();
            });
        }

        const clearFilters = document.getElementById('clearFilters');
        if (clearFilters) {
            clearFilters.addEventListener('click', () => {
                this.clearFilters();
            });
        }

        const resetSearch = document.getElementById('resetSearch');
        if (resetSearch) {
            resetSearch.addEventListener('click', () => {
                this.clearFilters();
            });
        }

        // Book appointment button in modal
        const bookAppointmentBtn = document.getElementById('bookAppointmentBtn');
        if (bookAppointmentBtn) {
            bookAppointmentBtn.addEventListener('click', () => {
                const doctorId = bookAppointmentBtn.dataset.doctorId;
                this.bookAppointment(doctorId);
            });
        }
    }

    applyFilters() {
        this.filteredDoctors = this.doctors.filter(doctor => {
            const matchesSearch = !this.filters.search ||
                doctor.name.toLowerCase().includes(this.filters.search) ||
                doctor.specialtyDisplay.toLowerCase().includes(this.filters.search);

            const matchesSpecialty = !this.filters.specialty ||
                doctor.specialty === this.filters.specialty;

            const matchesLocation = !this.filters.location ||
                doctor.location === this.filters.location;

            return matchesSearch && matchesSpecialty && matchesLocation;
        });

        this.sortDoctors();
        this.displayDoctors();
        this.updateResultsCount();
    }

    sortDoctors() {
        this.filteredDoctors.sort((a, b) => {
            switch (this.currentSort) {
                case 'rating':
                    return b.rating - a.rating;
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'experience':
                    return b.experience - a.experience;
                case 'availability':
                    return new Date(a.nextAvailable) - new Date(b.nextAvailable);
                default:
                    return 0;
            }
        });
    }

    displayDoctors() {
        const container = document.getElementById('doctorsContainer');
        const loadingSpinner = document.getElementById('loadingSpinner');
        const noResults = document.getElementById('noResults');

        if (!container) return;

        // Hide loading spinner
        if (loadingSpinner) {
            loadingSpinner.classList.add('d-none');
        }

        // Show/hide no results message
        if (this.filteredDoctors.length === 0) {
            container.innerHTML = '';
            if (noResults) {
                noResults.classList.remove('d-none');
            }
            return;
        } else {
            if (noResults) {
                noResults.classList.add('d-none');
            }
        }

        // Generate doctor cards
        container.innerHTML = this.filteredDoctors.map(doctor => {
            if (this.currentView === 'grid') {
                return this.createDoctorCard(doctor);
            } else {
                return this.createDoctorListItem(doctor);
            }
        }).join('');

        // Add event listeners to doctor cards
        this.attachCardEventListeners();
    }

    createDoctorCard(doctor) {
        const stars = this.generateStarRating(doctor.rating);

        return `
            <div class="col-lg-4 col-md-6 mb-4">
                <div class="card h-100 shadow-sm doctor-card" data-doctor-id="${doctor.id}">
                    <div class="card-body">
                        <div class="d-flex align-items-start mb-3">
                            <div class="flex-shrink-0">
                                <img src="${doctor.image}" alt="${doctor.name}" 
                                     class="rounded-circle doctor-avatar" width="60" height="60"
                                     onerror="this.src='../assets/images/default-doctor.svg'">
                            </div>
                            <div class="flex-grow-1 ms-3">
                                <h5 class="card-title mb-1">${doctor.name}</h5>
                                <p class="text-primary mb-1">${doctor.specialtyDisplay}</p>
                                <div class="d-flex align-items-center mb-1">
                                    <div class="stars me-2">${stars}</div>
                                    <small class="text-muted">${doctor.rating} (${doctor.reviewCount} reviews)</small>
                                </div>
                            </div>
                        </div>
                        
                        <div class="mb-3">
                            <div class="d-flex align-items-center mb-2">
                                <i class="bi bi-geo-alt text-muted me-2"></i>
                                <small class="text-muted">${doctor.locationDisplay}</small>
                            </div>
                            <div class="d-flex align-items-center mb-2">
                                <i class="bi bi-clock text-muted me-2"></i>
                                <small class="text-muted">${doctor.experience} years experience</small>
                            </div>
                            <div class="d-flex align-items-center">
                                <i class="bi bi-calendar-check text-muted me-2"></i>
                                <small class="text-success">Next available: ${this.formatDate(doctor.nextAvailable)}</small>
                            </div>
                        </div>
                        
                        <p class="card-text text-muted small">${doctor.bio.substring(0, 120)}...</p>
                    </div>
                    
                    <div class="card-footer bg-transparent">
                        <div class="d-flex gap-2">
                            <button class="btn btn-outline-primary btn-sm flex-fill view-profile-btn">
                                <i class="bi bi-person"></i> View Profile
                            </button>
                            <button class="btn btn-primary btn-sm flex-fill book-appointment-btn">
                                <i class="bi bi-calendar-plus"></i> Book Now
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    createDoctorListItem(doctor) {
        const stars = this.generateStarRating(doctor.rating);

        return `
            <div class="col-12 mb-3">
                <div class="card shadow-sm doctor-card" data-doctor-id="${doctor.id}">
                    <div class="card-body">
                        <div class="row align-items-center">
                            <div class="col-md-2 text-center">
                                <img src="${doctor.image}" alt="${doctor.name}" 
                                     class="rounded-circle doctor-avatar" width="80" height="80"
                                     onerror="this.src='../assets/images/default-doctor.svg'">
                            </div>
                            <div class="col-md-6">
                                <h5 class="mb-1">${doctor.name}</h5>
                                <p class="text-primary mb-1">${doctor.specialtyDisplay}</p>
                                <div class="d-flex align-items-center mb-2">
                                    <div class="stars me-2">${stars}</div>
                                    <small class="text-muted">${doctor.rating} (${doctor.reviewCount} reviews)</small>
                                </div>
                                <div class="row">
                                    <div class="col-sm-6">
                                        <small class="text-muted">
                                            <i class="bi bi-geo-alt me-1"></i>${doctor.locationDisplay}
                                        </small>
                                    </div>
                                    <div class="col-sm-6">
                                        <small class="text-muted">
                                            <i class="bi bi-clock me-1"></i>${doctor.experience} years experience
                                        </small>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-2">
                                <small class="text-success">
                                    <i class="bi bi-calendar-check me-1"></i>
                                    Next available:<br>
                                    ${this.formatDate(doctor.nextAvailable)}
                                </small>
                            </div>
                            <div class="col-md-2">
                                <div class="d-flex flex-column gap-2">
                                    <button class="btn btn-outline-primary btn-sm view-profile-btn">
                                        <i class="bi bi-person"></i> Profile
                                    </button>
                                    <button class="btn btn-primary btn-sm book-appointment-btn">
                                        <i class="bi bi-calendar-plus"></i> Book
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    attachCardEventListeners() {
        // View profile buttons
        document.querySelectorAll('.view-profile-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const card = e.target.closest('.doctor-card');
                const doctorId = card.dataset.doctorId;
                this.showDoctorProfile(doctorId);
            });
        });

        // Book appointment buttons
        document.querySelectorAll('.book-appointment-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const card = e.target.closest('.doctor-card');
                const doctorId = card.dataset.doctorId;
                this.bookAppointment(doctorId);
            });
        });

        // Card click to view profile
        document.querySelectorAll('.doctor-card').forEach(card => {
            card.addEventListener('click', () => {
                const doctorId = card.dataset.doctorId;
                this.showDoctorProfile(doctorId);
            });
        });
    }

    showDoctorProfile(doctorId) {
        const doctor = this.doctors.find(d => d.id === doctorId);
        if (!doctor) return;

        const modalContent = document.getElementById('doctorProfileContent');
        const bookBtn = document.getElementById('bookAppointmentBtn');

        if (!modalContent) return;

        const stars = this.generateStarRating(doctor.rating);

        modalContent.innerHTML = `
            <div class="row">
                <div class="col-md-4 text-center">
                    <img src="${doctor.image}" alt="${doctor.name}" 
                         class="rounded-circle mb-3" width="150" height="150"
                         onerror="this.src='../assets/images/default-doctor.svg'">
                    <div class="d-flex align-items-center justify-content-center mb-2">
                        <div class="stars me-2">${stars}</div>
                        <span class="fw-bold">${doctor.rating}</span>
                    </div>
                    <p class="text-muted">${doctor.reviewCount} patient reviews</p>
                </div>
                <div class="col-md-8">
                    <h4>${doctor.name}</h4>
                    <p class="text-primary fs-5">${doctor.specialtyDisplay}</p>
                    
                    <div class="mb-3">
                        <h6>About</h6>
                        <p>${doctor.bio}</p>
                    </div>
                    
                    <div class="row mb-3">
                        <div class="col-sm-6">
                            <h6>Experience</h6>
                            <p>${doctor.experience} years</p>
                        </div>
                        <div class="col-sm-6">
                            <h6>Education</h6>
                            <p>${doctor.education}</p>
                        </div>
                    </div>
                    
                    <div class="row mb-3">
                        <div class="col-sm-6">
                            <h6>Location</h6>
                            <p><i class="bi bi-geo-alt text-muted me-1"></i>${doctor.locationDisplay}</p>
                        </div>
                        <div class="col-sm-6">
                            <h6>Languages</h6>
                            <p>${doctor.languages.join(', ')}</p>
                        </div>
                    </div>
                    
                    <div class="mb-3">
                        <h6>Insurance Accepted</h6>
                        <div class="d-flex flex-wrap gap-1">
                            ${doctor.insuranceAccepted.map(insurance =>
            `<span class="badge bg-light text-dark">${insurance}</span>`
        ).join('')}
                        </div>
                    </div>
                    
                    <div class="mb-3">
                        <h6>Availability</h6>
                        <div class="row">
                            ${Object.entries(doctor.availability).map(([day, hours]) => `
                                <div class="col-sm-6 mb-1">
                                    <small><strong>${day.charAt(0).toUpperCase() + day.slice(1)}:</strong> ${hours[0]} - ${hours[1]}</small>
                                </div>
                            `).join('')}
                        </div>
                        <p class="text-success mt-2">
                            <i class="bi bi-calendar-check me-1"></i>
                            Next available appointment: ${this.formatDate(doctor.nextAvailable)}
                        </p>
                    </div>
                </div>
            </div>
        `;

        // Set doctor ID for book appointment button
        if (bookBtn) {
            bookBtn.dataset.doctorId = doctorId;
        }

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('doctorProfileModal'));
        modal.show();
    }

    bookAppointment(doctorId) {
        // Store selected doctor ID and redirect to appointments page
        localStorage.setItem('selectedDoctorId', doctorId);
        window.location.href = 'appointments.html';
    }

    generateStarRating(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

        let stars = '';

        // Full stars
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="bi bi-star-fill text-warning"></i>';
        }

        // Half star
        if (hasHalfStar) {
            stars += '<i class="bi bi-star-half text-warning"></i>';
        }

        // Empty stars
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="bi bi-star text-warning"></i>';
        }

        return stars;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    updateResultsCount() {
        const resultsCount = document.getElementById('resultsCount');
        if (resultsCount) {
            const count = this.filteredDoctors.length;
            const total = this.doctors.length;
            resultsCount.textContent = `Showing ${count} of ${total} doctors`;
        }
    }

    clearFilters() {
        // Reset filter inputs
        const searchInput = document.getElementById('doctorSearch');
        const specialtyFilter = document.getElementById('specialtyFilter');
        const locationFilter = document.getElementById('locationFilter');
        const sortBy = document.getElementById('sortBy');

        if (searchInput) searchInput.value = '';
        if (specialtyFilter) specialtyFilter.value = '';
        if (locationFilter) locationFilter.value = '';
        if (sortBy) sortBy.value = 'rating';

        // Reset filter state
        this.filters = {
            search: '',
            specialty: '',
            location: ''
        };
        this.currentSort = 'rating';

        // Apply filters and display
        this.applyFilters();
    }
}

// Initialize doctor manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('doctorsContainer')) {
        new DoctorManager();
    }
});