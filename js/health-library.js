// Health Library Management System
class HealthLibrary {
    constructor() {
        this.articles = [];
        this.bookmarks = [];
        this.readingHistory = [];
        this.currentArticle = null;
        this.currentCategory = 'all';
        this.searchTerm = '';
        this.sortBy = 'newest';
        
        this.init();
    }

    init() {
        this.loadSampleArticles();
        this.loadBookmarks();
        this.loadReadingHistory();
        this.setupEventListeners();
        this.renderArticles();
        this.updateCategoryCounts();
        this.updateBookmarksList();
        this.showRecommendations();
        this.checkForSharedArticle();
    }

    loadSampleArticles() {
        // Sample health articles data
        this.articles = [
            {
                id: 'art1',
                title: '10 Essential Tips for Heart Health',
                category: 'general-health',
                excerpt: 'Learn the fundamental practices that can help maintain a healthy heart and reduce cardiovascular disease risk.',
                content: `
                    <h4>Understanding Heart Health</h4>
                    <p>Your heart is one of the most important organs in your body, pumping blood and oxygen to every cell. Maintaining heart health is crucial for overall well-being and longevity.</p>
                    
                    <h5>1. Maintain a Balanced Diet</h5>
                    <p>Focus on fruits, vegetables, whole grains, and lean proteins. Limit saturated fats, trans fats, and excessive sodium.</p>
                    
                    <h5>2. Exercise Regularly</h5>
                    <p>Aim for at least 150 minutes of moderate-intensity aerobic activity per week, or 75 minutes of vigorous activity.</p>
                    
                    <h5>3. Manage Stress</h5>
                    <p>Chronic stress can contribute to heart disease. Practice relaxation techniques like meditation, deep breathing, or yoga.</p>
                    
                    <h5>4. Get Quality Sleep</h5>
                    <p>Adults should aim for 7-9 hours of quality sleep per night. Poor sleep is linked to increased heart disease risk.</p>
                    
                    <h5>5. Don't Smoke</h5>
                    <p>Smoking damages blood vessels and increases heart disease risk. If you smoke, quitting is one of the best things you can do for your heart.</p>
                `,
                author: 'Dr. Sarah Johnson',
                publishDate: '2024-01-15',
                readTime: 5,
                views: 1250,
                tags: ['heart', 'cardiovascular', 'prevention', 'lifestyle']
            },
            {
                id: 'art2',
                title: 'Understanding Diabetes: Types, Symptoms, and Management',
                category: 'chronic-conditions',
                excerpt: 'A comprehensive guide to understanding diabetes, its different types, warning signs, and effective management strategies.',
                content: `
                    <h4>What is Diabetes?</h4>
                    <p>Diabetes is a group of metabolic disorders characterized by high blood sugar levels over a prolonged period.</p>
                    
                    <h5>Types of Diabetes</h5>
                    <h6>Type 1 Diabetes</h6>
                    <p>An autoimmune condition where the body doesn't produce insulin. Usually diagnosed in children and young adults.</p>
                    
                    <h6>Type 2 Diabetes</h6>
                    <p>The most common form, where the body doesn't use insulin properly. Often linked to lifestyle factors.</p>
                    
                    <h6>Gestational Diabetes</h6>
                    <p>Develops during pregnancy and usually disappears after delivery, but increases risk of Type 2 diabetes later.</p>
                    
                    <h5>Common Symptoms</h5>
                    <ul>
                        <li>Frequent urination</li>
                        <li>Excessive thirst</li>
                        <li>Unexplained weight loss</li>
                        <li>Fatigue</li>
                        <li>Blurred vision</li>
                    </ul>
                    
                    <h5>Management Strategies</h5>
                    <p>Effective diabetes management includes blood sugar monitoring, medication adherence, healthy eating, regular exercise, and stress management.</p>
                `,
                author: 'Dr. Michael Chen',
                publishDate: '2024-01-10',
                readTime: 8,
                views: 980,
                tags: ['diabetes', 'chronic-disease', 'blood-sugar', 'management']
            },
            {
                id: 'art3',
                title: 'Mental Health Awareness: Breaking the Stigma',
                category: 'mental-health',
                excerpt: 'Exploring the importance of mental health awareness and practical steps to support mental wellness in daily life.',
                content: `
                    <h4>The Importance of Mental Health</h4>
                    <p>Mental health is just as important as physical health. It affects how we think, feel, and act in our daily lives.</p>
                    
                    <h5>Common Mental Health Conditions</h5>
                    <h6>Anxiety Disorders</h6>
                    <p>Characterized by excessive worry, fear, or nervousness that interferes with daily activities.</p>
                    
                    <h6>Depression</h6>
                    <p>A mood disorder causing persistent feelings of sadness and loss of interest in activities.</p>
                    
                    <h6>Stress-Related Disorders</h6>
                    <p>Conditions that develop as a result of exposure to traumatic or highly stressful events.</p>
                    
                    <h5>Supporting Mental Wellness</h5>
                    <ul>
                        <li>Practice self-care regularly</li>
                        <li>Maintain social connections</li>
                        <li>Seek professional help when needed</li>
                        <li>Practice mindfulness and meditation</li>
                        <li>Maintain a healthy lifestyle</li>
                    </ul>
                    
                    <h5>Breaking the Stigma</h5>
                    <p>Open conversations about mental health help reduce stigma and encourage people to seek help when needed.</p>
                `,
                author: 'Dr. Emily Rodriguez',
                publishDate: '2024-01-08',
                readTime: 6,
                views: 1450,
                tags: ['mental-health', 'awareness', 'stigma', 'wellness']
            },
            {
                id: 'art4',
                title: 'Nutrition Basics: Building a Healthy Plate',
                category: 'nutrition',
                excerpt: 'Learn the fundamentals of balanced nutrition and how to create meals that nourish your body and support optimal health.',
                content: `
                    <h4>Understanding Balanced Nutrition</h4>
                    <p>Good nutrition is the foundation of good health. It provides the energy and nutrients your body needs to function properly.</p>
                    
                    <h5>The Healthy Plate Model</h5>
                    <h6>Fill Half Your Plate with Vegetables and Fruits</h6>
                    <p>Aim for variety in color and type. Fresh, frozen, and canned options all count.</p>
                    
                    <h6>One Quarter with Whole Grains</h6>
                    <p>Choose whole grains like brown rice, quinoa, whole wheat bread, and oats.</p>
                    
                    <h6>One Quarter with Protein</h6>
                    <p>Include lean meats, fish, eggs, beans, nuts, and seeds.</p>
                    
                    <h5>Essential Nutrients</h5>
                    <ul>
                        <li><strong>Carbohydrates:</strong> Primary energy source</li>
                        <li><strong>Proteins:</strong> Building blocks for muscles and tissues</li>
                        <li><strong>Fats:</strong> Essential for hormone production and nutrient absorption</li>
                        <li><strong>Vitamins and Minerals:</strong> Support various body functions</li>
                        <li><strong>Water:</strong> Vital for all body processes</li>
                    </ul>
                    
                    <h5>Practical Tips</h5>
                    <p>Plan meals ahead, read nutrition labels, control portion sizes, and stay hydrated throughout the day.</p>
                `,
                author: 'Dr. Lisa Thompson',
                publishDate: '2024-01-05',
                readTime: 7,
                views: 1100,
                tags: ['nutrition', 'healthy-eating', 'balanced-diet', 'wellness']
            },
            {
                id: 'art5',
                title: 'Exercise for Beginners: Starting Your Fitness Journey',
                category: 'fitness',
                excerpt: 'A beginner-friendly guide to starting an exercise routine, including tips for staying motivated and avoiding injury.',
                content: `
                    <h4>Getting Started with Exercise</h4>
                    <p>Regular physical activity is one of the most important things you can do for your health. It's never too late to start!</p>
                    
                    <h5>Benefits of Regular Exercise</h5>
                    <ul>
                        <li>Improves cardiovascular health</li>
                        <li>Strengthens muscles and bones</li>
                        <li>Enhances mental health and mood</li>
                        <li>Helps maintain healthy weight</li>
                        <li>Reduces risk of chronic diseases</li>
                    </ul>
                    
                    <h5>Types of Exercise</h5>
                    <h6>Aerobic Exercise</h6>
                    <p>Activities that increase heart rate and breathing, such as walking, swimming, or cycling.</p>
                    
                    <h6>Strength Training</h6>
                    <p>Exercises that build muscle strength using weights, resistance bands, or body weight.</p>
                    
                    <h6>Flexibility and Balance</h6>
                    <p>Activities like yoga and stretching that improve flexibility and balance.</p>
                    
                    <h5>Getting Started Safely</h5>
                    <p>Start slowly, listen to your body, warm up before exercising, and cool down afterward. Consider consulting a healthcare provider before starting a new exercise program.</p>
                    
                    <h5>Staying Motivated</h5>
                    <p>Set realistic goals, find activities you enjoy, exercise with friends, and track your progress.</p>
                `,
                author: 'Dr. James Wilson',
                publishDate: '2024-01-03',
                readTime: 6,
                views: 890,
                tags: ['fitness', 'exercise', 'beginners', 'health']
            },
            {
                id: 'art6',
                title: 'Preventive Care: The Key to Long-term Health',
                category: 'preventive-care',
                excerpt: 'Understanding the importance of preventive healthcare measures and regular screenings for maintaining optimal health.',
                content: `
                    <h4>What is Preventive Care?</h4>
                    <p>Preventive care includes healthcare services that help prevent illness or detect health problems early when they're easier to treat.</p>
                    
                    <h5>Types of Preventive Care</h5>
                    <h6>Primary Prevention</h6>
                    <p>Preventing disease before it occurs through vaccinations, healthy lifestyle choices, and avoiding risk factors.</p>
                    
                    <h6>Secondary Prevention</h6>
                    <p>Early detection through screenings like mammograms, colonoscopies, and blood pressure checks.</p>
                    
                    <h6>Tertiary Prevention</h6>
                    <p>Managing existing conditions to prevent complications and improve quality of life.</p>
                    
                    <h5>Important Screenings by Age</h5>
                    <h6>Ages 20-39</h6>
                    <ul>
                        <li>Blood pressure check every 2 years</li>
                        <li>Cholesterol screening every 5 years</li>
                        <li>Skin cancer screening annually</li>
                    </ul>
                    
                    <h6>Ages 40-64</h6>
                    <ul>
                        <li>Mammogram every 1-2 years (women)</li>
                        <li>Colonoscopy every 10 years</li>
                        <li>Diabetes screening every 3 years</li>
                    </ul>
                    
                    <h6>Ages 65+</h6>
                    <ul>
                        <li>Bone density screening</li>
                        <li>Annual eye exams</li>
                        <li>Hearing tests</li>
                    </ul>
                    
                    <h5>Benefits of Preventive Care</h5>
                    <p>Early detection saves lives, reduces healthcare costs, and improves quality of life by preventing serious health problems.</p>
                `,
                author: 'Dr. Maria Garcia',
                publishDate: '2024-01-01',
                readTime: 8,
                views: 750,
                tags: ['preventive-care', 'screening', 'early-detection', 'health-maintenance']
            }
        ];
    }

