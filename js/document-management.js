/**
 * Document Management Extension for Health Records
 * Handles document upload, viewing, categorization, and PDF report generation
 */

// Extend the HealthRecordsManager class with document management functionality
HealthRecordsManager.prototype.loadDocuments = function() {
    const documents = this.getUserHealthRecords().filter(record => record.type === 'document');
    this.allDocuments = documents; // Store for filtering
    this.displayDocuments(documents);
};

HealthRecordsManager.prototype.displayDocuments = function(documents) {
    const grid = document.getElementById('documents-grid');
    
    if (documents.length === 0) {
        grid.innerHTML = `
            <div class="col-12">
                <div class="text-center py-5">
                    <i class="ri-file-text-line display-1 text-muted"></i>
                    <h4 class="text-muted mt-3">No Documents</h4>
                    <p class="text-muted">Upload your medical documents to keep them organized and accessible.</p>
                </div>
            </div>
        `;
        return;
    }

    // Sort by date (newest first)
    documents.sort((a, b) => new Date(b.date) - new Date(a.date));

    grid.innerHTML = documents.map(doc => `
        <div class="col-md-6 col-lg-4 mb-4">
            <div class="card h-100">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h5 class="card-title">${doc.title}</h5>
                        <span class="badge bg-${this.getCategoryBadge(doc.category)}">${doc.category.replace('-', ' ')}</span>
                    </div>
                    <p class="text-muted small mb-2">
                        <i class="ri-calendar-line me-1"></i>${this.formatDate(doc.date)}
                        ${doc.doctor ? `<br><i class="ri-user-line me-1"></i>${doc.doctor}` : ''}
                    </p>
                    <div class="mb-2">
                        <i class="ri-file-line me-1"></i>
                        <span class="small">${doc.fileName}</span>
                        <span class="badge bg-light text-dark ms-1">${doc.fileType.split('/')[1].toUpperCase()}</span>
                    </div>
                    ${doc.tags && doc.tags.length > 0 ? `
                        <div class="mb-2">
                            ${doc.tags.map(tag => `<span class="badge bg-secondary me-1">${tag}</span>`).join('')}
                        </div>
                    ` : ''}
                    ${doc.description ? `<p class="text-muted small">${doc.description}</p>` : ''}
                </div>
                <div class="card-footer">
                    <div class="btn-group w-100">
                        <button class="btn btn-sm btn-primary" onclick="healthRecords.viewDocument('${doc.id}')">
                            <i class="ri-eye-line me-1"></i>View
                        </button>
                        <button class="btn btn-sm btn-outline-primary" onclick="healthRecords.editDocument('${doc.id}')">
                            <i class="ri-edit-line me-1"></i>Edit
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="healthRecords.deleteRecord('${doc.id}')">
                            <i class="ri-delete-bin-line me-1"></i>Delete
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
};

HealthRecordsManager.prototype.uploadDocument = function() {
    const form = document.getElementById('uploadDocumentForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const fileInput = document.getElementById('documentFile');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Please select a file to upload.');
        return;
    }

    // Check file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB.');
        return;
    }

    // Read file as base64 for storage
    const reader = new FileReader();
    reader.onload = (e) => {
        const tags = document.getElementById('documentTags').value
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag.length > 0);

        const document = {
            id: this.generateId(),
            type: 'document',
            userId: this.currentUser.id,
            title: document.getElementById('documentTitle').value,
            category: document.getElementById('documentCategory').value,
            date: document.getElementById('documentDate').value,
            doctor: document.getElementById('documentDoctor').value,
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size,
            fileData: e.target.result, // Base64 encoded file data
            tags: tags,
            description: document.getElementById('documentDescription').value,
            createdAt: new Date().toISOString()
        };

        this.saveHealthRecord(document);
        this.closeModal('uploadDocumentModal');
        this.loadDocuments();
        form.reset();
        
        // Show success message
        this.showToast('Document uploaded successfully!', 'success');
    };

    reader.onerror = () => {
        alert('Error reading file. Please try again.');
    };

    reader.readAsDataURL(file);
};

HealthRecordsManager.prototype.viewDocument = function(documentId) {
    const document = this.getUserHealthRecords().find(record => record.id === documentId);
    if (!document) return;

    const modal = document.getElementById('documentViewerModal');
    const titleElement = document.getElementById('viewerDocumentTitle');
    const viewerElement = document.getElementById('documentViewer');
    const downloadBtn = document.getElementById('downloadDocumentBtn');

    titleElement.textContent = document.title;
    
    // Set up download functionality
    downloadBtn.onclick = () => this.downloadDocument(documentId);

    // Display document based on type
    if (document.fileType.startsWith('image/')) {
        viewerElement.innerHTML = `
            <img src="${document.fileData}" class="img-fluid" alt="${document.title}" style="max-height: 70vh;">
        `;
    } else if (document.fileType === 'application/pdf') {
        viewerElement.innerHTML = `
            <embed src="${document.fileData}" type="application/pdf" width="100%" height="600px">
            <p class="mt-3">If the PDF doesn't display, <a href="${document.fileData}" target="_blank">click here to open it in a new tab</a>.</p>
        `;
    } else {
        viewerElement.innerHTML = `
            <div class="text-center py-5">
                <i class="ri-file-line display-1 text-muted"></i>
                <h4 class="mt-3">${document.fileName}</h4>
                <p class="text-muted">Preview not available for this file type.</p>
                <button class="btn btn-primary" onclick="healthRecords.downloadDocument('${documentId}')">
                    <i class="ri-download-line me-1"></i>Download File
                </button>
            </div>
        `;
    }

    // Show modal
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
};

HealthRecordsManager.prototype.editDocument = function(documentId) {
    const document = this.getUserHealthRecords().find(record => record.id === documentId);
    if (!document) return;

    // Populate edit form
    document.getElementById('editDocumentId').value = document.id;
    document.getElementById('editDocumentTitle').value = document.title;
    document.getElementById('editDocumentCategory').value = document.category;
    document.getElementById('editDocumentDate').value = document.date;
    document.getElementById('editDocumentDoctor').value = document.doctor || '';
    document.getElementById('editDocumentTags').value = document.tags ? document.tags.join(', ') : '';
    document.getElementById('editDocumentDescription').value = document.description || '';

    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('editDocumentModal'));
    modal.show();
};

HealthRecordsManager.prototype.saveDocumentChanges = function() {
    const form = document.getElementById('editDocumentForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const documentId = document.getElementById('editDocumentId').value;
    const allRecords = StorageUtils.getHealthRecords();
    const documentIndex = allRecords.findIndex(record => record.id === documentId);

    if (documentIndex === -1) return;

    const tags = document.getElementById('editDocumentTags').value
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

    // Update document
    allRecords[documentIndex] = {
        ...allRecords[documentIndex],
        title: document.getElementById('editDocumentTitle').value,
        category: document.getElementById('editDocumentCategory').value,
        date: document.getElementById('editDocumentDate').value,
        doctor: document.getElementById('editDocumentDoctor').value,
        tags: tags,
        description: document.getElementById('editDocumentDescription').value,
        updatedAt: new Date().toISOString()
    };

    StorageUtils.saveHealthRecords(allRecords);
    this.closeModal('editDocumentModal');
    this.loadDocuments();
    
    this.showToast('Document updated successfully!', 'success');
};

HealthRecordsManager.prototype.downloadDocument = function(documentId) {
    const document = this.getUserHealthRecords().find(record => record.id === documentId);
    if (!document) return;

    // Create download link
    const link = document.createElement('a');
    link.href = document.fileData;
    link.download = document.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

HealthRecordsManager.prototype.applyDocumentFilters = function() {
    if (!this.allDocuments) return;

    const categoryFilter = document.getElementById('documentCategoryFilter').value;
    const tagFilter = document.getElementById('documentTagFilter').value.toLowerCase();
    const dateFilter = document.getElementById('documentDateFilter').value;

    let filteredDocuments = this.allDocuments;

    // Apply category filter
    if (categoryFilter) {
        filteredDocuments = filteredDocuments.filter(doc => doc.category === categoryFilter);
    }

    // Apply tag filter
    if (tagFilter) {
        filteredDocuments = filteredDocuments.filter(doc => 
            doc.tags && doc.tags.some(tag => tag.toLowerCase().includes(tagFilter))
        );
    }

    // Apply date filter
    if (dateFilter) {
        const now = new Date();
        let cutoffDate;

        switch(dateFilter) {
            case 'last-week':
                cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'last-month':
                cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                break;
            case 'last-3-months':
                cutoffDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                break;
            case 'last-year':
                cutoffDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
                break;
            default:
                cutoffDate = null;
        }

        if (cutoffDate) {
            filteredDocuments = filteredDocuments.filter(doc => 
                new Date(doc.date) >= cutoffDate
            );
        }
    }

    this.displayDocuments(filteredDocuments);
};

HealthRecordsManager.prototype.clearDocumentFilters = function() {
    document.getElementById('documentCategoryFilter').value = '';
    document.getElementById('documentTagFilter').value = '';
    document.getElementById('documentDateFilter').value = '';
    this.displayDocuments(this.allDocuments);
};

HealthRecordsManager.prototype.generateHealthReport = function() {
    const allRecords = this.getUserHealthRecords();
    
    // Create PDF content
    const reportContent = this.createReportContent(allRecords);
    
    // Generate PDF using simple HTML to PDF conversion
    this.createPDFReport(reportContent);
};

HealthRecordsManager.prototype.createReportContent = function(records) {
    const medicalRecords = records.filter(r => r.type === 'medical-record');
    const prescriptions = records.filter(r => r.type === 'prescription');
    const metrics = records.filter(r => r.type === 'health-metric');
    const testResults = records.filter(r => r.type === 'test-result');
    const documents = records.filter(r => r.type === 'document');

    return `
        <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #007bff; padding-bottom: 20px;">
                <h1 style="color: #007bff; margin: 0;">Health Summary Report</h1>
                <p style="margin: 10px 0; color: #666;">Patient: ${this.currentUser.firstName} ${this.currentUser.lastName}</p>
                <p style="margin: 0; color: #666;">Generated on: ${new Date().toLocaleDateString()}</p>
            </div>

            <div style="margin-bottom: 30px;">
                <h2 style="color: #007bff; border-bottom: 1px solid #ddd; padding-bottom: 10px;">Patient Information</h2>
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 8px; font-weight: bold;">Name:</td>
                        <td style="padding: 8px;">${this.currentUser.firstName} ${this.currentUser.lastName}</td>
                    </tr>
                    <tr style="background-color: #f8f9fa;">
                        <td style="padding: 8px; font-weight: bold;">Email:</td>
                        <td style="padding: 8px;">${this.currentUser.email}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; font-weight: bold;">Date of Birth:</td>
                        <td style="padding: 8px;">${this.currentUser.dateOfBirth || 'Not provided'}</td>
                    </tr>
                </table>
            </div>

            ${medicalRecords.length > 0 ? `
            <div style="margin-bottom: 30px;">
                <h2 style="color: #007bff; border-bottom: 1px solid #ddd; padding-bottom: 10px;">Medical History</h2>
                ${medicalRecords.sort((a, b) => new Date(b.date) - new Date(a.date)).map(record => `
                    <div style="margin-bottom: 15px; padding: 15px; border: 1px solid #ddd; border-radius: 5px;">
                        <h4 style="margin: 0 0 10px 0; color: #333;">${record.title}</h4>
                        <p style="margin: 5px 0; color: #666;"><strong>Date:</strong> ${this.formatDate(record.date)}</p>
                        <p style="margin: 5px 0; color: #666;"><strong>Type:</strong> ${record.recordType}</p>
                        ${record.doctor ? `<p style="margin: 5px 0; color: #666;"><strong>Provider:</strong> ${record.doctor}</p>` : ''}
                        <p style="margin: 10px 0 0 0;">${record.description}</p>
                    </div>
                `).join('')}
            </div>
            ` : ''}

            ${prescriptions.length > 0 ? `
            <div style="margin-bottom: 30px;">
                <h2 style="color: #007bff; border-bottom: 1px solid #ddd; padding-bottom: 10px;">Current Prescriptions</h2>
                <table style="width: 100%; border-collapse: collapse; border: 1px solid #ddd;">
                    <thead>
                        <tr style="background-color: #f8f9fa;">
                            <th style="padding: 12px; text-align: left; border-bottom: 1px solid #ddd;">Medication</th>
                            <th style="padding: 12px; text-align: left; border-bottom: 1px solid #ddd;">Dosage</th>
                            <th style="padding: 12px; text-align: left; border-bottom: 1px solid #ddd;">Frequency</th>
                            <th style="padding: 12px; text-align: left; border-bottom: 1px solid #ddd;">Prescribed</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${prescriptions.sort((a, b) => new Date(b.date) - new Date(a.date)).map((prescription, index) => `
                            <tr style="${index % 2 === 0 ? 'background-color: #f8f9fa;' : ''}">
                                <td style="padding: 12px; border-bottom: 1px solid #ddd;">${prescription.medicationName}</td>
                                <td style="padding: 12px; border-bottom: 1px solid #ddd;">${prescription.dosage}</td>
                                <td style="padding: 12px; border-bottom: 1px solid #ddd;">${prescription.frequency.replace('-', ' ')}</td>
                                <td style="padding: 12px; border-bottom: 1px solid #ddd;">${this.formatDate(prescription.date)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            ` : ''}

            ${testResults.length > 0 ? `
            <div style="margin-bottom: 30px;">
                <h2 style="color: #007bff; border-bottom: 1px solid #ddd; padding-bottom: 10px;">Recent Test Results</h2>
                ${testResults.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10).map(test => `
                    <div style="margin-bottom: 15px; padding: 15px; border: 1px solid #ddd; border-radius: 5px;">
                        <h4 style="margin: 0 0 10px 0; color: #333;">${test.testName}</h4>
                        <p style="margin: 5px 0; color: #666;"><strong>Date:</strong> ${this.formatDate(test.date)}</p>
                        <p style="margin: 5px 0; color: #666;"><strong>Type:</strong> ${test.testType.replace('-', ' ')}</p>
                        <p style="margin: 5px 0; color: #666;"><strong>Status:</strong> ${test.status.replace('-', ' ')}</p>
                        <p style="margin: 10px 0 0 0;"><strong>Results:</strong> ${test.results}</p>
                    </div>
                `).join('')}
            </div>
            ` : ''}

            ${documents.length > 0 ? `
            <div style="margin-bottom: 30px;">
                <h2 style="color: #007bff; border-bottom: 1px solid #ddd; padding-bottom: 10px;">Document Summary</h2>
                <table style="width: 100%; border-collapse: collapse; border: 1px solid #ddd;">
                    <thead>
                        <tr style="background-color: #f8f9fa;">
                            <th style="padding: 12px; text-align: left; border-bottom: 1px solid #ddd;">Document</th>
                            <th style="padding: 12px; text-align: left; border-bottom: 1px solid #ddd;">Category</th>
                            <th style="padding: 12px; text-align: left; border-bottom: 1px solid #ddd;">Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${documents.sort((a, b) => new Date(b.date) - new Date(a.date)).map((doc, index) => `
                            <tr style="${index % 2 === 0 ? 'background-color: #f8f9fa;' : ''}">
                                <td style="padding: 12px; border-bottom: 1px solid #ddd;">${doc.title}</td>
                                <td style="padding: 12px; border-bottom: 1px solid #ddd;">${doc.category.replace('-', ' ')}</td>
                                <td style="padding: 12px; border-bottom: 1px solid #ddd;">${this.formatDate(doc.date)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            ` : ''}

            <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #666;">
                <p style="margin: 0;">This report was generated automatically from your health records.</p>
                <p style="margin: 5px 0 0 0;">Please consult with your healthcare provider for medical advice.</p>
            </div>
        </div>
    `;
};

HealthRecordsManager.prototype.createPDFReport = function(content) {
    // Create a new window with the report content
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Health Summary Report</title>
            <style>
                @media print {
                    body { margin: 0; }
                    .no-print { display: none; }
                }
            </style>
        </head>
        <body>
            <div class="no-print" style="padding: 20px; text-align: center; background-color: #f8f9fa; border-bottom: 1px solid #ddd;">
                <button onclick="window.print()" style="padding: 10px 20px; background-color: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer; margin-right: 10px;">Print Report</button>
                <button onclick="window.close()" style="padding: 10px 20px; background-color: #6c757d; color: white; border: none; border-radius: 5px; cursor: pointer;">Close</button>
            </div>
            ${content}
        </body>
        </html>
    `);
    printWindow.document.close();
};

HealthRecordsManager.prototype.getCategoryBadge = function(category) {
    const badges = {
        'lab-results': 'primary',
        'imaging': 'info',
        'prescriptions': 'success',
        'insurance': 'warning',
        'referrals': 'secondary',
        'discharge-summary': 'danger',
        'other': 'dark'
    };
    return badges[category] || 'secondary';
};

HealthRecordsManager.prototype.showToast = function(message, type = 'info') {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type} border-0`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">${message}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;

    // Add to page
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        document.body.appendChild(toastContainer);
    }

    toastContainer.appendChild(toast);

    // Show toast
    const bootstrapToast = new bootstrap.Toast(toast);
    bootstrapToast.show();

    // Remove from DOM after hiding
    toast.addEventListener('hidden.bs.toast', () => {
        toast.remove();
    });
};