/**
 * Authentication management for healthcare system
 * Handles user registration, login, logout, and session management
 */

class AuthManager {
    constructor() {
        this.storageKey = 'healthcare_users';
        this.sessionKey = 'healthcare_session';
        this.currentUserKey = 'healthcare_currentUser';
    }

    /**
     * Hash password using a simple client-side hashing
     * Note: In production, use proper server-side hashing
     */
    hashPassword(password) {
        // Simple client-side hashing for demo purposes
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash).toString(16);
    }

    /**
     * Validate email format
     */
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Validate password strength
     */
    validatePassword(password) {
        return password && password.length >= 8;
    }

    /**
     * Get all registered users
     */
    getUsers() {
        try {
            const users = localStorage.getItem(this.storageKey);
            return users ? JSON.parse(users) : [];
        } catch (error) {
            console.error('Error getting users:', error);
            return [];
        }
    }

    /**
     * Save users to localStorage
     */
    saveUsers(users) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(users));
            return true;
        } catch (error) {
            console.error('Error saving users:', error);
            return false;
        }
    }

    /**
     * Register a new user
     */
    register(userData) {
        try {
            // Validate required fields
            if (!userData.firstName || !userData.lastName || !userData.email || !userData.password) {
                return { success: false, message: 'All fields are required' };
            }

            // Validate email format
            if (!this.validateEmail(userData.email)) {
                return { success: false, message: 'Please enter a valid email address' };
            }

            // Validate password strength
            if (!this.validatePassword(userData.password)) {
                return { success: false, message: 'Password must be at least 8 characters long' };
            }

            // Check if user already exists
            const users = this.getUsers();
            const existingUser = users.find(user => user.email === userData.email);
            
            if (existingUser) {
                return { success: false, message: 'Email already registered' };
            }

            // Create new user
            const newUser = {
                id: 'user_' + Date.now(),
                firstName: userData.firstName,
                lastName: userData.lastName,
                email: userData.email,
                phone: userData.phone || '',
                dateOfBirth: userData.dateOfBirth || '',
                password: this.hashPassword(userData.password),
                profileImage: '',
                createdAt: new Date().toISOString(),
                lastLogin: null
            };

            // Add user to users array
            users.push(newUser);
            
            // Save users
            if (this.saveUsers(users)) {
                return { success: true, message: 'Registration successful', user: newUser };
            } else {
                return { success: false, message: 'Failed to save user data' };
            }

        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, message: 'Registration failed. Please try again.' };
        }
    }

    /**
     * Login user
     */
    login(email, password, rememberMe = false) {
        try {
            // Validate input
            if (!email || !password) {
                return { success: false, message: 'Email and password are required' };
            }

            // Get users
            const users = this.getUsers();
            const user = users.find(u => u.email === email);

            if (!user) {
                return { success: false, message: 'Invalid email or password' };
            }

            // Check password
            const hashedPassword = this.hashPassword(password);
            if (user.password !== hashedPassword) {
                return { success: false, message: 'Invalid email or password' };
            }

            // Update last login
            user.lastLogin = new Date().toISOString();
            this.saveUsers(users);

            // Create session with appropriate expiration
            const sessionDuration = rememberMe ? (30 * 24 * 60 * 60 * 1000) : (24 * 60 * 60 * 1000); // 30 days or 24 hours
            const sessionData = {
                userId: user.id,
                email: user.email,
                loginTime: Date.now(),
                expiresAt: Date.now() + sessionDuration,
                rememberMe: rememberMe
            };

            // Save session and current user
            localStorage.setItem(this.sessionKey, JSON.stringify(sessionData));
            localStorage.setItem(this.currentUserKey, JSON.stringify({
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phone: user.phone,
                dateOfBirth: user.dateOfBirth,
                profileImage: user.profileImage
            }));

            return { success: true, message: 'Login successful', user: user };

        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'Login failed. Please try again.' };
        }
    }

    /**
     * Logout user
     */
    logout() {
        try {
            localStorage.removeItem(this.sessionKey);
            localStorage.removeItem(this.currentUserKey);
            return { success: true, message: 'Logged out successfully' };
        } catch (error) {
            console.error('Logout error:', error);
            return { success: false, message: 'Logout failed' };
        }
    }

    /**
     * Get current logged-in user
     */
    getCurrentUser() {
        try {
            const currentUser = localStorage.getItem(this.currentUserKey);
            const session = localStorage.getItem(this.sessionKey);

            if (!currentUser || !session) {
                return null;
            }

            const sessionData = JSON.parse(session);
            
            // Check if session is expired
            if (Date.now() > sessionData.expiresAt) {
                this.logout();
                return null;
            }

            return JSON.parse(currentUser);
        } catch (error) {
            console.error('Error getting current user:', error);
            return null;
        }
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        return this.getCurrentUser() !== null;
    }

    /**
     * Reset password (simulation for demo)
     */
    resetPassword(email) {
        try {
            if (!email) {
                return { success: false, message: 'Email is required' };
            }

            if (!this.validateEmail(email)) {
                return { success: false, message: 'Please enter a valid email address' };
            }

            const users = this.getUsers();
            const user = users.find(u => u.email === email);

            if (!user) {
                return { success: false, message: 'No account found with this email address' };
            }

            // In a real application, this would send an email
            // For demo purposes, we'll just return success
            return { 
                success: true, 
                message: 'Password reset instructions have been sent to your email address' 
            };

        } catch (error) {
            console.error('Password reset error:', error);
            return { success: false, message: 'Password reset failed. Please try again.' };
        }
    }

    /**
     * Update user password by email (for password reset)
     */
    updatePasswordByEmail(email, newPassword) {
        try {
            if (!email || !newPassword) {
                return { success: false, message: 'Email and new password are required' };
            }

            if (!this.validateEmail(email)) {
                return { success: false, message: 'Please enter a valid email address' };
            }

            if (!this.validatePassword(newPassword)) {
                return { success: false, message: 'Password must be at least 8 characters long' };
            }

            const users = this.getUsers();
            const userIndex = users.findIndex(u => u.email === email);

            if (userIndex === -1) {
                return { success: false, message: 'No account found with this email address' };
            }

            // Update password
            users[userIndex].password = this.hashPassword(newPassword);
            
            if (this.saveUsers(users)) {
                return { success: true, message: 'Password updated successfully' };
            } else {
                return { success: false, message: 'Failed to update password' };
            }

        } catch (error) {
            console.error('Password update error:', error);
            return { success: false, message: 'Password update failed. Please try again.' };
        }
    }

    /**
     * Update user profile
     */
    updateProfile(userData) {
        try {
            const currentUser = this.getCurrentUser();
            if (!currentUser) {
                return { success: false, message: 'User not authenticated' };
            }

            const users = this.getUsers();
            const userIndex = users.findIndex(u => u.id === currentUser.id);

            if (userIndex === -1) {
                return { success: false, message: 'User not found' };
            }

            // Update user data
            users[userIndex] = { ...users[userIndex], ...userData };
            
            if (this.saveUsers(users)) {
                // Update current user in localStorage
                const updatedCurrentUser = {
                    id: users[userIndex].id,
                    firstName: users[userIndex].firstName,
                    lastName: users[userIndex].lastName,
                    email: users[userIndex].email,
                    phone: users[userIndex].phone,
                    dateOfBirth: users[userIndex].dateOfBirth,
                    profileImage: users[userIndex].profileImage
                };
                
                localStorage.setItem(this.currentUserKey, JSON.stringify(updatedCurrentUser));
                
                return { success: true, message: 'Profile updated successfully', user: updatedCurrentUser };
            } else {
                return { success: false, message: 'Failed to update profile' };
            }

        } catch (error) {
            console.error('Profile update error:', error);
            return { success: false, message: 'Profile update failed. Please try again.' };
        }
    }
}

// Create global auth manager instance
const authManager = new AuthManager();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthManager;
}