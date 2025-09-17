/**
 * Health Records Management System
 * Handles medical history, prescriptions, health metrics, and test results
 */

class HealthRecordsManager {
    constructor() {
        this.currentUser = null;
        this.currentSection = 'medical-history';
        this.init();
    }

    init() {
        this.currentUser = StorageUtils.getCurrentUser();
        if (!this.currentUser) {
            window.location.href = 'login.html';
            return;
        }

        this.setupEventListeners();
        this.loadSection('medical-history');
        this.setCurrentDate();
    }

    setupEventListeners() {
        // Section navigation
        document.querySelectorAll('[data-section]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.currentTarget.dataset.section;
                this.switchSection(section);
            });
        });

        // Modal save buttons
        document.getElementById('saveRecordBtn').addEventListener('click', () => this.saveRecord());
        document.getElementById('savePrescriptionBtn').addEventListener('click', () => this.savePrescription());
        document.getElementById('saveMetricBtn').addEventListener('click', () => this.saveMetric());
        document.getElementById('saveTestResultBtn').addEventListener('click', () => this.saveTestResult());
        document.getElementById('uploadDocumentBtn').addEventListener('click', () => this.uploadDocument());
        document.getElementById('saveDocumentChangesBtn').addEventListener('click', () => this.saveDocumentChanges());

        // Document management buttons
        document.getElementById('generateReportBtn').addEventListener('click', () => this.generateHealthReport());
        document.getElementById('clearFiltersBtn').addEventListener('click', () => this.clearDocumentFilters());

        // Document filters
        document.getElementById('documentCategoryFilter').addEventListener('change', () => this.applyDocumentFilters());
        document.getElementById('documentTagFilter').addEventListener('input', () => this.applyDocumentFilters());
        document.getElementById('documentDateFilter').addEventListener('change', () => this.applyDocumentFilters());

        // Dynamic metric inputs
        document.getElementById('metricType').addEventListener('change', (e) => {
            this.updateMetricInputs(e.target.value);
        });
    }

    setCurrentDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('recordDate').value = today;
        document.getElementById('prescriptionDate').value = today;
        document.getElementById('metricDate').value = today;
        document.getElementById('testDate').value = today;
    }

    switchSection(section) {
        // Update navigation
        document.querySelectorAll('[data-section]').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`).classList.add('active');

        // Hide all sections
        document.querySelectorAll('.content-section').forEach(sec => {
            sec.classList.add('d-none');
        });

        // Show selected section
        document.getElementById(`${section}-section`).classList.remove('d-none');
        
        this.currentSection = section;
        this.loadSection(section);
    }

    loadSection(section) {
        switch(section) {
            case 'medical-history':
                this.loadMedicalHistory();
                break;
            case 'prescriptions':
                this.loadPrescriptions();
                break;
            case 'health-metrics':
                this.loadHealthMetrics();
                break;
            case 'test-results':
                this.loadTestResults();
                break;
            case 'documents':
                this.loadDocuments();
                break;
        }
    }

    loadMedicalHistory() {
        const records = this.getUserHealthRecords().filter(record => record.type === 'medical-record');
        const timeline = document.getElementById('medical-timeline');
        
        if (records.length === 0) {
            timeline.innerHTML = `
                <div class="text-center py-5">
                    <i class="ri-history-line display-1 text-muted"></i>
                    <h4 class="text-muted mt-3">No Medical Records</h4>
                    <p class="text-muted">Start by adding your first medical record.</p>
                </div>
            `;
            return;
        }

        // Sort by date (newest first)
        records.sort((a, b) => new Date(b.date) - new Date(a.date));

        timeline.innerHTML = records.map(record => `
            <div class="timeline-item">
                <div class="timeline-marker bg-primary"></div>
                <div class="timeline-content">
                    <div class="card">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start mb-2">
                                <h5 class="card-title mb-1">${record.title}</h5>
                                <span class="badge bg-${this.getRecordTypeBadge(record.recordType)}">${record.recordType}</span>
                            </div>
                            <p class="text-muted small mb-2">
                                <i class="ri-calendar-line me-1"></i>
                                ${this.formatDate(record.date)}
                                ${record.doctor ? `<i class="ri-user-line ms-3 me-1"></i>${record.doctor}` : ''}
                            </p>
                            <p class="card-text">${record.description}</p>
                            <button class="btn btn-sm btn-outline-danger" onclick="healthRecords.deleteRecord('${record.id}')">
                                <i class="ri-delete-bin-line me-1"></i>Delete
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    loadPrescriptions() {
        const prescriptions = this.getUserHealthRecords().filter(record => record.type === 'prescription');
        const grid = document.getElementById('prescriptions-grid');
        
        if (prescriptions.length === 0) {
            grid.innerHTML = `
                <div class="col-12">
                    <div class="text-center py-5">
                        <i class="ri-medicine-bottle-line display-1 text-muted"></i>
                        <h4 class="text-muted mt-3">No Prescriptions</h4>
                        <p class="text-muted">Add your prescription history to keep track of medications.</p>
                    </div>
                </div>
            `;
            return;
        }

        // Sort by date (newest first)
        prescriptions.sort((a, b) => new Date(b.date) - new Date(a.date));

        grid.innerHTML = prescriptions.map(prescription => `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card h-100">
                    <div class="card-body">
                        <h5 class="card-title">${prescription.medicationName}</h5>
                        <p class="text-muted small mb-2">
                            <i class="ri-calendar-line me-1"></i>${this.formatDate(prescription.date)}
                        </p>
                        <p class="mb-1"><strong>Dosage:</strong> ${prescription.dosage}</p>
                        <p class="mb-1"><strong>Frequency:</strong> ${prescription.frequency.replace('-', ' ')}</p>
                        ${prescription.duration ? `<p class="mb-1"><strong>Duration:</strong> ${prescription.duration}</p>` : ''}
                        <p class="mb-2"><strong>Doctor:</strong> ${prescription.doctor}</p>
                        ${prescription.notes ? `<p class="text-muted small">${prescription.notes}</p>` : ''}
                    </div>
                    <div class="card-footer">
                        <button class="btn btn-sm btn-outline-danger" onclick="healthRecords.deleteRecord('${prescription.id}')">
                            <i class="ri-delete-bin-line me-1"></i>Delete
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    loadHealthMetrics() {
        const metrics = this.getUserHealthRecords().filter(record => record.type === 'health-metric');
        const tableBody = document.querySelector('#metrics-table tbody');
        
        if (metrics.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center py-4">
                        <i class="ri-pulse-line display-4 text-muted"></i>
                        <p class="text-muted mt-2">No health metrics recorded yet.</p>
                    </td>
                </tr>
            `;
        } else {
            // Sort by date (newest first)
            metrics.sort((a, b) => new Date(b.date) - new Date(a.date));

            tableBody.innerHTML = metrics.map(metric => `
                <tr>
                    <td>${this.formatDate(metric.date)}</td>
                    <td>${metric.metricType.replace('-', ' ')}</td>
                    <td>${metric.value}</td>
                    <td>${metric.unit || ''}</td>
                    <td>${metric.notes || ''}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-danger" onclick="healthRecords.deleteRecord('${metric.id}')">
                            <i class="ri-delete-bin-line"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }

        // Update charts
        this.updateCharts(metrics);
    }

    loadTestResults() {
        const testResults = this.getUserHealthRecords().filter(record => record.type === 'test-result');
        const grid = document.getElementById('test-results-grid');
        
        if (testResults.length === 0) {
            grid.innerHTML = `
                <div class="col-12">
                    <div class="text-center py-5">
                        <i class="ri-test-tube-line display-1 text-muted"></i>
                        <h4 class="text-muted mt-3">No Test Results</h4>
                        <p class="text-muted">Add your test results to keep track of your health status.</p>
                    </div>
                </div>
            `;
            return;
        }

        // Sort by date (newest first)
        testResults.sort((a, b) => new Date(b.date) - new Date(a.date));

        grid.innerHTML = testResults.map(test => `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card h-100">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h5 class="card-title">${test.testName}</h5>
                            <span class="badge bg-${this.getTestStatusBadge(test.status)}">${test.status.replace('-', ' ')}</span>
                        </div>
                        <p class="text-muted small mb-2">
                            <i class="ri-calendar-line me-1"></i>${this.formatDate(test.date)}
                            <span class="badge bg-secondary ms-2">${test.testType.replace('-', ' ')}</span>
                        </p>
                        <p class="mb-2"><strong>Results:</strong></p>
                        <p class="text-muted small mb-2">${test.results}</p>
                        ${test.doctor ? `<p class="mb-1"><strong>Doctor:</strong> ${test.doctor}</p>` : ''}
                    </div>
                    <div class="card-footer">
                        <button class="btn btn-sm btn-outline-danger" onclick="healthRecords.deleteRecord('${test.id}')">
                            <i class="ri-delete-bin-line me-1"></i>Delete
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    saveRecord() {
        const form = document.getElementById('addRecordForm');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const record = {
            id: this.generateId(),
            type: 'medical-record',
            userId: this.currentUser.id,
            date: document.getElementById('recordDate').value,
            recordType: document.getElementById('recordType').value,
            title: document.getElementById('recordTitle').value,
            description: document.getElementById('recordDescription').value,
            doctor: document.getElementById('recordDoctor').value,
            createdAt: new Date().toISOString()
        };

        this.saveHealthRecord(record);
        this.closeModal('addRecordModal');
        this.loadMedicalHistory();
        form.reset();
        this.setCurrentDate();
    }

    savePrescription() {
        const form = document.getElementById('addPrescriptionForm');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const prescription = {
            id: this.generateId(),
            type: 'prescription',
            userId: this.currentUser.id,
            date: document.getElementById('prescriptionDate').value,
            doctor: document.getElementById('prescriptionDoctor').value,
            medicationName: document.getElementById('medicationName').value,
            dosage: document.getElementById('dosage').value,
            frequency: document.getElementById('frequency').value,
            duration: document.getElementById('duration').value,
            notes: document.getElementById('prescriptionNotes').value,
            createdAt: new Date().toISOString()
        };

        this.saveHealthRecord(prescription);
        this.closeModal('addPrescriptionModal');
        this.loadPrescriptions();
        form.reset();
        this.setCurrentDate();
    }

    saveMetric() {
        const form = document.getElementById('addMetricForm');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const metricType = document.getElementById('metricType').value;
        const metricData = this.getMetricData(metricType);

        const metric = {
            id: this.generateId(),
            type: 'health-metric',
            userId: this.currentUser.id,
            date: document.getElementById('metricDate').value,
            metricType: metricType,
            ...metricData,
            notes: document.getElementById('metricNotes').value,
            createdAt: new Date().toISOString()
        };

        this.saveHealthRecord(metric);
        this.closeModal('addMetricModal');
        this.loadHealthMetrics();
        form.reset();
        this.setCurrentDate();
        document.getElementById('metric-inputs').innerHTML = '';
    }

    saveTestResult() {
        const form = document.getElementById('addTestResultForm');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const testResult = {
            id: this.generateId(),
            type: 'test-result',
            userId: this.currentUser.id,
            date: document.getElementById('testDate').value,
            testType: document.getElementById('testType').value,
            testName: document.getElementById('testName').value,
            results: document.getElementById('testResults').value,
            doctor: document.getElementById('testDoctor').value,
            status: document.getElementById('testStatus').value,
            createdAt: new Date().toISOString()
        };

        this.saveHealthRecord(testResult);
        this.closeModal('addTestResultModal');
        this.loadTestResults();
        form.reset();
        this.setCurrentDate();
    }

    updateMetricInputs(metricType) {
        const container = document.getElementById('metric-inputs');
        
        switch(metricType) {
            case 'weight':
                container.innerHTML = `
                    <div class="mb-3">
                        <label for="weightValue" class="form-label">Weight</label>
                        <div class="input-group">
                            <input type="number" class="form-control" id="weightValue" step="0.1" required>
                            <select class="form-select" id="weightUnit" style="max-width: 100px;">
                                <option value="kg">kg</option>
                                <option value="lbs">lbs</option>
                            </select>
                        </div>
                    </div>
                `;
                break;
            case 'blood-pressure':
                container.innerHTML = `
                    <div class="row">
                        <div class="col-md-6 mb-3">
                            <label for="systolic" class="form-label">Systolic</label>
                            <div class="input-group">
                                <input type="number" class="form-control" id="systolic" required>
                                <span class="input-group-text">mmHg</span>
                            </div>
                        </div>
                        <div class="col-md-6 mb-3">
                            <label for="diastolic" class="form-label">Diastolic</label>
                            <div class="input-group">
                                <input type="number" class="form-control" id="diastolic" required>
                                <span class="input-group-text">mmHg</span>
                            </div>
                        </div>
                    </div>
                `;
                break;
            case 'heart-rate':
                container.innerHTML = `
                    <div class="mb-3">
                        <label for="heartRate" class="form-label">Heart Rate</label>
                        <div class="input-group">
                            <input type="number" class="form-control" id="heartRate" required>
                            <span class="input-group-text">bpm</span>
                        </div>
                    </div>
                `;
                break;
            case 'temperature':
                container.innerHTML = `
                    <div class="mb-3">
                        <label for="temperature" class="form-label">Temperature</label>
                        <div class="input-group">
                            <input type="number" class="form-control" id="temperature" step="0.1" required>
                            <select class="form-select" id="tempUnit" style="max-width: 100px;">
                                <option value="°C">°C</option>
                                <option value="°F">°F</option>
                            </select>
                        </div>
                    </div>
                `;
                break;
            case 'blood-sugar':
                container.innerHTML = `
                    <div class="mb-3">
                        <label for="bloodSugar" class="form-label">Blood Sugar</label>
                        <div class="input-group">
                            <input type="number" class="form-control" id="bloodSugar" required>
                            <span class="input-group-text">mg/dL</span>
                        </div>
                    </div>
                `;
                break;
            case 'cholesterol':
                container.innerHTML = `
                    <div class="mb-3">
                        <label for="cholesterol" class="form-label">Cholesterol</label>
                        <div class="input-group">
                            <input type="number" class="form-control" id="cholesterol" required>
                            <span class="input-group-text">mg/dL</span>
                        </div>
                    </div>
                `;
                break;
            case 'other':
                container.innerHTML = `
                    <div class="row">
                        <div class="col-md-8 mb-3">
                            <label for="customValue" class="form-label">Value</label>
                            <input type="text" class="form-control" id="customValue" required>
                        </div>
                        <div class="col-md-4 mb-3">
                            <label for="customUnit" class="form-label">Unit</label>
                            <input type="text" class="form-control" id="customUnit">
                        </div>
                    </div>
                `;
                break;
            default:
                container.innerHTML = '';
        }
    }

    getMetricData(metricType) {
        switch(metricType) {
            case 'weight':
                return {
                    value: document.getElementById('weightValue').value,
                    unit: document.getElementById('weightUnit').value
                };
            case 'blood-pressure':
                return {
                    value: `${document.getElementById('systolic').value}/${document.getElementById('diastolic').value}`,
                    unit: 'mmHg'
                };
            case 'heart-rate':
                return {
                    value: document.getElementById('heartRate').value,
                    unit: 'bpm'
                };
            case 'temperature':
                return {
                    value: document.getElementById('temperature').value,
                    unit: document.getElementById('tempUnit').value
                };
            case 'blood-sugar':
                return {
                    value: document.getElementById('bloodSugar').value,
                    unit: 'mg/dL'
                };
            case 'cholesterol':
                return {
                    value: document.getElementById('cholesterol').value,
                    unit: 'mg/dL'
                };
            case 'other':
                return {
                    value: document.getElementById('customValue').value,
                    unit: document.getElementById('customUnit').value
                };
            default:
                return { value: '', unit: '' };
        }
    }

    updateCharts(metrics) {
        // Simple chart implementation using canvas
        this.updateWeightChart(metrics.filter(m => m.metricType === 'weight'));
        this.updateBPChart(metrics.filter(m => m.metricType === 'blood-pressure'));
    }

    updateWeightChart(weightData) {
        const canvas = document.getElementById('weightChart');
        const ctx = canvas.getContext('2d');
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        if (weightData.length === 0) {
            ctx.fillStyle = '#6c757d';
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('No weight data available', canvas.width / 2, canvas.height / 2);
            return;
        }

        // Sort by date
        weightData.sort((a, b) => new Date(a.date) - new Date(b.date));
        
        // Simple line chart
        const padding = 40;
        const chartWidth = canvas.width - 2 * padding;
        const chartHeight = canvas.height - 2 * padding;
        
        const weights = weightData.map(d => parseFloat(d.value));
        const minWeight = Math.min(...weights) - 5;
        const maxWeight = Math.max(...weights) + 5;
        
        // Draw axes
        ctx.strokeStyle = '#dee2e6';
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, canvas.height - padding);
        ctx.lineTo(canvas.width - padding, canvas.height - padding);
        ctx.stroke();
        
        // Draw line
        if (weightData.length > 1) {
            ctx.strokeStyle = '#0d6efd';
            ctx.lineWidth = 2;
            ctx.beginPath();
            
            weightData.forEach((data, index) => {
                const x = padding + (index / (weightData.length - 1)) * chartWidth;
                const y = canvas.height - padding - ((parseFloat(data.value) - minWeight) / (maxWeight - minWeight)) * chartHeight;
                
                if (index === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            
            ctx.stroke();
        }
        
        // Draw points
        ctx.fillStyle = '#0d6efd';
        weightData.forEach((data, index) => {
            const x = padding + (index / Math.max(1, weightData.length - 1)) * chartWidth;
            const y = canvas.height - padding - ((parseFloat(data.value) - minWeight) / (maxWeight - minWeight)) * chartHeight;
            
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 2 * Math.PI);
            ctx.fill();
        });
    }

    updateBPChart(bpData) {
        const canvas = document.getElementById('bpChart');
        const ctx = canvas.getContext('2d');
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        if (bpData.length === 0) {
            ctx.fillStyle = '#6c757d';
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('No blood pressure data available', canvas.width / 2, canvas.height / 2);
            return;
        }

        // Sort by date
        bpData.sort((a, b) => new Date(a.date) - new Date(b.date));
        
        // Extract systolic and diastolic values
        const systolicData = bpData.map(d => parseInt(d.value.split('/')[0]));
        const diastolicData = bpData.map(d => parseInt(d.value.split('/')[1]));
        
        const padding = 40;
        const chartWidth = canvas.width - 2 * padding;
        const chartHeight = canvas.height - 2 * padding;
        
        const allValues = [...systolicData, ...diastolicData];
        const minValue = Math.min(...allValues) - 10;
        const maxValue = Math.max(...allValues) + 10;
        
        // Draw axes
        ctx.strokeStyle = '#dee2e6';
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, canvas.height - padding);
        ctx.lineTo(canvas.width - padding, canvas.height - padding);
        ctx.stroke();
        
        // Draw systolic line
        if (bpData.length > 1) {
            ctx.strokeStyle = '#dc3545';
            ctx.lineWidth = 2;
            ctx.beginPath();
            
            systolicData.forEach((value, index) => {
                const x = padding + (index / (bpData.length - 1)) * chartWidth;
                const y = canvas.height - padding - ((value - minValue) / (maxValue - minValue)) * chartHeight;
                
                if (index === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            
            ctx.stroke();
            
            // Draw diastolic line
            ctx.strokeStyle = '#0d6efd';
            ctx.beginPath();
            
            diastolicData.forEach((value, index) => {
                const x = padding + (index / (bpData.length - 1)) * chartWidth;
                const y = canvas.height - padding - ((value - minValue) / (maxValue - minValue)) * chartHeight;
                
                if (index === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            
            ctx.stroke();
        }
        
        // Draw points
        systolicData.forEach((value, index) => {
            const x = padding + (index / Math.max(1, bpData.length - 1)) * chartWidth;
            const y = canvas.height - padding - ((value - minValue) / (maxValue - minValue)) * chartHeight;
            
            ctx.fillStyle = '#dc3545';
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 2 * Math.PI);
            ctx.fill();
        });
        
        diastolicData.forEach((value, index) => {
            const x = padding + (index / Math.max(1, bpData.length - 1)) * chartWidth;
            const y = canvas.height - padding - ((value - minValue) / (maxValue - minValue)) * chartHeight;
            
            ctx.fillStyle = '#0d6efd';
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 2 * Math.PI);
            ctx.fill();
        });
    }

    getUserHealthRecords() {
        const allRecords = StorageUtils.getHealthRecords();
        return allRecords.filter(record => record.userId === this.currentUser.id);
    }

    saveHealthRecord(record) {
        const allRecords = StorageUtils.getHealthRecords();
        allRecords.push(record);
        StorageUtils.saveHealthRecords(allRecords);
    }

    deleteRecord(recordId) {
        if (confirm('Are you sure you want to delete this record?')) {
            const allRecords = StorageUtils.getHealthRecords();
            const updatedRecords = allRecords.filter(record => record.id !== recordId);
            StorageUtils.saveHealthRecords(updatedRecords);
            this.loadSection(this.currentSection);
        }
    }

    closeModal(modalId) {
        const modal = bootstrap.Modal.getInstance(document.getElementById(modalId));
        if (modal) {
            modal.hide();
        }
    }

    generateId() {
        return 'hr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    getRecordTypeBadge(type) {
        const badges = {
            'diagnosis': 'danger',
            'treatment': 'success',
            'surgery': 'warning',
            'consultation': 'info',
            'other': 'secondary'
        };
        return badges[type] || 'secondary';
    }

    getTestStatusBadge(status) {
        const badges = {
            'normal': 'success',
            'abnormal': 'danger',
            'pending': 'warning',
            'follow-up-needed': 'info'
        };
        return badges[status] || 'secondary';
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.healthRecords = new HealthRecordsManager();
}); 
   // Document Management Methods
    loadDocuments() {
        const documents = this.getUserHealthRecords  }     });
  );
   ve(remo     toast.       => {
 ()ast', s.to'hidden.bentListener(.addEvst   toading
     after hie from DOM ov     // Rem

   .show();strapToast boot      (toast);
 ap.Toastbootstrt = new Toast bootstrap   consoast
      thow    // S   

 t);hild(toasiner.appendCstConta      toa

   }      ner);
 oastContaid(tdChilody.appent.b   documen  ';
       -3d-0 ped top-0 enfixer position-ainst-contoae = 'tclassNamainer.oastCont    t   ';
     t-containerr.id = 'toasastContaine     to     iv');
  lement('d.createEocumentr = dContaine     toast      iner) {
 Contaast  if (!to);
      ainer'-contd('toastByI.getElement documentr =inetConta toas      let
  ed to pag/ Ad

        /   `;
     >/div  <    
      ton>"></butast="tomissbs-dis data-2 m-auto"me-lose-white se btn-cn-cloass="bt" clutton type="bton     <but  
         }</div>">${messageodyoast-b class="t<div           ex">
     flass="d-    <div cl
         `innerHTML =      toast.lert');
  role', 'aute('st.setAttrib  toa
      der-0`;{type} borbg-$text-white center tems- align-ie = `toastNamoast.class  t);
      ment('div'reateEle= document.cst toast        conment
 oast ele t   // Create    
 fo') {= 'inage, type ssast(meshowTo }

    
   ry';nda| 'seco[category] |badges    return ;
          }rk'
  ': 'da  'other
          : 'danger',-summary'hargedisc          'ndary',
   'secols':ferra         're  arning',
  'wurance':    'ins   ess',
     ns': 'succtioipscr        'pre     'info',
aging':im  '  
        ary',ults': 'primlab-res        'es = {
    onst badg c
       (category) {tegoryBadge   getCa
    }

 ose();ent.cldocumow. printWind
       );   `>
        </html        dy>
    </bo     ent}
     ${cont               </div>
               ton>
 >Close</buter;": pointpx; cursor-radius: 5; borderrder: none; bor: white57d; colo#6c7und-color:  backgro10px 20px;ng: addi" style="plose().cndowwionclick="on   <butt             ton>
     t</butReporPrint x;">-right: 10p marginointer;x; cursor: p5pder-radius:  border: none;: white; borff; coloror: #007bckground-col0px; ba: 10px 2dingyle="pad stprint()""window.n onclick=utto        <b      
      d;">px solid #ddbottom: 1der-9fa; borolor: #f8fbackground-cnter;  cealign:x; text-adding: 20p"pt" style=="no-priniv class    <d            body>
   <      ead>
    </h    
         </style>                 }
               ; }
  ney: noisplat { dprin  .no-                ; }
      argin: 0    body { m                
     {ia print        @med          
      <style>     
       title>ort</Summary Repitle>Health <t             
   head>           <html>
           <
  E html>CTYP  <!DO      te(`
    document.wririntWindow.  p;
      blank')open('', '_dow.Window = wint print       consent
 contrt repoe ow with thndwiew te a n   // Crea
     t) {rt(contenFRepoatePD    cre}

   
   `;    v>
         </div>
         </di       >
     </pcal advice.edi for mer providhcareour healt with ye consult>Pleas0;": 5px 0 0 argin style="m         <p           
ecords.</p>th rur healrom yocally f automatited was generaeport;">This r 0gin:"martyle=        <p s       ">
     lor: #666;er; co-align: cent#ddd; textsolid p: 1px toborder- 20px; -top:ding40px; padrgin-top: "maiv style=        <d    

       ` : ''}    >
         </div                able>
   </t              dy>
      </tbo                     oin('')}
      `).j                  >
    /tr       <                 d>
        }</tte)oc.dae(drmatDat">${this.folid #ddd;ttom: 1px sox; border-bo2p"padding: 1<td style=                                    >
</td'-', ' ')}lace(tegory.repdoc.ca;">${ddpx solid #d: 1omttder-bog: 12px; bore="paddin   <td styl                                 le}</td>
">${doc.titolid #ddd;ttom: 1px sboborder-px; dding: 12le="pa <td sty                                   
}">''8f9fa;' : nd-color: #frouckg== 0 ? 'bax % 2 =e="${inder styl       <t                       => `
   doc, index)p((ate)).maw Date(a.db.date) - nenew Date(> ((a, b) =ts.sort   ${documen                    
     ody><tb                      ead>
  /th  <                 </tr>
                                 e</th>
">Dat solid #ddd;px 1om: border-bottign: left;2px; text-alpadding: 1"le=th sty    <                          y</th>
  >Categor #ddd;" solid 1pxr-bottom:ordegn: left; bli2px; text-adding: 1e="pah styl         <t                     th>
  ent</d;">Docum #dd 1px solidbottom:eft; border-: llignpx; text-ading: 12style="pad<th                                 8f9fa;">
or: #folground-cckstyle="ba       <tr           
           thead>   <                     #ddd;">
d oli: 1px se; border collapsse:collapder-00%; borth: 1 style="wid  <table        
          y</h2>ment Summar10px;">Docuttom: ; padding-boolid #dddottom: 1px s-bff; borderolor: #007b style="ch2       <             ;">
m: 30pxotton-brgiyle="madiv st     <      0 ? `
     ength > cuments.ldo       ${
          ` : ''}
            iv>
    </d          
     .join('')}     `)        >
       /div  <              
        s}</p>resultt.trong> ${teslts:</ssu"><strong>Re0; 0 10px 0e="margin:    <p styl                    </p>
     ', ' ')}ace('-s.repltut.statesong> ${atus:</strg>St6;"><stron color: #660;n: 5px tyle="margi  <p s                        ')}</p>
  , ' place('-'.testType.reng> ${testype:</strong>T;"><stror: #666colo; x 0in: 5ptyle="marg<p s                            e)}</p>
ate(test.dathis.formatDng> ${troe:</statng>D66;"><stro; color: #6x 0"margin: 5p  <p style=                       
   </h4>testName}test.${">olor: #333;px 0; c: 0 0 10le="margin sty      <h4                
      5px;">-radius: order #ddd; br: 1px solidpx; bordedding: 15 15px; pan-bottom:e="margiyl   <div st                  => `
    .map(testce(0, 10)e)).sli.dat Date(a new(b.date) -new Date> ort((a, b) =lts.sstResu   ${te               2>
  esults</hent Test Recpx;">R10om: bott; padding-solid #dddtom: 1px rder-bot #007bff; bo"color:le=ty <h2 s          
         >x;"ottom: 30prgin-bv style="ma         <di  `
     h > 0 ? lts.lengttResu{tes    $           ''}

           ` :v>
        </di       >
          </table                  y>
 </tbod               
        oin('')}    `).j                      </tr>
                             d>
     )}</tdaten.escriptiomatDate(prfor">${this.dd;lid #dtom: 1px so border-boting: 12px;yle="padd   <td st                          >
       ' ')}</td-', cy.replace('on.frequenescripti;">${prolid #dddx sottom: 1porder-b; bding: 12pxyle="pad <td st                                 </td>
  tion.dosage}">${prescripolid #ddd;1px sttom: ; border-bopxpadding: 12" style=    <td                            d>
    e}</ticationNamription.med">${prescsolid #ddd;: 1px tomrder-bot 12px; bong:di"pad  <td style=                           >
       fa;' : ''}"olor: #f8f9nd-ckgrouac2 === 0 ? 'bndex % ${iyle="<tr st                         
       index) => `iption, p((prescr.date)).mate(a Da- newte(b.date) => new Da, b) .sort((ascriptionsre${p                            <tbody>
                   
        </thead>                >
         </tr                        bed</th>
;">Prescridddlid #ttom: 1px soer-bordboleft; ext-align: px; tding: 12 style="pad      <th                     </th>
     Frequencyid #ddd;">: 1px solbottom border-lign: left;2px; text-a 1g:"paddinle=h sty          <t               
       e</th>ag">Dosddd;x solid #om: 1pbottorder-ign: left; b; text-al 12pxpadding:th style="     <                       </th>
    ication>Med" solid #ddd;bottom: 1pxft; border-gn: le text-alipx;dding: 12style="pa<th                               f9fa;">
  lor: #f8kground-costyle="bac        <tr            >
           <thead                     ;">
 ddd 1px solid #se; border:se: collaprder-collap00%; bowidth: 1yle="ble st       <ta            /h2>
 ions<t Prescript">Curren 10px;ding-bottom:ad#ddd; pd x solibottom: 1pff; border-007blor: #"co <h2 style=              
     ">30px;m: argin-botto"m <div style=             `
   length > 0 ?s.rescription        ${p      '}

       ` : '          v>
     </di           ('')}
      `).join            
     </div>                     /p>
 scription}<>${record.de0 0 0;"in: 10px rgp style="ma           <               ''}
   }</p>` :ecord.doctorg> ${rr:</stronrovideg>P<stron">r: #666;; coloargin: 5px 0p style="moctor ? `<cord.d{re         $                   ype}</p>
ord.recordTrong> ${recstg>Type:</ontr #666;"><slor:px 0; co 5rgin:yle="ma<p st                     
       }</p>d.date)tDate(recors.formahi> ${tstrongng>Date:</tro;"><solor: #6660; cin: 5px rgstyle="ma       <p              4>
        }</h.title">${record333;olor: #; c 10px 0rgin: 0 04 style="ma    <h                  ">
      5px;er-radius: d #ddd; bord solirder: 1pxpx; boing: 15addm: 15px; pargin-bottole="m   <div sty                => `
     (record te)).map.da(aew Date(b.date) - nDate new t((a, b) =>s.soralRecord${medic                   
 istory</h2> H;">Medicalbottom: 10pxing- #ddd; padd1px solidtom: ot; border-bff007br: #"colotyle= <h2 s            
       ">30px;gin-bottom: "mare=iv styl      <d
           `ength > 0 ?s.lordedicalRec       ${m         

</div>           
     able>         </t          >
 /tr  <                
      ided'}</td>|| 'Not proveOfBirth r.datrentUse>${this.curx;"8p="padding: tyle   <td s                  
       th:</td>e of Birat;">Dght: bold-wei: 8px; font"paddingtd style=          <          >
                 <tr            
     </tr>                  d>
    mail}</tntUser.e.currehis${tng: 8px;">yle="paddi st   <td                      td>
   ;">Email:</ boldght:x; font-weing: 8pdiyle="pad   <td st                       ">
  8f9fa;#folor: d-cgroun"back style=     <tr            
         </tr>                    >
  </tdstName}rentUser.la ${this.curfirstName}entUser..curr>${thispx;": 8ingaddtyle="p<td s                        </td>
    me:;">Naweight: boldfont-x; : 8paddingyle="p    <td st               
         r>       <t              ;">
   llapseollapse: co-c0%; border10"width: e=able styl       <t        2>
     ion</hent Informat0px;">Patitom: 1ng-bot #ddd; paddi1px solidttom: -bo7bff; border"color: #00le=<h2 sty             ">
       tom: 30px;in-bot"margyle=     <div st           

 </div>         
      ()}</p>ateString.toLocaleDDate(): ${new d on>Generate;"#666olor: n: 0; cyle="margi<p st                  p>
  ame}</stNr.lantUseurrethis.ce} ${Nam.first.currentUser ${thisent:">Pati: #666;; color 10px 0argin:style="m <p             
       >/h1ort<ary RepHealth Summgin: 0;">#007bff; marle="color:    <h1 sty              ">
   px;tom: 20ing-botadd007bff; ppx solid #r-bottom: 2 borde30px;gin-bottom: ter; mart-align: cen style="tex   <div         >
    20px;" padding: in: 0 auto;; marg: 800pxax-widthf; ms-seririal, sanamily: Aont-f"f <div style=         `
   rnretu        nt');

= 'docume r.type ==ilter(r =>ecords.fts = rument doc cons  ;
     esult') === 'test-r r.typeer(r =>records.filtResults = est    const t    );
alth-metric'he ' r.type ===r =>rds.filter(recorics =   const met;
      ption')rescri'p== type =r(r => r.filteords. = recriptionsst presccon       
 record');'medical-=== .type ilter(r => records.fds = ralRecor medicconst  s) {
      nt(recordortContecreateRep
       }
;
 ortContent)eport(rcreatePDFRepis.    thion
    versto PDF conML g simple HTDF usine P Generat        //     
ds);
   ecorontent(allRtCteReporis.crea tht =tenCononst report
        c contentCreate PDF//       
       ();
   hRecordstUserHealtthis.geecords = t allR     const() {
   hReporenerateHealt

    gts);
    }lDocuments(this.almenayDocuis.displ     th  '';
  = .valuer')ntDateFiltedocumentById('.getElemement     docu';
    'r').value =tementTagFil'doculementById(tEcument.ge  do
      e = '';alu).ver'yFiltntCategor('documeementByIdElument.getdoc
        {rs() ltecumentFi    clearDo

    }cuments);
redDoltets(ficumendisplayDo       this.  }

            }
       );
            ate
    utoffDte) >= cate(doc.da     new D               
oc => nts.filter(documelteredD fiocuments =   filteredD            ate) {
 if (cutoffD          
        }
;
       nullfDate =       cutof          
     default:            ak;
         bre          
   000); 60 * 1 * 60 *5 * 24Time() - 36et Date(now.ge = new   cutoffDat           
      : 'last-year'        case      
     break;                 0);
00 60 * 60 * 1 *) - 90 * 24Time(ow.get= new Date(nutoffDate   c                  s':
tht-3-mon case 'las               ak;
     bre          ;
     0 * 1000)24 * 60 * 6 30 *  -w.getTime() Date(no= newutoffDate           c
          th':-monlastse '    ca            ak;
    bre         0);
       60 * 10024 * 60 * me() - 7 * tTiate(now.ge = new DffDate        cuto           
 'last-week':   case         {
      eFilter)datswitch(       
     te;
Da let cutoff
            Date(); = new now       const    ter) {
 (dateFil   if    
  filter date // Apply             }

    );
      )
     er)udes(tagFiltse().incloLowerCag.tg => tae(taoc.tags.somags && d    doc.t           => 
  ter(docnts.filmeredDocuiltes = fntcume  filteredDo     
     Filter) {     if (tagter
    tag fil   // Apply    
         }
ryFilter);
=== catego.category  docr(doc =>s.filtecumentredDo filteocuments =redD     filte     ter) {
  goryFilte  if (ca
      egory filter cat // Apply     
  ;
entsallDocums = this.entdDocumtere     let fil
   e;
luer').vaDateFiltumentId('doctElementByent.geum= doc dateFilter const    
    LowerCase();e.toter').valutTagFil'documenElementById(.getntdocumer = lteFi const tag     alue;
  lter').vFiategoryentCdocummentById('lement.getE docuter = categoryFilst con      

 eturn;s) rments.allDocuif (!thi{
        ntFilters() ocume  applyD
  );
    }
hild(link.removeCocument.body   d
     nk.click();li        ld(link);
ndChibody.appement. docu
       me;ileNacument.f= doownload k.d     lin   a;
fileDatt.= documen link.href        a');
t('ateElemenreument.clink = docconst 
        nload linkCreate dow       // 

 eturn;document) r     if (!tId);
   men === docucord.id> record =s().find(recorderHealthRetUss.gecument = thidoconst         {
 documentId)dDocument( downloa }

     ;
 , 'success')cessfully!'updated sucDocument howToast('  this.s    
      s();
    mentadDocu  this.lo');
      alocumentModitD('edodalseMs.clo thi       rds);
ords(allRecolthReceas.saveHilrageUt        Sto      };

  ing()
troISOSew Date().tupdatedAt: n           ).value,
 n'escriptiocumentD('editDotByIdlemennt.getEon: documetiescrip          d,
   tags: tags          ').value,
 mentDoctorocutDediById('ementtElocument.ge ddoctor:            e').value,
tDocumentDat('edientByIdlement.getE: docum        date
    e,lu).vaentCategory'Documd('edittElementByI.gery: document  catego        alue,
  le').vitcumentT('editDoyIdmentBlegetEocument.le: d  tit      ,
    x]ocumentInderds[d..allReco    .         = {
ndex]umentIords[docec   allR  ent
   ate docum   // Upd
     gth > 0);
tag.lenlter(tag => fi           .
 )()im=> tag.trg (ta   .map
         t(',')     .spli    
   ).values'mentTagd('editDocuetElementByIt.gdocumenags =      const t  return;

 ) ex === -1cumentInd (do  if      );

= documentIdid == => record.ordndIndex(reccords.fidex = allRementInonst docu;
        cecords()ealthRils.getHeUt Storagecords =st allR    con  lue;
  d').vamentIcud('editDoElementByIument.getId = doccument   const do }

     ;
         return         lidity();
 reportVaorm.           f()) {
 kValidity!form.chec if (');
       ntFormocume'editDentById(emcument.getEl do form =onst  c) {
      mentChanges(saveDocu    }

  
  ;()owal.sh     mod;
   l'))ocumentModayId('editDtElementBdocument.getrap.Modal(ew boots= nt modal  cons
       odalw mSho
        // | '';
ion |descriptcument.e = dolu).vacription'DesentcumyId('editDomentBment.getEle docu';
        : '')s.join(', document.taggs ? cument.tae = dolu').vaumentTags('editDocIdementBytElgeocument.  d      || '';
 torcument.doc= dotor').value ocmentDocuById('editDent.getElement    docum.date;
     document').value =umentDateyId('editDoctElementBdocument.ge        ategory;
ment.c = docuory').valueocumentCategitDentById('ed.getElemdocument;
        nt.titleocume= dvalue itle').DocumentTId('editetElementByent.gocum    d
    nt.id;ume = doc.valuecumentId')('editDoyIdetElementBment.g    docu form
    ulate edit     // Popturn;

   ument) reoc(!d     if d);
   documentIcord.id === => red d(recorrds().finlthRecos.getUserHea thi =t document  cons     
 Id) {(documentitDocument }

    edw();
   hodal.ststrapMo boo
       modal);odal(ootstrap.Ml = new btrapModats  const boo  dal
      // Show mo      }

            `;
        iv>
    </d  
          tton>    </bu        
        wnload File"></i>Do me-1load-liness="ri-downla       <i c               
  ">cumentId}')ent('${donloadDocumRecords.dow"health" onclick=ryimabtn-prn class="bt   <button       
            type.</p> this fileailable forot av">Preview ntedext-mup class="t       <         4>
    ame}</hleNment.fi-3">${docu="mth4 class           <        
 ted"></i>-1 text-musplayne diile-liclass="ri-f    <i             5">
    enter py-ass="text-civ cl        <d      TML = `
  ement.innerH  viewerEl
          } else {`;
                  /p>
  >.< new tab</ait in are to open ">click he"_blankarget=}" tileDatament.ff="${docu<a hre display,  PDF doesn'the>If ts="mt-3"as     <p cl       
    "600px">ight=00%" he width="1ation/pdf"ype="appliceData}" tfilcument.rc="${do   <embed s       
      ML = `rHTnneElement.iviewer      
      f') {tion/pd'applicaleType === ocument.filse if (d      } e    `;
          : 70vh;">
heighte="max- styl.title}"ument${docuid" alt="img-fl" class="ileData}ument.f"${doc=  <img src          
    L = `erHTMElement.innewer        vi    {
 mage/'))With('itartsleType.snt.fif (documee
        in typ based oay documentispl       // DId);

 mentocuocument(ddDthis.downloa) => .onclick = (Btnwnload   doity
     tionalload funcSet up down
        //   
      e;titlt.umenoctent = dnt.textContitleEleme   
     ');
umentBtnownloadDocById('dmentent.getEle documoadBtn =onst downl  c
      ;r')ewe('documentViementByIdt.getEl documen =entewerElem const vi   );
    entTitle''viewerDocumId(tBynt.getElemenocumelement = dt titleEons      cModal');
  mentViewertById('documennt.getEle documeonst modal =     c

   eturn;ocument) rif (!d    
    ntId); === docume.idcordd => refind(recorhRecords().tUserHealt this.gent =st documecon       {
  d)documentIt(ocumenewD
    vi }
file);
   aURL(dAsDatader.reare        
        };
again.');
lease try ing file. Pr readalert('Erro      {
      >  = = ()onerror  reader.    };

         ccess');
 lly!', 'sucessfuploaded suc uentoast('Documhis.showT           tessage
 s mcesow suc // Sh               
   
     et(); form.res           nts();
meis.loadDocu   th     al');
    ModdDocumentModal('uploalose this.c
           cument);lthRecord(doaveHea  this.s         
 ;
           }
 ()ring.toISOStew Date()t: ntedA      crea        e,
  n').valutioipmentDescrdocuentById('.getElemcument doon: descripti         
      gs: tags,ta               data
 ed file 64 encodset, // Bat.resulta: e.targeileDa      f        
  le.size,eSize: fifil     
           file.type,Type:   file     
          file.name,Name:file         
       .value,octor')('documentDentByIdetElem: document.goroct           due,
     ate').valtDenyId('documentB.getElemmentte: docu         da    
   ).value,ory'cumentCategntById('dot.getElemeumenategory: doc      c
          tle').value,'documentTiyId(.getElementBment docu   title:          
   d,rrentUser.ihis.cu userId: t            ',
   ment type: 'docu           Id(),
    erategenid: this.           
     ent = {onst docum           c

 ngth > 0);ag.leag => t  .filter(t           rim())
   ag.t t(tag =>map .              t(',')
 pli       .s         .value
')umentTagsd('docyI.getElementBntocumetags = d    const         => {
(e) oad =   reader.onl
      eader();leRr = new Ficonst reade
        rage sto fore64le as basead fi       // R    }

 eturn;
             r0MB.');
   ess than 1 must be l('File size   alert   {
      24 * 1024)  10 * 10 > (file.sizeif       )
  (10MB limite sizek fil Chec
        //
     }urn;
     ret        ');
  load.file to upelect a t('Please ser        ale) {
    if (!fil      
       [0];
   put.files fileInfile =onst 
        centFile');um'docElementById(ocument.getnput = dconst fileI

        ;
        }turn      re      ty();
eportValidi    form.r {
        ity())alideckVif (!form.ch      ;
  mentForm')uploadDocud('tByIlemengetEcument. form = doonst    c) {
    dDocument(loa  up
    }

  '');    `).join(    /div>
 <           </div>
          v>
       </di              
     iv> </d                    ton>
       </but                    
    </i>Delete1">ine me-in-llete-bs="ri-deasi cl         <                    
   }')">idoc.{deteRecord('$Records.delth"healnclick=er" otline-dang-sm btn-ou"btn btns=button clas          <            >
        </button                     dit
     /i>E-1"><line me="ri-edit-class         <i                       >
 d}')"c.i('${documenttDocords.edihRelick="healtry" onc-prima btn-outlinen btn-smss="btton cla<but                          ton>
   </but                    iew
       e-1"></i>Ve mi-eye-lin"r=ass    <i cl                           id}')">
 t('${doc.ocumencords.viewDReick="healthimary" oncltn-sm btn-prtn b"bs= clastton     <bu                 >
      oup w-100"s="btn-gr<div clas                     >
   rd-footer" class="ca      <div            
  div>        </          : ''}
   </p>`escription}ll">${doc.dma-muted stext class="tion ? `<pcripc.des${do                   
       ` : ''}                v>
           </di                   '')}
    oin(.j>`)g}</span">${ta-1 mearyndge bg-seco"bads=as cl `<spantag =>map(gs.${doc.ta                                "mb-2">
v class=    <di                      0 ? `
   length >gs.&& doc.taoc.tags         ${d              v>
       </di        
           e()}</span>e.toUpperCas.fileTyps-1">${docrk mext-daight tg-l bass="badgen cl     <spa                       an>
e}</spNamilel">${doc.fclass="smal<span                        
     /i>e me-1"><le-lins="ri-fi<i clas                       2">
     ="mb-asscldiv    <               </p>
                               ''}
ctor}` :{doc.do>$e me-1"></iser-lin"ri-u<i class=? `<br>octor      ${doc.d                   }
    te(doc.date)tDaforma/i>${this.1"><e-ar-line mcalendclass="ri-i  <                        -2">
   ed small mbext-mutp class="t <                     
   </div>                     
  )}</span>, ' '('-'ceeplary.roc.catego">${dtegory)}adge(doc.cagetCategoryBg-${this."badge bs=as<span cl                       >
     tle}</h5e">${doc.tiard-titlass="c cl       <h5            
         2">t mb-items-startween align-beify-content-ex justss="d-fl    <div cla                   -body">
 s="cardv clas <di               100">
    ss="card h- <div cla          
     -4 mb-4">-lgmd-6 colcol-="ssiv cla  <d       c => `
   ts.map(doenTML = docum.innerH        grid;

a.date))new Date(- ) Date(b.date) => new , bort((a.sments    docu    est first)
te (newy da// Sort b
               }
turn;
      re
             `;       </div>
     
               </div>               .</p>
ssible and acceganizedp them ornts to keel documeicaour medoad yUplext-muted">="t  <p class                     ts</h4>
 o Documen3">N-muted mt-ss="text    <h4 cla                
    i>"></muteday-1 text-ine displtext-lle-"ri-fi  <i class=              >
        r py-5"ext-centess="tcla     <div            >
    "col-12"v class=di          <= `
      ML erHT   grid.inn          {
h === 0).lengtents  if (docum
      );
        grid'ments-docuntById('.getElemeumentocrid = d    const g
    nts) {ments(documeocu    displayD
  }
ts);
  ts(documenumenlayDoc this.disp
       iltering Store for focuments; //ts = dallDocumen this.
       document'); === ' record.typer(record =>().filte