    loadBookmarks() {
        const stored = localStorage.getItem('healthLibraryBookmarks');
        this.bookmarks = stored ? JSON.parse(stored) : [];
    }

    loadReadingHistory() {
        const stored = localStorage.getItem('healthLibraryReadingHistory');
        this.readingHistory = stored ? JSON.parse(stored) : [];
    }

    saveBookmarks() {
        localStorage.setItem('healthLibraryBookmarks', JSON.stringify(this.bookmarks));
    }

    saveReadingHistory() {
        localStorage.setItem('healthLibraryReadingHistory', JSON.stringify(this.readingHistory));
    }

    setupEventListeners() {
        // Category filter
        document.querySelectorAll('#categoryList a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.filterByCategory(e.target.closest('a').dataset.category);
            });
        });

        // Search functionality
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', (e) => {
            this.searchTerm = e.target.value.toLowerCase();
            this.renderArticles();
        });

        // Sort functionality
        document.getElementById('sortSelect').addEventListener('change', (e) => {
            this.sortBy = e.target.value;
            this.renderArticles();
        });

        // Article modal events
        const articleModal = document.getElementById('articleModal');
        articleModal.addEventListener('shown.bs.modal', () => {
            this.trackReadingProgress();
        });

        // Bookmark button
        document.getElementById('bookmarkBtn').addEventListener('click', () => {
            this.toggleBookmark(this.currentArticle.id);
        });

        // Share button
        document.getElementById('shareBtn').addEventListener('click', () => {
            this.shareArticle(this.currentArticle);
        });
    }

    filterByCategory(category) {
        this.currentCategory = category;
        
        // Update active category
        document.querySelectorAll('#categoryList a').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.category === category) {
                link.classList.add('active');
            }
        });

        this.renderArticles();
    }

    getFilteredArticles() {
        let filtered = this.articles;

        // Filter by category
        if (this.currentCategory !== 'all') {
            filtered = filtered.filter(article => article.category === this.currentCategory);
        }

        // Filter by search term
        if (this.searchTerm) {
            filtered = filtered.filter(article => 
                article.title.toLowerCase().includes(this.searchTerm) ||
                article.excerpt.toLowerCase().includes(this.searchTerm) ||
                article.tags.some(tag => tag.toLowerCase().includes(this.searchTerm))
            );
        }

        // Sort articles
        filtered.sort((a, b) => {
            switch (this.sortBy) {
                case 'newest':
                    return new Date(b.publishDate) - new Date(a.publishDate);
                case 'oldest':
                    return new Date(a.publishDate) - new Date(b.publishDate);
                case 'popular':
                    return b.views - a.views;
                case 'alphabetical':
                    return a.title.localeCompare(b.title);
                default:
                    return 0;
            }
        });

        return filtered;
    }

    renderArticles() {
        const articlesGrid = document.getElementById('articlesGrid');
        const loadingIndicator = document.getElementById('loadingIndicator');
        const noResultsMessage = document.getElementById('noResultsMessage');
        
        // Show loading
        loadingIndicator.style.display = 'block';
        articlesGrid.innerHTML = '';
        noResultsMessage.style.display = 'none';

        // Simulate loading delay
        setTimeout(() => {
            const filteredArticles = this.getFilteredArticles();
            
            loadingIndicator.style.display = 'none';
            
            if (filteredArticles.length === 0) {
                noResultsMessage.style.display = 'block';
                return;
            }

            articlesGrid.innerHTML = filteredArticles.map(article => this.createArticleCard(article)).join('');
            
            // Add click listeners to article cards
            document.querySelectorAll('.article-card').forEach(card => {
                card.addEventListener('click', () => {
                    const articleId = card.dataset.articleId;
                    this.openArticle(articleId);
                });
            });
        }, 300);
    }

    createArticleCard(article) {
        const isBookmarked = this.bookmarks.includes(article.id);
        const bookmarkIcon = isBookmarked ? 'ri-bookmark-fill text-primary' : 'ri-bookmark-line';
        
        return `
            <div class="col-lg-4 col-md-6 mb-4">
                <div class="card h-100 article-card" data-article-id="${article.id}" style="cursor: pointer;">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <span class="badge bg-primary">${this.getCategoryDisplayName(article.category)}</span>
                            <i class="${bookmarkIcon}" onclick="event.stopPropagation(); healthLibrary.toggleBookmark('${article.id}')"></i>
                        </div>
                        <h5 class="card-title">${article.title}</h5>
                        <p class="card-text text-muted">${article.excerpt}</p>
                        <div class="d-flex justify-content-between align-items-center mt-3">
                            <small class="text-muted">
                                <i class="ri-user-line me-1"></i>${article.author}
                            </small>
                            <small class="text-muted">
                                <i class="ri-time-line me-1"></i>${article.readTime} min read
                            </small>
                        </div>
                        <div class="d-flex justify-content-between align-items-center mt-2">
                            <small class="text-muted">
                                <i class="ri-calendar-line me-1"></i>${this.formatDate(article.publishDate)}
                            </small>
                            <small class="text-muted">
                                <i class="ri-eye-line me-1"></i>${article.views} views
                            </small>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getCategoryDisplayName(category) {
        const categoryNames = {
            'general-health': 'General Health',
            'nutrition': 'Nutrition',
            'fitness': 'Fitness & Exercise',
            'mental-health': 'Mental Health',
            'chronic-conditions': 'Chronic Conditions',
            'preventive-care': 'Preventive Care'
        };
        return categoryNames[category] || category;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    }

    openArticle(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        if (!article) return;

        this.currentArticle = article;
        
        // Update reading history
        this.addToReadingHistory(articleId);
        
        // Update article views
        article.views++;
        
        // Get related articles
        const relatedArticles = this.getRelatedArticles(articleId);
        
        // Populate modal
        document.getElementById('articleModalLabel').textContent = article.title;
        document.getElementById('articleContent').innerHTML = `
            <div class="mb-3">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="badge bg-primary">${this.getCategoryDisplayName(article.category)}</span>
                    <small class="text-muted">${article.readTime} min read</small>
                </div>
                <div class="d-flex justify-content-between align-items-center text-muted">
                    <span><i class="ri-user-line me-1"></i>${article.author}</span>
                    <span><i class="ri-calendar-line me-1"></i>${this.formatDate(article.publishDate)}</span>
                </div>
            </div>
            ${article.content}
            <div class="mt-4">
                <h6>Tags:</h6>
                ${article.tags.map(tag => `<span class="badge bg-light text-dark me-1">${tag}</span>`).join('')}
            </div>
            ${relatedArticles.length > 0 ? `
                <hr class="my-4">
                <div class="related-articles">
                    <h5><i class="ri-article-line me-2"></i>Related Articles</h5>
                    <div class="row">
                        ${relatedArticles.map(relatedArticle => `
                            <div class="col-md-6 mb-3">
                                <div class="card h-100" style="cursor: pointer;" onclick="healthLibrary.openArticle('${relatedArticle.id}')">
                                    <div class="card-body p-3">
                                        <div class="d-flex justify-content-between align-items-start mb-2">
                                            <span class="badge bg-secondary small">${this.getCategoryDisplayName(relatedArticle.category)}</span>
                                            <small class="text-muted">${relatedArticle.readTime} min</small>
                                        </div>
                                        <h6 class="card-title">${relatedArticle.title}</h6>
                                        <p class="card-text small text-muted">${relatedArticle.excerpt.substring(0, 100)}...</p>
                                        <small class="text-muted">
                                            <i class="ri-user-line me-1"></i>${relatedArticle.author}
                                        </small>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}
        `;
        
        // Update bookmark button
        this.updateBookmarkButton(articleId);
        
        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('articleModal'));
        modal.show();
    }

    addToReadingHistory(articleId) {
        const existingIndex = this.readingHistory.findIndex(item => item.articleId === articleId);
        const historyItem = {
            articleId,
            readAt: new Date().toISOString(),
            progress: 0
        };

        if (existingIndex >= 0) {
            this.readingHistory[existingIndex] = historyItem;
        } else {
            this.readingHistory.unshift(historyItem);
        }

        // Keep only last 50 items
        this.readingHistory = this.readingHistory.slice(0, 50);
        this.saveReadingHistory();
    }

    trackReadingProgress() {
        const articleContent = document.getElementById('articleContent');
        const progressBar = document.getElementById('readingProgress');
        const modal = document.querySelector('#articleModal .modal-body');

        if (!articleContent || !progressBar || !modal) return;

        const updateProgress = () => {
            const scrollTop = modal.scrollTop;
            const scrollHeight = modal.scrollHeight - modal.clientHeight;
            const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
            
            progressBar.style.width = `${Math.min(progress, 100)}%`;
            
            // Update reading history with progress
            if (this.currentArticle) {
                const historyItem = this.readingHistory.find(item => item.articleId === this.currentArticle.id);
                if (historyItem) {
                    historyItem.progress = Math.min(progress, 100);
                    this.saveReadingHistory();
                }
            }
        };

        modal.addEventListener('scroll', updateProgress);
        updateProgress(); // Initial call
    }

    toggleBookmark(articleId) {
        const index = this.bookmarks.indexOf(articleId);
        
        if (index >= 0) {
            this.bookmarks.splice(index, 1);
        } else {
            this.bookmarks.push(articleId);
        }
        
        this.saveBookmarks();
        this.updateBookmarkButton(articleId);
        this.updateBookmarksList();
        this.renderArticles(); // Refresh to update bookmark icons
    }

    updateBookmarkButton(articleId) {
        const bookmarkBtn = document.getElementById('bookmarkBtn');
        const isBookmarked = this.bookmarks.includes(articleId);
        
        if (isBookmarked) {
            bookmarkBtn.innerHTML = '<i class="ri-bookmark-fill"></i> Bookmarked';
            bookmarkBtn.classList.remove('btn-outline-primary');
            bookmarkBtn.classList.add('btn-primary');
        } else {
            bookmarkBtn.innerHTML = '<i class="ri-bookmark-line"></i> Bookmark';
            bookmarkBtn.classList.remove('btn-primary');
            bookmarkBtn.classList.add('btn-outline-primary');
        }
    }

    updateBookmarksList() {
        const bookmarksList = document.getElementById('bookmarksList');
        
        if (this.bookmarks.length === 0) {
            bookmarksList.innerHTML = '<p class="text-muted text-center">No bookmarked articles yet</p>';
            return;
        }

        const bookmarkedArticles = this.articles.filter(article => this.bookmarks.includes(article.id));
        
        bookmarksList.innerHTML = bookmarkedArticles.map(article => `
            <div class="d-flex justify-content-between align-items-center mb-2 p-2 bg-light rounded">
                <div class="flex-grow-1" style="cursor: pointer;" onclick="healthLibrary.openArticle('${article.id}')">
                    <small class="fw-bold">${article.title}</small>
                    <br>
                    <small class="text-muted">${this.getCategoryDisplayName(article.category)}</small>
                </div>
                <button class="btn btn-sm btn-outline-danger" onclick="healthLibrary.toggleBookmark('${article.id}')">
                    <i class="ri-bookmark-fill"></i>
                </button>
            </div>
        `).join('');
    }

    updateCategoryCounts() {
        const categoryCounts = {
            all: this.articles.length,
            'general-health': 0,
            nutrition: 0,
            fitness: 0,
            'mental-health': 0,
            'chronic-conditions': 0,
            'preventive-care': 0
        };

        this.articles.forEach(article => {
            if (categoryCounts.hasOwnProperty(article.category)) {
                categoryCounts[article.category]++;
            }
        });

        // Update count badges
        Object.keys(categoryCounts).forEach(category => {
            const countElement = document.getElementById(`${category === 'all' ? 'all' : category.replace('-', '')}Count`);
            if (countElement) {
                countElement.textContent = categoryCounts[category];
            }
        });
    }

    shareArticle(article) {
        // Show sharing modal with multiple options
        this.showSharingModal(article);
    }

    showSharingModal(article) {
        const shareModalHTML = `
            <div class="modal fade" id="shareModal" tabindex="-1" aria-labelledby="shareModalLabel" aria-hidden="true">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="shareModalLabel">Share Article</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <h6 class="mb-3">${article.title}</h6>
                            <div class="row g-2">
                                <div class="col-6">
                                    <button class="btn btn-primary w-100" onclick="healthLibrary.shareToFacebook('${article.id}')">
                                        <i class="ri-facebook-fill me-2"></i>Facebook
                                    </button>
                                </div>
                                <div class="col-6">
                                    <button class="btn btn-info w-100" onclick="healthLibrary.shareToTwitter('${article.id}')">
                                        <i class="ri-twitter-fill me-2"></i>Twitter
                                    </button>
                                </div>
                                <div class="col-6">
                                    <button class="btn btn-success w-100" onclick="healthLibrary.shareToWhatsApp('${article.id}')">
                                        <i class="ri-whatsapp-fill me-2"></i>WhatsApp
                                    </button>
                                </div>
                                <div class="col-6">
                                    <button class="btn btn-warning w-100" onclick="healthLibrary.shareToEmail('${article.id}')">
                                        <i class="ri-mail-fill me-2"></i>Email
                                    </button>
                                </div>
                                <div class="col-12 mt-3">
                                    <div class="input-group">
                                        <input type="text" class="form-control" id="shareUrl" value="${window.location.origin}${window.location.pathname}?article=${article.id}" readonly>
                                        <button class="btn btn-outline-secondary" onclick="healthLibrary.copyShareUrl()">
                                            <i class="ri-file-copy-line"></i> Copy
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove existing share modal if any
        const existingModal = document.getElementById('shareModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Add new modal to body
        document.body.insertAdjacentHTML('beforeend', shareModalHTML);

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('shareModal'));
        modal.show();

        // Clean up modal after it's hidden
        document.getElementById('shareModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    shareToFacebook(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        const url = encodeURIComponent(`${window.location.origin}${window.location.pathname}?article=${articleId}`);
        const text = encodeURIComponent(article.title);
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${text}`, '_blank', 'width=600,height=400');
    }

    shareToTwitter(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        const url = encodeURIComponent(`${window.location.origin}${window.location.pathname}?article=${articleId}`);
        const text = encodeURIComponent(`${article.title} - ${article.excerpt.substring(0, 100)}...`);
        window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, '_blank', 'width=600,height=400');
    }

    shareToWhatsApp(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        const url = `${window.location.origin}${window.location.pathname}?article=${articleId}`;
        const text = encodeURIComponent(`${article.title}\n\n${article.excerpt}\n\nRead more: ${url}`);
        window.open(`https://wa.me/?text=${text}`, '_blank');
    }

    shareToEmail(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        const url = `${window.location.origin}${window.location.pathname}?article=${articleId}`;
        const subject = encodeURIComponent(`Health Article: ${article.title}`);
        const body = encodeURIComponent(`I thought you might find this health article interesting:\n\n${article.title}\n\n${article.excerpt}\n\nRead the full article here: ${url}`);
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
    }

    copyShareUrl() {
        const shareUrl = document.getElementById('shareUrl');
        shareUrl.select();
        shareUrl.setSelectionRange(0, 99999); // For mobile devices
        
        navigator.clipboard.writeText(shareUrl.value).then(() => {
            // Show success feedback
            const copyBtn = shareUrl.nextElementSibling;
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="ri-check-line"></i> Copied!';
            copyBtn.classList.remove('btn-outline-secondary');
            copyBtn.classList.add('btn-success');
            
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
                copyBtn.classList.remove('btn-success');
                copyBtn.classList.add('btn-outline-secondary');
            }, 2000);
        }).catch(() => {
            alert('Link copied to clipboard!');
        });
    }

    getRecommendedArticles(currentArticleId, limit = 3) {
        const currentArticle = this.articles.find(a => a.id === currentArticleId);
        if (!currentArticle) return [];

        // Get articles from reading history
        const readArticleIds = this.readingHistory.map(item => item.articleId);
        
        // Score articles based on various factors
        const scoredArticles = this.articles
            .filter(article => article.id !== currentArticleId)
            .map(article => {
                let score = 0;
                
                // Same category gets higher score
                if (article.category === currentArticle.category) {
                    score += 10;
                }
                
                // Shared tags get points
                const sharedTags = article.tags.filter(tag => currentArticle.tags.includes(tag));
                score += sharedTags.length * 5;
                
                // Popular articles get bonus points
                score += Math.log(article.views + 1);
                
                // Recently read articles in same category get bonus
                const recentlyReadSameCategory = readArticleIds
                    .slice(0, 5) // Last 5 articles
                    .map(id => this.articles.find(a => a.id === id))
                    .filter(a => a && a.category === article.category);
                score += recentlyReadSameCategory.length * 3;
                
                return { ...article, score };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, limit);

        return scoredArticles;
    }

    getRelatedArticles(articleId, limit = 4) {
        const article = this.articles.find(a => a.id === articleId);
        if (!article) return [];

        return this.articles
            .filter(a => a.id !== articleId)
            .map(a => {
                let relevanceScore = 0;
                
                // Same category
                if (a.category === article.category) {
                    relevanceScore += 10;
                }
                
                // Shared tags
                const sharedTags = a.tags.filter(tag => article.tags.includes(tag));
                relevanceScore += sharedTags.length * 5;
                
                // Similar publish date (within 30 days)
                const daysDiff = Math.abs(new Date(a.publishDate) - new Date(article.publishDate)) / (1000 * 60 * 60 * 24);
                if (daysDiff <= 30) {
                    relevanceScore += 3;
                }
                
                return { ...a, relevanceScore };
            })
            .sort((a, b) => b.relevanceScore - a.relevanceScore)
            .slice(0, limit);
    }

    showRecommendations() {
        const recommendationsSection = document.getElementById('recommendationsSection');
        const recommendedArticles = document.getElementById('recommendedArticles');
        
        // Only show recommendations if user has reading history
        if (this.readingHistory.length === 0) {
            recommendationsSection.style.display = 'none';
            return;
        }

        // Get recommended articles based on reading history
        const lastReadArticle = this.readingHistory[0];
        const recommendations = this.getRecommendedArticles(lastReadArticle.articleId, 3);
        
        if (recommendations.length === 0) {
            recommendationsSection.style.display = 'none';
            return;
        }

        recommendationsSection.style.display = 'block';
        recommendedArticles.innerHTML = recommendations.map(article => `
            <div class="col-md-4 mb-3">
                <div class="card h-100" style="cursor: pointer;" onclick="healthLibrary.openArticle('${article.id}')">
                    <div class="card-body p-3">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <span class="badge bg-success small">${this.getCategoryDisplayName(article.category)}</span>
                            <small class="text-muted">${article.readTime} min</small>
                        </div>
                        <h6 class="card-title">${article.title}</h6>
                        <p class="card-text small text-muted">${article.excerpt.substring(0, 80)}...</p>
                        <div class="d-flex justify-content-between align-items-center">
                            <small class="text-muted">
                                <i class="ri-user-line me-1"></i>${article.author}
                            </small>
                            <small class="text-muted">
                                <i class="ri-eye-line me-1"></i>${article.views}
                            </small>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    checkForSharedArticle() {
        // Check if URL contains article parameter for direct sharing
        const urlParams = new URLSearchParams(window.location.search);
        const articleId = urlParams.get('article');
        
        if (articleId) {
            // Small delay to ensure page is loaded
            setTimeout(() => {
                this.openArticle(articleId);
            }, 500);
        }
    }

    createPersonalHealthLibrary() {
        // This creates a personalized view of bookmarked content
        const personalLibrary = {
            bookmarkedArticles: this.articles.filter(article => this.bookmarks.includes(article.id)),
            readingHistory: this.readingHistory.map(item => {
                const article = this.articles.find(a => a.id === item.articleId);
                return {
                    ...item,
                    article: article
                };
            }).filter(item => item.article),
            favoriteCategories: this.getFavoriteCategories(),
            readingStats: this.getReadingStats()
        };

        return personalLibrary;
    }

    getFavoriteCategories() {
        const categoryCount = {};
        
        this.readingHistory.forEach(item => {
            const article = this.articles.find(a => a.id === item.articleId);
            if (article) {
                categoryCount[article.category] = (categoryCount[article.category] || 0) + 1;
            }
        });

        return Object.entries(categoryCount)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 3)
            .map(([category, count]) => ({
                category,
                count,
                displayName: this.getCategoryDisplayName(category)
            }));
    }

    getReadingStats() {
        const totalArticlesRead = this.readingHistory.length;
        const totalReadingTime = this.readingHistory.reduce((total, item) => {
            const article = this.articles.find(a => a.id === item.articleId);
            return total + (article ? article.readTime : 0);
        }, 0);

        const completedArticles = this.readingHistory.filter(item => item.progress >= 90).length;
        
        return {
            totalArticlesRead,
            totalReadingTime,
            completedArticles,
            completionRate: totalArticlesRead > 0 ? Math.round((completedArticles / totalArticlesRead) * 100) : 0
        };
    }
}

// Initialize health library when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('articlesGrid')) {
        window.healthLibrary = new HealthLibrary();
    }
});y => {
            const countElement = document.getElementById(`${category === 'all' ? 'all' : category.replace('-', '')}Count`);
            if (countElement) {
                countElement.textContent = categoryCounts[category];
            }
        });
    }

    shareArticle(article) {
        // Show sharing modal with multiple options
        this.showSharingModal(article);
    }

    showSharingModal(article) {
        const shareModalHTML = `
            <div class="modal fade" id="shareModal" tabindex="-1" aria-labelledby="shareModalLabel" aria-hidden="true">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="shareModalLabel">Share Article</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <h6 class="mb-3">${article.title}</h6>
                            <div class="row g-2">
                                <div class="col-6">
                                    <button class="btn btn-primary w-100" onclick="healthLibrary.shareToFacebook('${article.id}')">
                                        <i class="ri-facebook-fill me-2"></i>Facebook
                                    </button>
                                </div>
                                <div class="col-6">
                                    <button class="btn btn-info w-100" onclick="healthLibrary.shareToTwitter('${article.id}')">
                                        <i class="ri-twitter-fill me-2"></i>Twitter
                                    </button>
                                </div>
                                <div class="col-6">
                                    <button class="btn btn-success w-100" onclick="healthLibrary.shareToWhatsApp('${article.id}')">
                                        <i class="ri-whatsapp-fill me-2"></i>WhatsApp
                                    </button>
                                </div>
                                <div class="col-6">
                                    <button class="btn btn-warning w-100" onclick="healthLibrary.shareToEmail('${article.id}')">
                                        <i class="ri-mail-fill me-2"></i>Email
                                    </button>
                                </div>
                                <div class="col-12 mt-3">
                                    <div class="input-group">
                                        <input type="text" class="form-control" id="shareUrl" value="${window.location.origin}${window.location.pathname}?article=${article.id}" readonly>
                                        <button class="btn btn-outline-secondary" onclick="healthLibrary.copyShareUrl()">
                                            <i class="ri-file-copy-line"></i> Copy
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove existing share modal if any
        const existingModal = document.getElementById('shareModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Add new modal to body
        document.body.insertAdjacentHTML('beforeend', shareModalHTML);

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('shareModal'));
        modal.show();

        // Clean up modal after it's hidden
        document.getElementById('shareModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    shareToFacebook(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        const url = encodeURIComponent(`${window.location.origin}${window.location.pathname}?article=${articleId}`);
        const text = encodeURIComponent(article.title);
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${text}`, '_blank', 'width=600,height=400');
    }

    shareToTwitter(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        const url = encodeURIComponent(`${window.location.origin}${window.location.pathname}?article=${articleId}`);
        const text = encodeURIComponent(`${article.title} - ${article.excerpt.substring(0, 100)}...`);
        window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, '_blank', 'width=600,height=400');
    }

    shareToWhatsApp(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        const url = `${window.location.origin}${window.location.pathname}?article=${articleId}`;
        const text = encodeURIComponent(`${article.title}\n\n${article.excerpt}\n\nRead more: ${url}`);
        window.open(`https://wa.me/?text=${text}`, '_blank');
    }

    shareToEmail(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        const url = `${window.location.origin}${window.location.pathname}?article=${articleId}`;
        const subject = encodeURIComponent(`Health Article: ${article.title}`);
        const body = encodeURIComponent(`I thought you might find this health article interesting:\n\n${article.title}\n\n${article.excerpt}\n\nRead the full article here: ${url}`);
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
    }

    copyShareUrl() {
        const shareUrl = document.getElementById('shareUrl');
        shareUrl.select();
        shareUrl.setSelectionRange(0, 99999); // For mobile devices
        
        navigator.clipboard.writeText(shareUrl.value).then(() => {
            // Show success feedback
            const copyBtn = shareUrl.nextElementSibling;
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="ri-check-line"></i> Copied!';
            copyBtn.classList.remove('btn-outline-secondary');
            copyBtn.classList.add('btn-success');
            
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
                copyBtn.classList.remove('btn-success');
                copyBtn.classList.add('btn-outline-secondary');
            }, 2000);
        }).catch(() => {
            alert('Link copied to clipboard!');
        });
    }

    getRecommendedArticles(currentArticleId, limit = 3) {
        const currentArticle = this.articles.find(a => a.id === currentArticleId);
        if (!currentArticle) return [];

        // Get articles from reading history
        const readArticleIds = this.readingHistory.map(item => item.articleId);
        
        // Score articles based on various factors
        const scoredArticles = this.articles
            .filter(article => article.id !== currentArticleId)
            .map(article => {
                let score = 0;
                
                // Same category gets higher score
                if (article.category === currentArticle.category) {
                    score += 10;
                }
                
                // Shared tags get points
                const sharedTags = article.tags.filter(tag => currentArticle.tags.includes(tag));
                score += sharedTags.length * 5;
                
                // Popular articles get bonus points
                score += Math.log(article.views + 1);
                
                // Recently read articles in same category get bonus
                const recentlyReadSameCategory = readArticleIds
                    .slice(0, 5) // Last 5 articles
                    .map(id => this.articles.find(a => a.id === id))
                    .filter(a => a && a.category === article.category);
                score += recentlyReadSameCategory.length * 3;
                
                return { ...article, score };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, limit);

        return scoredArticles;
    }

    getRelatedArticles(articleId, limit = 4) {
        const article = this.articles.find(a => a.id === articleId);
        if (!article) return [];

        return this.articles
            .filter(a => a.id !== articleId)
            .map(a => {
                let relevanceScore = 0;
                
                // Same category
                if (a.category === article.category) {
                    relevanceScore += 10;
                }
                
                // Shared tags
                const sharedTags = a.tags.filter(tag => article.tags.includes(tag));
                relevanceScore += sharedTags.length * 5;
                
                // Similar publish date (within 30 days)
                const daysDiff = Math.abs(new Date(a.publishDate) - new Date(article.publishDate)) / (1000 * 60 * 60 * 24);
                if (daysDiff <= 30) {
                    relevanceScore += 3;
                }
                
                return { ...a, relevanceScore };
            })
            .sort((a, b) => b.relevanceScore - a.relevanceScore)
            .slice(0, limit);
    }y => {
            const countElement = document.getElementById(`${category === 'all' ? 'all' : category.replace('-', '')}Count`);
            if (countElement) {
                countElement.textContent = categoryCounts[category];
            }
        });
    }

    shareArticle(article) {
        // Show sharing modal with multiple options
        this.showSharingModal(article);
    }

    showSharingModal(article) {
        const shareModalHTML = `
            <div class="modal fade" id="shareModal" tabindex="-1" aria-labelledby="shareModalLabel" aria-hidden="true">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="shareModalLabel">Share Article</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <h6 class="mb-3">${article.title}</h6>
                            <div class="row g-2">
                                <div class="col-6">
                                    <button class="btn btn-primary w-100" onclick="healthLibrary.shareToFacebook('${article.id}')">
                                        <i class="ri-facebook-fill me-2"></i>Facebook
                                    </button>
                                </div>
                                <div class="col-6">
                                    <button class="btn btn-info w-100" onclick="healthLibrary.shareToTwitter('${article.id}')">
                                        <i class="ri-twitter-fill me-2"></i>Twitter
                                    </button>
                                </div>
                                <div class="col-6">
                                    <button class="btn btn-success w-100" onclick="healthLibrary.shareToWhatsApp('${article.id}')">
                                        <i class="ri-whatsapp-fill me-2"></i>WhatsApp
                                    </button>
                                </div>
                                <div class="col-6">
                                    <button class="btn btn-warning w-100" onclick="healthLibrary.shareToEmail('${article.id}')">
                                        <i class="ri-mail-fill me-2"></i>Email
                                    </button>
                                </div>
                                <div class="col-12 mt-3">
                                    <div class="input-group">
                                        <input type="text" class="form-control" id="shareUrl" value="${window.location.origin}${window.location.pathname}?article=${article.id}" readonly>
                                        <button class="btn btn-outline-secondary" onclick="healthLibrary.copyShareUrl()">
                                            <i class="ri-file-copy-line"></i> Copy
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove existing share modal if any
        const existingModal = document.getElementById('shareModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Add new modal to body
        document.body.insertAdjacentHTML('beforeend', shareModalHTML);

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('shareModal'));
        modal.show();

        // Clean up modal after it's hidden
        document.getElementById('shareModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    shareToFacebook(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        const url = encodeURIComponent(`${window.location.origin}${window.location.pathname}?article=${articleId}`);
        const text = encodeURIComponent(article.title);
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${text}`, '_blank', 'width=600,height=400');
    }

    shareToTwitter(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        const url = encodeURIComponent(`${window.location.origin}${window.location.pathname}?article=${articleId}`);
        const text = encodeURIComponent(`${article.title} - ${article.excerpt.substring(0, 100)}...`);
        window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, '_blank', 'width=600,height=400');
    }

    shareToWhatsApp(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        const url = `${window.location.origin}${window.location.pathname}?article=${articleId}`;
        const text = encodeURIComponent(`${article.title}\n\n${article.excerpt}\n\nRead more: ${url}`);
        window.open(`https://wa.me/?text=${text}`, '_blank');
    }

    shareToEmail(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        const url = `${window.location.origin}${window.location.pathname}?article=${articleId}`;
        const subject = encodeURIComponent(`Health Article: ${article.title}`);
        const body = encodeURIComponent(`I thought you might find this health article interesting:\n\n${article.title}\n\n${article.excerpt}\n\nRead the full article here: ${url}`);
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
    }

    copyShareUrl() {
        const shareUrl = document.getElementById('shareUrl');
        shareUrl.select();
        shareUrl.setSelectionRange(0, 99999); // For mobile devices
        
        navigator.clipboard.writeText(shareUrl.value).then(() => {
            // Show success feedback
            const copyBtn = shareUrl.nextElementSibling;
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="ri-check-line"></i> Copied!';
            copyBtn.classList.remove('btn-outline-secondary');
            copyBtn.classList.add('btn-success');
            
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
                copyBtn.classList.remove('btn-success');
                copyBtn.classList.add('btn-outline-secondary');
            }, 2000);
        }).catch(() => {
            alert('Link copied to clipboard!');
        });
    }

    getRecommendedArticles(currentArticleId, limit = 3) {
        const currentArticle = this.articles.find(a => a.id === currentArticleId);
        if (!currentArticle) return [];

        // Get articles from reading history
        const readArticleIds = this.readingHistory.map(item => item.articleId);
        
        // Score articles based on various factors
        const scoredArticles = this.articles
            .filter(article => article.id !== currentArticleId)
            .map(article => {
                let score = 0;
                
                // Same category gets higher score
                if (article.category === currentArticle.category) {
                    score += 10;
                }
                
                // Shared tags get points
                const sharedTags = article.tags.filter(tag => currentArticle.tags.includes(tag));
                score += sharedTags.length * 5;
                
                // Popular articles get bonus points
                score += Math.log(article.views + 1);
                
                // Recently read articles in same category get bonus
                const recentlyReadSameCategory = readArticleIds
                    .slice(0, 5) // Last 5 articles
                    .map(id => this.articles.find(a => a.id === id))
                    .filter(a => a && a.category === article.category);
                score += recentlyReadSameCategory.length * 3;
                
                return { ...article, score };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, limit);

        return scoredArticles;
    }

    getRelatedArticles(articleId, limit = 4) {
        const article = this.articles.find(a => a.id === articleId);
        if (!article) return [];

        return this.articles
            .filter(a => a.id !== articleId)
            .map(a => {
                let relevanceScore = 0;
                
                // Same category
                if (a.category === article.category) {
                    relevanceScore += 10;
                }
                
                // Shared tags
                const sharedTags = a.tags.filter(tag => article.tags.includes(tag));
                relevanceScore += sharedTags.length * 5;
                
                // Similar publish date (within 30 days)
                const daysDiff = Math.abs(new Date(a.publishDate) - new Date(article.publishDate)) / (1000 * 60 * 60 * 24);
                if (daysDiff <= 30) {
                    relevanceScore += 3;
                }
                
                return { ...a, relevanceScore };
            })
            .sort((a, b) => b.relevanceScore - a.relevanceScore)
            .slice(0, limit);
    }
    showRecommendations() {
        const recommendationsSection = document.getElementById('recommendationsSection');
        const recommendedArticles = document.getElementById('recommendedArticles');
        
        // Only show recommendations if user has reading history
        if (this.readingHistory.length === 0) {
            recommendationsSection.style.display = 'none';
            return;
        }

        // Get recommended articles based on reading history
        const lastReadArticle = this.readingHistory[0];
        const recommendations = this.getRecommendedArticles(lastReadArticle.articleId, 3);
        
        if (recommendations.length === 0) {
            recommendationsSection.style.display = 'none';
            return;
        }

        recommendationsSection.style.display = 'block';
        recommendedArticles.innerHTML = recommendations.map(article => `
            <div class="col-md-4 mb-3">
                <div class="card h-100" style="cursor: pointer;" onclick="healthLibrary.openArticle('${article.id}')">
                    <div class="card-body p-3">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <span class="badge bg-success small">${this.getCategoryDisplayName(article.category)}</span>
                            <small class="text-muted">${article.readTime} min</small>
                        </div>
                        <h6 class="card-title">${article.title}</h6>
                        <p class="card-text small text-muted">${article.excerpt.substring(0, 80)}...</p>
                        <div class="d-flex justify-content-between align-items-center">
                            <small class="text-muted">
                                <i class="ri-user-line me-1"></i>${article.author}
                            </small>
                            <small class="text-muted">
                                <i class="ri-eye-line me-1"></i>${article.views}
                            </small>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    checkForSharedArticle() {
        // Check if URL contains article parameter for direct sharing
        const urlParams = new URLSearchParams(window.location.search);
        const articleId = urlParams.get('article');
        
        if (articleId) {
            // Small delay to ensure page is loaded
            setTimeout(() => {
                this.openArticle(articleId);
            }, 500);
        }
    }

    createPersonalHealthLibrary() {
        // This creates a personalized view of bookmarked content
        const personalLibrary = {
            bookmarkedArticles: this.articles.filter(article => this.bookmarks.includes(article.id)),
            readingHistory: this.readingHistory.map(item => {
                const article = this.articles.find(a => a.id === item.articleId);
                return {
                    ...item,
                    article: article
                };
            }).filter(item => item.article),
            favoriteCategories: this.getFavoriteCategories(),
            readingStats: this.getReadingStats()
        };

        return personalLibrary;
    }

    getFavoriteCategories() {
        const categoryCount = {};
        
        this.readingHistory.forEach(item => {
            const article = this.articles.find(a => a.id === item.articleId);
            if (article) {
                categoryCount[article.category] = (categoryCount[article.category] || 0) + 1;
            }
        });

        return Object.entries(categoryCount)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 3)
            .map(([category, count]) => ({
                category,
                count,
                displayName: this.getCategoryDisplayName(category)
            }));
    }

    getReadingStats() {
        const totalArticlesRead = this.readingHistory.length;
        const totalReadingTime = this.readingHistory.reduce((total, item) => {
            const article = this.articles.find(a => a.id === item.articleId);
            return total + (article ? article.readTime : 0);
        }, 0);

        const completedArticles = this.readingHistory.filter(item => item.progress >= 90).length;
        
        return {
            totalArticlesRead,
            totalReadingTime,
            completedArticles,
            completionRate: totalArticlesRead > 0 ? Math.round((completedArticles / totalArticlesRead) * 100) : 0
        };
    }
}

// Initialize health library when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('articlesGrid')) {
        window.healthLibrary = new HealthLibrary();
    }
});