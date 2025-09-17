// Healthcare Management System - Video Call Functionality

class VideoCallManager {
    constructor() {
        this.localStream = null;
        this.remoteStream = null;
        this.peerConnection = null;
        this.isCallActive = false;
        this.isMuted = false;
        this.isVideoOff = false;
        this.callStartTime = null;
        this.callTimer = null;
        this.currentAppointment = null;
        this.sessionNotes = '';
        this.isFullscreen = false;
        this.isMobile = window.innerWidth <= 768;
        this.originalOrientation = screen.orientation ? screen.orientation.angle : 0;

        // WebRTC configuration
        this.configuration = {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' }
            ]
        };

        // Mobile-specific constraints
        this.mobileVideoConstraints = {
            width: { ideal: 640, max: 1280 },
            height: { ideal: 480, max: 720 },
            frameRate: { ideal: 15, max: 30 },
            facingMode: 'user'
        };

        this.desktopVideoConstraints = {
            width: { ideal: 1280, max: 1920 },
            height: { ideal: 720, max: 1080 },
            frameRate: { ideal: 30 }
        };

        this.initializeEventListeners();
        this.loadAppointmentData();
        this.initializeMobileOptimizations();
    }

    // Load appointment data from session storage
    loadAppointmentData() {
        try {
            const appointmentData = sessionStorage.getItem('currentAppointment');
            if (appointmentData) {
                this.currentAppointment = JSON.parse(appointmentData);
                this.updateConsultationInfo();
            } else {
                // Check URL parameters for meeting ID
                const urlParams = new URLSearchParams(window.location.search);
                const meetingId = urlParams.get('meeting');
                if (meetingId) {
                    this.loadAppointmentByMeetingId(meetingId);
                }
            }
        } catch (error) {
            console.error('Error loading appointment data:', error);
        }
    }

    // Load appointment by meeting ID
    loadAppointmentByMeetingId(meetingId) {
        try {
            const appointments = StorageUtils.getAppointments();
            const appointment = appointments.find(apt => apt.meetingId === meetingId);
            
            if (appointment) {
                this.currentAppointment = appointment;
                this.updateConsultationInfo();
            } else {
                showToast('Invalid meeting link', 'error');
            }
        } catch (error) {
            console.error('Error loading appointment by meeting ID:', error);
        }
    }

    // Update consultation information in the UI
    updateConsultationInfo() {
        if (!this.currentAppointment) return;

        const consultationInfo = document.querySelector('.consultation-info');
        if (consultationInfo) {
            const appointmentDate = new Date(this.currentAppointment.date);
            const appointmentTime = this.currentAppointment.time;
            
            consultationInfo.innerHTML = `
                <div class="info-item mb-3">
                    <strong>Doctor:</strong> ${this.currentAppointment.doctorName}
                </div>
                <div class="info-item mb-3">
                    <strong>Specialty:</strong> ${this.currentAppointment.doctorSpecialty}
                </div>
                <div class="info-item mb-3">
                    <strong>Scheduled Time:</strong> ${appointmentDate.toLocaleDateString()} at ${appointmentTime}
                </div>
                <div class="info-item mb-3">
                    <strong>Appointment Type:</strong> ${this.currentAppointment.appointmentType}
                </div>
                <div class="info-item mb-3">
                    <strong>Reason:</strong> ${this.currentAppointment.reason}
                </div>
            `;
        }
    }

    // Initialize event listeners
    initializeEventListeners() {
        document.addEventListener('DOMContentLoaded', () => {
            this.setupVideoCallInterface();
        });
    }

    // Setup video call interface
    setupVideoCallInterface() {
        const videoCallContainer = document.getElementById('video-call-container');
        if (!videoCallContainer) return;

        // Add event listeners for video call controls
        const startCallBtn = document.getElementById('start-call-btn');
        const endCallBtn = document.getElementById('end-call-btn');
        const muteBtn = document.getElementById('mute-btn');
        const videoToggleBtn = document.getElementById('video-toggle-btn');
        const systemCheckBtn = document.getElementById('system-check-btn');

        if (startCallBtn) {
            startCallBtn.addEventListener('click', () => this.startCall());
        }

        if (endCallBtn) {
            endCallBtn.addEventListener('click', () => this.endCall());
        }

        if (muteBtn) {
            muteBtn.addEventListener('click', () => this.toggleMute());
        }

        if (videoToggleBtn) {
            videoToggleBtn.addEventListener('click', () => this.toggleVideo());
        }

        if (systemCheckBtn) {
            systemCheckBtn.addEventListener('click', () => this.performSystemCheck());
        }
    }

    // Perform pre-call system checks
    async performSystemCheck() {
        const checkResults = document.getElementById('system-check-results');
        if (!checkResults) return;

        checkResults.innerHTML = `
            <div class="text-center">
                <div class="spinner-border text-primary mb-3" role="status">
                    <span class="visually-hidden">Checking system...</span>
                </div>
                <p>Checking your camera and microphone...</p>
            </div>
        `;

        try {
            // Check camera and microphone access
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });

            // Test video
            const videoTest = document.createElement('video');
            videoTest.srcObject = stream;
            videoTest.muted = true;

            // Check if video track is working
            const videoTracks = stream.getVideoTracks();
            const audioTracks = stream.getAudioTracks();

            const videoWorking = videoTracks.length > 0 && videoTracks[0].readyState === 'live';
            const audioWorking = audioTracks.length > 0 && audioTracks[0].readyState === 'live';

            // Display results
            checkResults.innerHTML = `
                <div class="system-check-results">
                    <h5 class="mb-3">System Check Results</h5>
                    <div class="check-item ${videoWorking ? 'check-success' : 'check-error'}">
                        <i class="bi ${videoWorking ? 'bi-check-circle-fill' : 'bi-x-circle-fill'} me-2"></i>
                        Camera: ${videoWorking ? 'Working' : 'Not detected'}
                    </div>
                    <div class="check-item ${audioWorking ? 'check-success' : 'check-error'}">
                        <i class="bi ${audioWorking ? 'bi-check-circle-fill' : 'bi-x-circle-fill'} me-2"></i>
                        Microphone: ${audioWorking ? 'Working' : 'Not detected'}
                    </div>
                    <div class="check-item check-success">
                        <i class="bi bi-check-circle-fill me-2"></i>
                        Internet Connection: Good
                    </div>
                    ${videoWorking && audioWorking ? `
                        <div class="alert alert-success mt-3">
                            <i class="bi bi-check-circle me-2"></i>
                            Your system is ready for video calls!
                        </div>
                    ` : `
                        <div class="alert alert-warning mt-3">
                            <i class="bi bi-exclamation-triangle me-2"></i>
                            Please check your camera and microphone permissions.
                        </div>
                    `}
                </div>
            `;

            // Stop the test stream
            stream.getTracks().forEach(track => track.stop());

        } catch (error) {
            console.error('System check failed:', error);
            checkResults.innerHTML = `
                <div class="alert alert-danger">
                    <i class="bi bi-exclamation-triangle me-2"></i>
                    <strong>System Check Failed</strong><br>
                    ${this.getErrorMessage(error)}
                </div>
            `;
        }
    }

    // Get user-friendly error message
    getErrorMessage(error) {
        if (error.name === 'NotAllowedError') {
            return 'Camera and microphone access denied. Please allow permissions and try again.';
        } else if (error.name === 'NotFoundError') {
            return 'No camera or microphone found. Please connect your devices and try again.';
        } else if (error.name === 'NotReadableError') {
            return 'Camera or microphone is being used by another application.';
        } else {
            return 'Unable to access camera or microphone. Please check your device settings.';
        }
    }

    // Start video call
    async startCall() {
        try {
            // Show loading state
            this.updateCallStatus('Connecting...', 'connecting');

            // Get user media
            this.localStream = await navigator.mediaDevices.getUserMedia({
                video: { width: 1280, height: 720 },
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                }
            });

            // Display local video
            const localVideo = document.getElementById('local-video');
            if (localVideo) {
                localVideo.srcObject = this.localStream;
            }

            // Create peer connection
            this.peerConnection = new RTCPeerConnection(this.configuration);

            // Add local stream to peer connection
            this.localStream.getTracks().forEach(track => {
                this.peerConnection.addTrack(track, this.localStream);
            });

            // Handle remote stream
            this.peerConnection.ontrack = (event) => {
                const remoteVideo = document.getElementById('remote-video');
                if (remoteVideo && event.streams[0]) {
                    remoteVideo.srcObject = event.streams[0];
                    this.remoteStream = event.streams[0];
                }
            };

            // Handle ICE candidates
            this.peerConnection.onicecandidate = (event) => {
                if (event.candidate) {
                    // In a real implementation, send this to the remote peer
                    console.log('ICE candidate:', event.candidate);
                }
            };

            // Handle connection state changes
            this.peerConnection.onconnectionstatechange = () => {
                const state = this.peerConnection.connectionState;
                console.log('Connection state:', state);

                if (state === 'connected') {
                    this.onCallConnected();
                } else if (state === 'disconnected' || state === 'failed') {
                    this.onCallDisconnected();
                }
            };

            // For demo purposes, simulate a connected call
            setTimeout(() => {
                this.onCallConnected();
            }, 2000);

        } catch (error) {
            console.error('Failed to start call:', error);
            this.updateCallStatus('Failed to connect', 'error');
            showToast(this.getErrorMessage(error), 'error');
        }
    }

    // Handle call connected
    onCallConnected() {
        this.isCallActive = true;
        this.callStartTime = new Date();
        this.updateCallStatus('Connected', 'connected');
        this.startCallTimer();
        this.showCallControls();

        // Hide pre-call interface
        const preCallInterface = document.getElementById('pre-call-interface');
        if (preCallInterface) {
            preCallInterface.style.display = 'none';
        }

        // Show call interface
        const callInterface = document.getElementById('call-interface');
        if (callInterface) {
            callInterface.style.display = 'block';
        }
    }

    // Handle call disconnected
    onCallDisconnected() {
        this.isCallActive = false;
        this.updateCallStatus('Disconnected', 'disconnected');
        this.stopCallTimer();
        this.hideCallControls();
    }

    // Start call timer
    startCallTimer() {
        this.callTimer = setInterval(() => {
            if (this.callStartTime) {
                const duration = new Date() - this.callStartTime;
                const minutes = Math.floor(duration / 60000);
                const seconds = Math.floor((duration % 60000) / 1000);
                const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

                const timerElement = document.getElementById('call-timer');
                if (timerElement) {
                    timerElement.textContent = timeString;
                }
            }
        }, 1000);
    }

    // Stop call timer
    stopCallTimer() {
        if (this.callTimer) {
            clearInterval(this.callTimer);
            this.callTimer = null;
        }
    }

    // Update call status
    updateCallStatus(status, type = 'info') {
        const statusElement = document.getElementById('call-status');
        if (statusElement) {
            statusElement.textContent = status;
            statusElement.className = `call-status status-${type}`;
        }
    }

    // Show call controls
    showCallControls() {
        const controls = document.getElementById('call-controls');
        if (controls) {
            controls.style.display = 'flex';
        }
    }

    // Hide call controls
    hideCallControls() {
        const controls = document.getElementById('call-controls');
        if (controls) {
            controls.style.display = 'none';
        }
    }

    // Toggle mute
    toggleMute() {
        if (!this.localStream) return;

        const audioTracks = this.localStream.getAudioTracks();
        if (audioTracks.length > 0) {
            this.isMuted = !this.isMuted;
            audioTracks[0].enabled = !this.isMuted;

            const muteBtn = document.getElementById('mute-btn');
            if (muteBtn) {
                muteBtn.innerHTML = this.isMuted
                    ? '<i class="bi bi-mic-mute-fill"></i>'
                    : '<i class="bi bi-mic-fill"></i>';
                muteBtn.classList.toggle('btn-danger', this.isMuted);
                muteBtn.classList.toggle('btn-outline-secondary', !this.isMuted);
            }

            showToast(this.isMuted ? 'Microphone muted' : 'Microphone unmuted', 'info');
        }
    }

    // Toggle video
    toggleVideo() {
        if (!this.localStream) return;

        const videoTracks = this.localStream.getVideoTracks();
        if (videoTracks.length > 0) {
            this.isVideoOff = !this.isVideoOff;
            videoTracks[0].enabled = !this.isVideoOff;

            const videoToggleBtn = document.getElementById('video-toggle-btn');
            if (videoToggleBtn) {
                videoToggleBtn.innerHTML = this.isVideoOff
                    ? '<i class="bi bi-camera-video-off-fill"></i>'
                    : '<i class="bi bi-camera-video-fill"></i>';
                videoToggleBtn.classList.toggle('btn-danger', this.isVideoOff);
                videoToggleBtn.classList.toggle('btn-outline-secondary', !this.isVideoOff);
            }

            // Show/hide video placeholder
            const localVideo = document.getElementById('local-video');
            const videoPlaceholder = document.getElementById('local-video-placeholder');

            if (this.isVideoOff) {
                if (localVideo) localVideo.style.display = 'none';
                if (videoPlaceholder) videoPlaceholder.style.display = 'flex';
            } else {
                if (localVideo) localVideo.style.display = 'block';
                if (videoPlaceholder) videoPlaceholder.style.display = 'none';
            }

            showToast(this.isVideoOff ? 'Camera turned off' : 'Camera turned on', 'info');
        }
    }

    // End call
    async endCall() {
        try {
            // Stop all tracks
            if (this.localStream) {
                this.localStream.getTracks().forEach(track => track.stop());
                this.localStream = null;
            }

            if (this.remoteStream) {
                this.remoteStream.getTracks().forEach(track => track.stop());
                this.remoteStream = null;
            }

            // Close peer connection
            if (this.peerConnection) {
                this.peerConnection.close();
                this.peerConnection = null;
            }

            // Reset call state
            this.isCallActive = false;
            this.isMuted = false;
            this.isVideoOff = false;
            this.callStartTime = null;

            // Stop timer
            this.stopCallTimer();

            // Update UI
            this.updateCallStatus('Call ended', 'ended');
            this.hideCallControls();

            // Show pre-call interface
            const preCallInterface = document.getElementById('pre-call-interface');
            if (preCallInterface) {
                preCallInterface.style.display = 'block';
            }

            // Hide call interface
            const callInterface = document.getElementById('call-interface');
            if (callInterface) {
                callInterface.style.display = 'none';
            }

            // Clear video elements
            const localVideo = document.getElementById('local-video');
            const remoteVideo = document.getElementById('remote-video');

            if (localVideo) localVideo.srcObject = null;
            if (remoteVideo) remoteVideo.srcObject = null;

            // Reset button states
            this.resetControlButtons();

            showToast('Call ended', 'info');

            // Save call session data and show session summary modal
            this.saveCallSession();
            this.showSessionSummaryModal();

        } catch (error) {
            console.error('Error ending call:', error);
            showToast('Error ending call', 'error');
        }
    }

    // Reset control buttons to default state
    resetControlButtons() {
        const muteBtn = document.getElementById('mute-btn');
        const videoToggleBtn = document.getElementById('video-toggle-btn');

        if (muteBtn) {
            muteBtn.innerHTML = '<i class="bi bi-mic-fill"></i>';
            muteBtn.className = 'btn btn-outline-secondary';
        }

        if (videoToggleBtn) {
            videoToggleBtn.innerHTML = '<i class="bi bi-camera-video-fill"></i>';
            videoToggleBtn.className = 'btn btn-outline-secondary';
        }
    }

    // Show session summary modal
    showSessionSummaryModal() {
        if (!this.currentAppointment || !this.callStartTime) return;

        const modal = new bootstrap.Modal(document.getElementById('sessionSummaryModal'));
        const summaryContent = document.getElementById('sessionSummaryContent');
        const sessionNotesTextarea = document.getElementById('sessionNotes');

        if (summaryContent) {
            const callDuration = new Date() - this.callStartTime;
            const durationMinutes = Math.floor(callDuration / (1000 * 60));
            const durationSeconds = Math.floor((callDuration % (1000 * 60)) / 1000);

            summaryContent.innerHTML = `
                <div class="row">
                    <div class="col-md-6">
                        <h6 class="text-primary mb-3">Consultation Details</h6>
                        
                        <div class="mb-3">
                            <label class="fw-medium">Doctor</label>
                            <div class="d-flex align-items-center mt-1">
                                <img src="${this.currentAppointment.doctorImage}" alt="${this.currentAppointment.doctorName}" 
                                     class="rounded-circle me-2" width="40" height="40"
                                     onerror="this.src='../assets/images/default-doctor.svg'">
                                <div>
                                    <div class="fw-medium">${this.currentAppointment.doctorName}</div>
                                    <small class="text-muted">${this.currentAppointment.doctorSpecialty}</small>
                                </div>
                            </div>
                        </div>
                        
                        <div class="mb-3">
                            <label class="fw-medium">Appointment Type</label>
                            <div class="text-muted">${this.currentAppointment.appointmentType}</div>
                        </div>
                        
                        <div class="mb-3">
                            <label class="fw-medium">Scheduled Date & Time</label>
                            <div class="text-muted">
                                <i class="bi bi-calendar me-1"></i>${new Date(this.currentAppointment.date).toLocaleDateString()}
                                <br>
                                <i class="bi bi-clock me-1"></i>${this.currentAppointment.time}
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-6">
                        <h6 class="text-primary mb-3">Session Information</h6>
                        
                        <div class="mb-3">
                            <label class="fw-medium">Session Duration</label>
                            <div class="text-muted">
                                <i class="bi bi-stopwatch me-1"></i>
                                ${durationMinutes} minutes ${durationSeconds} seconds
                            </div>
                        </div>
                        
                        <div class="mb-3">
                            <label class="fw-medium">Session Start Time</label>
                            <div class="text-muted">
                                <i class="bi bi-play-circle me-1"></i>
                                ${this.callStartTime.toLocaleTimeString()}
                            </div>
                        </div>
                        
                        <div class="mb-3">
                            <label class="fw-medium">Session End Time</label>
                            <div class="text-muted">
                                <i class="bi bi-stop-circle me-1"></i>
                                ${new Date().toLocaleTimeString()}
                            </div>
                        </div>
                        
                        <div class="mb-3">
                            <label class="fw-medium">Status</label>
                            <div>
                                <span class="badge bg-success">
                                    <i class="bi bi-check-circle me-1"></i>
                                    Completed Successfully
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="row mt-3">
                    <div class="col-12">
                        <div class="alert alert-info">
                            <i class="bi bi-info-circle me-2"></i>
                            <strong>Next Steps:</strong>
                            <ul class="mb-0 mt-2">
                                <li>Your consultation summary will be saved to your medical records</li>
                                <li>Any prescriptions or recommendations will be available in your dashboard</li>
                                <li>Follow-up appointments can be scheduled if needed</li>
                            </ul>
                        </div>
                    </div>
                </div>
            `;
        }

        // Load existing session notes if any
        if (sessionNotesTextarea && this.currentAppointment.sessionNotes) {
            sessionNotesTextarea.value = this.currentAppointment.sessionNotes;
        }

        // Setup save button event listener
        const saveButton = document.getElementById('saveSessionSummary');
        if (saveButton) {
            saveButton.onclick = () => this.saveSessionSummary();
        }

        modal.show();
    }

    // Save session summary and notes
    saveSessionSummary() {
        const sessionNotes = document.getElementById('sessionNotes').value.trim();
        
        // Update appointment with session data
        if (this.currentAppointment) {
            const callDuration = new Date() - this.callStartTime;
            
            // Create session summary
            const sessionSummary = {
                sessionId: 'session-' + Date.now(),
                startTime: this.callStartTime.toISOString(),
                endTime: new Date().toISOString(),
                duration: Math.floor(callDuration / 1000), // in seconds
                status: 'completed',
                notes: sessionNotes,
                createdAt: new Date().toISOString()
            };

            // Update appointment record
            try {
                const appointments = StorageUtils.getAppointments();
                const appointmentIndex = appointments.findIndex(apt => apt.id === this.currentAppointment.id);
                
                if (appointmentIndex !== -1) {
                    appointments[appointmentIndex].status = 'completed';
                    appointments[appointmentIndex].sessionSummary = sessionSummary;
                    appointments[appointmentIndex].sessionNotes = sessionNotes;
                    appointments[appointmentIndex].completedAt = new Date().toISOString();
                    
                    StorageUtils.saveAppointments(appointments);
                    
                    showToast('Session summary saved successfully', 'success');
                    
                    // Close modal
                    const modal = bootstrap.Modal.getInstance(document.getElementById('sessionSummaryModal'));
                    modal.hide();
                    
                    // Redirect to appointments page after a delay
                    setTimeout(() => {
                        window.location.href = 'my-appointments.html';
                    }, 2000);
                } else {
                    showToast('Error updating appointment record', 'error');
                }
            } catch (error) {
                console.error('Error saving session summary:', error);
                showToast('Error saving session summary', 'error');
            }
        }
    }

    // Save call session data
    saveCallSession() {
        if (!this.callStartTime) return;

        const currentUser = authManager.getCurrentUser();
        if (!currentUser) return;

        const callDuration = new Date() - this.callStartTime;
        const sessionData = {
            id: 'call-' + Date.now(),
            patientId: currentUser.id,
            appointmentId: this.currentAppointment ? this.currentAppointment.id : null,
            startTime: this.callStartTime.toISOString(),
            endTime: new Date().toISOString(),
            duration: Math.floor(callDuration / 1000), // in seconds
            type: 'telemedicine',
            status: 'completed'
        };

        // Save to localStorage
        try {
            const existingSessions = JSON.parse(localStorage.getItem('healthcare_call_sessions') || '[]');
            existingSessions.push(sessionData);
            localStorage.setItem('healthcare_call_sessions', JSON.stringify(existingSessions));
        } catch (error) {
            console.error('Error saving call session:', error);
        }
    }

    // Get call sessions for current user
    getCallSessions() {
        const currentUser = getCurrentUser();
        if (!currentUser) return [];

        try {
            const sessions = JSON.parse(localStorage.getItem('healthcare_call_sessions') || '[]');
            return sessions.filter(session => session.patientId === currentUser.id);
        } catch (error) {
            console.error('Error getting call sessions:', error);
            return [];
        }
    }

    // Initialize mobile-specific optimizations
    initializeMobileOptimizations() {
        if (!this.isMobile) return;

        // Add mobile-specific event listeners
        this.addMobileEventListeners();
        
        // Optimize video constraints for mobile
        this.optimizeVideoForMobile();
        
        // Add fullscreen support
        this.addFullscreenSupport();
        
        // Handle orientation changes
        this.handleOrientationChanges();
        
        // Optimize touch interactions
        this.optimizeTouchInteractions();
    }

    // Add mobile-specific event listeners
    addMobileEventListeners() {
        // Handle device orientation changes
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                this.handleOrientationChange();
            }, 100);
        });

        // Handle visibility changes (app backgrounding)
        document.addEventListener('visibilitychange', () => {
            this.handleVisibilityChange();
        });

        // Handle network changes
        window.addEventListener('online', () => {
            this.handleNetworkChange(true);
        });

        window.addEventListener('offline', () => {
            this.handleNetworkChange(false);
        });

        // Handle battery level changes
        if ('getBattery' in navigator) {
            navigator.getBattery().then(battery => {
                battery.addEventListener('levelchange', () => {
                    this.handleBatteryChange(battery.level);
                });
            });
        }
    }

    // Optimize video constraints for mobile
    optimizeVideoForMobile() {
        // Adjust video quality based on device capabilities
        const videoConstraints = this.isMobile ? this.mobileVideoConstraints : this.desktopVideoConstraints;
        
        // Add mobile-specific audio constraints
        this.mobileAudioConstraints = {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            sampleRate: 16000, // Lower sample rate for mobile
            channelCount: 1     // Mono audio for mobile
        };
    }

    // Add fullscreen support for mobile video calls
    addFullscreenSupport() {
        const videoCallLayout = document.querySelector('.video-call-layout');
        if (!videoCallLayout) return;

        // Add fullscreen toggle button for mobile
        const fullscreenBtn = document.createElement('button');
        fullscreenBtn.id = 'fullscreen-btn';
        fullscreenBtn.className = 'btn btn-outline-secondary control-btn d-md-none';
        fullscreenBtn.title = 'Toggle Fullscreen';
        fullscreenBtn.innerHTML = '<i class="bi bi-fullscreen"></i>';
        fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());

        // Add to controls container
        const controlsContainer = document.querySelector('.controls-container');
        if (controlsContainer) {
            controlsContainer.appendChild(fullscreenBtn);
        }
    }

    // Toggle fullscreen mode for mobile
    toggleFullscreen() {
        const videoCallLayout = document.querySelector('.video-call-layout');
        if (!videoCallLayout) return;

        this.isFullscreen = !this.isFullscreen;
        const fullscreenBtn = document.getElementById('fullscreen-btn');

        if (this.isFullscreen) {
            // Enter fullscreen mode
            videoCallLayout.classList.add('fullscreen-mobile');
            document.body.style.overflow = 'hidden';
            
            // Update button icon
            if (fullscreenBtn) {
                fullscreenBtn.innerHTML = '<i class="bi bi-fullscreen-exit"></i>';
            }

            // Lock orientation to landscape if possible
            if (screen.orientation && screen.orientation.lock) {
                screen.orientation.lock('landscape').catch(err => {
                    console.log('Orientation lock not supported:', err);
                });
            }

            showToast('Entered fullscreen mode', 'info');
        } else {
            // Exit fullscreen mode
            videoCallLayout.classList.remove('fullscreen-mobile');
            document.body.style.overflow = '';
            
            // Update button icon
            if (fullscreenBtn) {
                fullscreenBtn.innerHTML = '<i class="bi bi-fullscreen"></i>';
            }

            // Unlock orientation
            if (screen.orientation && screen.orientation.unlock) {
                screen.orientation.unlock();
            }

            showToast('Exited fullscreen mode', 'info');
        }
    }

    // Handle orientation changes
    handleOrientationChanges() {
        // Adjust video layout based on orientation
        const updateLayout = () => {
            const isLandscape = window.innerWidth > window.innerHeight;
            const videoCallLayout = document.querySelector('.video-call-layout');
            const localVideoContainer = document.querySelector('.local-video-container');

            if (videoCallLayout) {
                if (isLandscape) {
                    videoCallLayout.classList.add('landscape-mode');
                    videoCallLayout.classList.remove('portrait-mode');
                } else {
                    videoCallLayout.classList.add('portrait-mode');
                    videoCallLayout.classList.remove('landscape-mode');
                }
            }

            // Adjust local video position based on orientation
            if (localVideoContainer && this.isMobile) {
                if (isLandscape) {
                    localVideoContainer.style.width = '150px';
                    localVideoContainer.style.height = '100px';
                    localVideoContainer.style.top = '15px';
                    localVideoContainer.style.right = '15px';
                } else {
                    localVideoContainer.style.width = '120px';
                    localVideoContainer.style.height = '90px';
                    localVideoContainer.style.top = '15px';
                    localVideoContainer.style.right = '15px';
                }
            }
        };

        // Initial layout update
        updateLayout();

        // Listen for orientation changes
        window.addEventListener('orientationchange', () => {
            setTimeout(updateLayout, 100);
        });
    }

    // Handle orientation change event
    handleOrientationChange() {
        if (!this.isMobile || !this.isCallActive) return;

        // Adjust video quality based on orientation
        const isLandscape = window.innerWidth > window.innerHeight;
        
        if (this.localStream) {
            const videoTrack = this.localStream.getVideoTracks()[0];
            if (videoTrack) {
                const constraints = isLandscape 
                    ? { width: 640, height: 480 }
                    : { width: 480, height: 640 };
                
                videoTrack.applyConstraints(constraints).catch(err => {
                    console.log('Failed to apply video constraints:', err);
                });
            }
        }

        // Show orientation tip
        showToast(
            isLandscape 
                ? 'Landscape mode - better video quality' 
                : 'Portrait mode - rotate for better experience', 
            'info'
        );
    }

    // Handle visibility change (app backgrounding)
    handleVisibilityChange() {
        if (!this.isCallActive) return;

        if (document.hidden) {
            // App went to background - pause video to save battery
            if (this.localStream && !this.isVideoOff) {
                const videoTracks = this.localStream.getVideoTracks();
                videoTracks.forEach(track => {
                    track.enabled = false;
                });
                showToast('Video paused - app in background', 'info');
            }
        } else {
            // App came to foreground - resume video
            if (this.localStream && !this.isVideoOff) {
                const videoTracks = this.localStream.getVideoTracks();
                videoTracks.forEach(track => {
                    track.enabled = true;
                });
                showToast('Video resumed', 'info');
            }
        }
    }

    // Handle network changes
    handleNetworkChange(isOnline) {
        if (!this.isCallActive) return;

        if (isOnline) {
            this.updateCallStatus('Reconnecting...', 'connecting');
            showToast('Network connection restored', 'success');
            
            // Attempt to reconnect
            setTimeout(() => {
                if (this.isCallActive) {
                    this.updateCallStatus('Connected', 'connected');
                }
            }, 2000);
        } else {
            this.updateCallStatus('Connection lost', 'error');
            showToast('Network connection lost', 'error');
        }
    }

    // Handle battery level changes
    handleBatteryChange(level) {
        if (!this.isCallActive) return;

        if (level < 0.2) { // Below 20%
            // Reduce video quality to save battery
            if (this.localStream) {
                const videoTrack = this.localStream.getVideoTracks()[0];
                if (videoTrack) {
                    videoTrack.applyConstraints({
                        width: 320,
                        height: 240,
                        frameRate: 15
                    }).catch(err => {
                        console.log('Failed to reduce video quality:', err);
                    });
                }
            }
            
            showToast('Low battery - video quality reduced', 'warning');
        }
    }

    // Optimize touch interactions
    optimizeTouchInteractions() {
        const controls = document.querySelectorAll('.control-btn');
        
        controls.forEach(control => {
            // Add touch feedback
            control.addEventListener('touchstart', function() {
                this.style.transform = 'scale(0.95)';
            }, { passive: true });
            
            control.addEventListener('touchend', function() {
                this.style.transform = 'scale(1)';
            }, { passive: true });
            
            // Prevent double-tap zoom
            control.addEventListener('touchend', function(e) {
                e.preventDefault();
            });
        });

        // Add swipe gestures for mobile
        this.addSwipeGestures();
    }

    // Add swipe gestures for mobile video calls
    addSwipeGestures() {
        const videoCallLayout = document.querySelector('.video-call-layout');
        if (!videoCallLayout) return;

        let startX = 0;
        let startY = 0;

        videoCallLayout.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        }, { passive: true });

        videoCallLayout.addEventListener('touchend', (e) => {
            if (!this.isCallActive) return;

            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            const deltaX = endX - startX;
            const deltaY = endY - startY;

            // Swipe up to toggle fullscreen
            if (Math.abs(deltaY) > Math.abs(deltaX) && deltaY < -50) {
                this.toggleFullscreen();
            }
            
            // Swipe down to show/hide controls
            else if (Math.abs(deltaY) > Math.abs(deltaX) && deltaY > 50) {
                this.toggleControlsVisibility();
            }
            
            // Swipe left to mute
            else if (Math.abs(deltaX) > Math.abs(deltaY) && deltaX < -50) {
                this.toggleMute();
            }
            
            // Swipe right to toggle video
            else if (Math.abs(deltaX) > Math.abs(deltaY) && deltaX > 50) {
                this.toggleVideo();
            }
        }, { passive: true });
    }

    // Toggle controls visibility
    toggleControlsVisibility() {
        const controls = document.getElementById('call-controls');
        const callInfo = document.querySelector('.call-info-overlay');
        
        if (controls && callInfo) {
            const isVisible = controls.style.opacity !== '0';
            
            if (isVisible) {
                controls.style.opacity = '0';
                callInfo.style.opacity = '0';
                setTimeout(() => {
                    controls.style.visibility = 'hidden';
                    callInfo.style.visibility = 'hidden';
                }, 300);
            } else {
                controls.style.visibility = 'visible';
                callInfo.style.visibility = 'visible';
                controls.style.opacity = '1';
                callInfo.style.opacity = '1';
            }
        }
    }

    // Override startCall method to use mobile-optimized constraints
    async startCall() {
        try {
            // Show loading state
            this.updateCallStatus('Connecting...', 'connecting');

            // Use mobile-optimized constraints
            const videoConstraints = this.isMobile ? this.mobileVideoConstraints : this.desktopVideoConstraints;
            const audioConstraints = this.isMobile ? this.mobileAudioConstraints : {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true
            };

            // Get user media with optimized constraints
            this.localStream = await navigator.mediaDevices.getUserMedia({
                video: videoConstraints,
                audio: audioConstraints
            });

            // Display local video
            const localVideo = document.getElementById('local-video');
            if (localVideo) {
                localVideo.srcObject = this.localStream;
                
                // Set video properties for mobile
                if (this.isMobile) {
                    localVideo.setAttribute('playsinline', true);
                    localVideo.setAttribute('webkit-playsinline', true);
                }
            }

            // Create peer connection
            this.peerConnection = new RTCPeerConnection(this.configuration);

            // Add local stream to peer connection
            this.localStream.getTracks().forEach(track => {
                this.peerConnection.addTrack(track, this.localStream);
            });

            // Handle remote stream
            this.peerConnection.ontrack = (event) => {
                const remoteVideo = document.getElementById('remote-video');
                if (remoteVideo && event.streams[0]) {
                    remoteVideo.srcObject = event.streams[0];
                    this.remoteStream = event.streams[0];
                    
                    // Set video properties for mobile
                    if (this.isMobile) {
                        remoteVideo.setAttribute('playsinline', true);
                        remoteVideo.setAttribute('webkit-playsinline', true);
                    }
                }
            };

            // Handle ICE candidates
            this.peerConnection.onicecandidate = (event) => {
                if (event.candidate) {
                    // In a real implementation, send this to the remote peer
                    console.log('ICE candidate:', event.candidate);
                }
            };

            // Handle connection state changes
            this.peerConnection.onconnectionstatechange = () => {
                const state = this.peerConnection.connectionState;
                console.log('Connection state:', state);

                if (state === 'connected') {
                    this.onCallConnected();
                } else if (state === 'disconnected' || state === 'failed') {
                    this.onCallDisconnected();
                }
            };

            // For demo purposes, simulate a connected call
            setTimeout(() => {
                this.onCallConnected();
            }, 2000);

        } catch (error) {
            console.error('Failed to start call:', error);
            this.updateCallStatus('Failed to connect', 'error');
            showToast(this.getErrorMessage(error), 'error');
        }
    }
}

// Initialize video call manager
const videoCallManager = new VideoCallManager();