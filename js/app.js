// =============== GLOBAL STATE ===============
let currentUser = null;
let currentUserRole = null;
let authMode = 'signin'; // signin or signup
let talentTags = [];
let ventureRequirements = [];
let profileTags = [];
let profileRequirements = [];
let skillTestInProgress = false;
let testTimer = null;
let testAnswers = [];
let successStories = [];
let chatbot = null;
let fluidCursor = null;
let canvasCursor = null;
let cursorMode = localStorage.getItem('cursorMode') || 'none';
let currentTheme = localStorage.getItem('userTheme') || 'dark';

// Skill badge thresholds
const SKILL_BADGES = {
    bronze: { min: 7, max: 9, color: '#92400e', label: 'Bronze' },
    silver: { min: 10, max: 14, color: '#71717a', label: 'Silver' },
    gold: { min: 15, max: 19, color: '#fbbf24', label: 'Gold' },
    platinum: { min: 20, max: 25, color: '#e0f2fe', label: 'Platinum' },
    diamond: { min: 26, max: 30, color: '#e879f9', label: 'Diamond' }
};

// =============== INITIALIZATION ===============
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    loadSuccessStories();
    setupLaunchpadAccount();
    initializeSettings();
});

function initializeApp() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        currentUserRole = localStorage.getItem('userRole');
        showApp();
        showSection('dashboard');
        loadUserData();
        initializeChatbot();
        initializeCursorEffect();
    }
}

function initializeSettings() {
    // Load saved theme
    const savedTheme = localStorage.getItem('userTheme') || 'dark';
    applyTheme(savedTheme);
    
    // Load saved cursor mode
    cursorMode = localStorage.getItem('cursorMode') || 'none';
}

function setupLaunchpadAccount() {
    // Check if launcher account exists in localStorage
    let launcherAccount = localStorage.getItem('launcherAccount');
    if (!launcherAccount) {
        // Create launcher account
        const launcher = {
            id: 'launcher-' + Date.now(),
            username: 'Kaushalll',
            email: 'kaushallhaladi24@gmail.com',
            password: 'Kaushalll@241211',
            role: 'founder',
            createdAt: new Date().toISOString(),
            isLauncher: true,
            canStartAnyVenture: true
        };
        localStorage.setItem('launcherAccount', JSON.stringify(launcher));
    }
}

// =============== THEME & CURSOR MANAGEMENT ===============
function applyCursor(mode) {
    cursorMode = mode;
    localStorage.setItem('cursorMode', mode);
    
    // Clear existing cursors
    const fluidCanvas = document.getElementById('fluid');
    const canvasCanvas = document.getElementById('cursor-canvas');
    if (fluidCanvas) fluidCanvas.style.display = 'none';
    if (canvasCanvas) canvasCanvas.style.display = 'none';
    document.body.style.cursor = 'auto';
    
    if (mode === 'fluid') {
        if (fluidCanvas) {
            fluidCanvas.style.display = 'block';
            window.fluidCursorEffect = new FluidCanvasCursor('fluid');
        }
    } else if (mode === 'canvas') {
        if (canvasCanvas) {
            canvasCanvas.style.display = 'block';
            window.canvasCursorEffect = new CanvasCursor('cursor-canvas');
        }
    }
}

// =============== AUTHENTICATION ===============
function toggleAuthMode() {
    authMode = authMode === 'signin' ? 'signup' : 'signin';
    document.getElementById('auth-section').style.display = authMode === 'signin' ? 'flex' : 'none';
    document.getElementById('signup-section').style.display = authMode === 'signup' ? 'flex' : 'none';
}

function selectRole(role) {
    document.querySelectorAll('.role-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    if (role === 'talent') {
        document.getElementById('talent-fields').style.display = 'block';
        document.getElementById('founder-fields').style.display = 'none';
    } else {
        document.getElementById('talent-fields').style.display = 'none';
        document.getElementById('founder-fields').style.display = 'block';
    }
}

function handleAuth(event) {
    event.preventDefault();
    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;

    // Check launcher account
    const launcherAccount = JSON.parse(localStorage.getItem('launcherAccount'));
    if (email === launcherAccount.email && password === launcherAccount.password) {
        currentUser = launcherAccount;
        currentUserRole = 'founder';
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        localStorage.setItem('userRole', currentUserRole);
        showApp();
        showSection('dashboard');
        return;
    }

    // Check other users
    let users = JSON.parse(localStorage.getItem('users')) || [];
    let user = users.find(u => u.email === email);
    
    if (!user) {
        alert('User not found. Please sign up first.');
        return;
    }

    // Simple password check (in production, use hashing)
    if (user.password !== password) {
        alert('Invalid password');
        return;
    }

    currentUser = user;
    currentUserRole = user.role;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem('userRole', currentUserRole);
    showApp();
    loadUserData();
    initializeChatbot();
    initializeCursorEffect();
    showSection('dashboard');
}

function handleSignup(event) {
    event.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirm = document.getElementById('signup-confirm').value;

    if (password !== confirm) {
        alert('Passwords do not match');
        return;
    }

    const role = document.querySelector('.role-btn.active').innerText.toLowerCase();
    
    let newUser = {
        id: 'user-' + Date.now(),
        name: name,
        email: email,
        password: password,
        role: role,
        createdAt: new Date().toISOString(),
        bio: '',
        profileImage: 'assets/default-avatar.png',
        skillBadge: null,
        skillScore: 0,
        testCompleted: false,
        nextTestDate: null
    };

    if (role === 'talent') {
        newUser.tags = talentTags.map(t => t.text);
        newUser.connections = [];
        newUser.applications = [];
    } else {
        newUser.ventures = [];
        newUser.companyName = document.getElementById('founder-company').value;
        newUser.visionStatement = document.getElementById('founder-vision').value;
        newUser.requirements = [];
    }

    let users = JSON.parse(localStorage.getItem('users')) || [];
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    currentUser = newUser;
    currentUserRole = role;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem('userRole', currentUserRole);

    showApp();
    loadUserData();
    initializeChatbot();
    initializeCursorEffect();
    showSection('dashboard');
}

function logout() {
    currentUser = null;
    currentUserRole = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userRole');
    authMode = 'signin';
    document.getElementById('app-container').style.display = 'none';
    document.getElementById('landing-page').style.display = 'flex';
    document.getElementById('auth-section').style.display = 'flex';
    document.getElementById('signup-section').style.display = 'none';
    document.getElementById('auth-email').value = '';
    document.getElementById('auth-password').value = '';
}

/**
 * Toggle Profile Dropdown Menu
 */
function toggleProfileDropdown(event) {
    event.preventDefault();
    const dropdown = document.getElementById('profile-dropdown');
    dropdown.classList.toggle('open');
    
    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.nav-dropdown')) {
            dropdown.classList.remove('open');
        }
    });
}

// =============== NAVIGATION ===============
function showApp() {
    document.getElementById('landing-page').style.display = 'none';
    document.getElementById('app-container').style.display = 'block';
    updateNavMenu();
}

function goToDashboard() {
    const landingPage = document.getElementById('landing-page');
    const appContainer = document.getElementById('app-container');
    
    // Fade out landing page
    landingPage.style.animation = 'fadeOut 0.5s ease-out forwards';
    
    setTimeout(() => {
        landingPage.style.display = 'none';
        appContainer.style.display = 'block';
        appContainer.style.animation = 'fadeIn 0.5s ease-in forwards';
        initializeSettings();
        showAuth();
    }, 500);
}

function showAuth() {
    document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
    document.getElementById('auth-section').style.display = 'flex';
    document.getElementById('signup-section').style.display = 'none';
    document.getElementById('settings-section').style.display = 'none';
}


function showSection(section) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('signup-section').style.display = 'none';
    document.getElementById('settings-section').style.display = 'none';

    switch(section) {
        case 'dashboard':
            document.getElementById('dashboard-section').style.display = 'block';
            loadDashboard();
            break;
        case 'ventures':
            document.getElementById('ventures-section').style.display = 'block';
            loadVentures();
            break;
        case 'feed':
            document.getElementById('feed-section').style.display = 'block';
            loadFeed();
            break;
        case 'applications':
            document.getElementById('applications-section').style.display = 'block';
            loadApplications();
            break;
        case 'profile':
            document.getElementById('profile-section').style.display = 'block';
            loadProfile();
            break;
        case 'settings':
            document.getElementById('settings-section').style.display = 'block';
            // Set default tab
            showSettingsTab('display');
            break;
    }
}

function updateNavMenu() {
    const navMenu = document.getElementById('nav-menu');
    if (currentUserRole === 'founder') {
        // Add create venture option
        navMenu.innerHTML = `
            <li><a href="#" onclick="showSection('dashboard')" class="nav-link">Dashboard</a></li>
            <li><a href="#" onclick="showSection('ventures')" class="nav-link">Ventures</a></li>
            <li><a href="#" onclick="showSection('feed')" class="nav-link">Momentum</a></li>
            <li><a href="#" onclick="showCreateVenture()" class="nav-link">Create Venture</a></li>
            <li><a href="#" onclick="showSection('profile')" class="nav-link">Profile</a></li>
            <li><button onclick="logout()" class="nav-button">Logout</button></li>
        `;
    } else {
        navMenu.innerHTML = `
            <li><a href="#" onclick="showSection('dashboard')" class="nav-link">Dashboard</a></li>
            <li><a href="#" onclick="showSection('ventures')" class="nav-link">Ventures</a></li>
            <li><a href="#" onclick="showSection('feed')" class="nav-link">Momentum</a></li>
            <li><a href="#" onclick="showSection('applications')" class="nav-link">Applications</a></li>
            <li><a href="#" onclick="showSection('profile')" class="nav-link">Profile</a></li>
            <li><button onclick="logout()" class="nav-button">Logout</button></li>
        `;
    }
}

// =============== DASHBOARD ===============
function loadDashboard() {
    document.querySelector('.dashboard-header h1').innerText = `Welcome, ${currentUser.name}!`;
    
    // Load stats
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    const momentum = JSON.parse(localStorage.getItem('momentum') || '[]');
    
    const ventureCount = ventures.length;
    const applicationCount = applications.length;
    const momentumCount = momentum.length;
    
    document.getElementById('active-ventures-count').innerText = ventureCount;
    document.getElementById('connections-count').innerText = applicationCount;
    document.getElementById('applications-count').innerText = momentumCount;
    
    // Display skill badge
    if (currentUser.skillBadge) {
        document.getElementById('skill-badge').innerText = currentUser.skillBadge.toUpperCase();
        document.getElementById('skill-badge').style.color = SKILL_BADGES[currentUser.skillBadge].color;
    }

    // Update quick actions
    const quickActionsContainer = document.getElementById('quick-actions-container');
    quickActionsContainer.innerHTML = '';

    if (currentUserRole === 'founder') {
        quickActionsContainer.innerHTML = `
            <button onclick="showCreateVenture()" class="glass-card" style="padding: 1rem; text-align: center; cursor: pointer;">
                <h3>📊 Create Venture</h3>
                <p>Start a new project</p>
            </button>
            <button onclick="showSection('ventures')" class="glass-card" style="padding: 1rem; text-align: center; cursor: pointer;">
                <h3>🔍 Browse Ventures</h3>
                <p>Explore ${ventureCount} opportunities</p>
            </button>
            <button onclick="showSection('applications')" class="glass-card" style="padding: 1rem; text-align: center; cursor: pointer;">
                <h3>👥 Manage Applications</h3>
                <p>Review ${applicationCount} applicants</p>
            </button>
            <button onclick="showSection('feed')" class="glass-card" style="padding: 1rem; text-align: center; cursor: pointer;">
                <h3>📢 Activity Feed</h3>
                <p>View ${momentumCount} updates</p>
            </button>
        `;
    } else {
        quickActionsContainer.innerHTML = `
            <button onclick="showSection('ventures')" class="glass-card" style="padding: 1rem; text-align: center; cursor: pointer;">
                <h3>🚀 Browse Ventures</h3>
                <p>Explore ${ventureCount} opportunities</p>
            </button>
            <button onclick="takeSkillTest()" class="glass-card" style="padding: 1rem; text-align: center; cursor: pointer;">
                <h3>✅ Skill Test</h3>
                <p>Verify skills</p>
            </button>
            <button onclick="showSection('applications')" class="glass-card" style="padding: 1rem; text-align: center; cursor: pointer;">
                <h3>📋 My Applications</h3>
                <p>Track ${applicationCount} applications</p>
            </button>
            <button onclick="showSection('feed')" class="glass-card" style="padding: 1rem; text-align: center; cursor: pointer;">
                <h3>📢 Activity Feed</h3>
                <p>View ${momentumCount} updates</p>
            </button>
        `;
    }
}

// =============== TAG MANAGEMENT ===============
function addTalentTag() {
    const input = document.getElementById('talent-tag-input');
    const value = input.value.trim();
    
    if (value && !talentTags.some(t => t.text === value)) {
        talentTags.push({ text: value, id: 'tag-' + Date.now() });
        renderTalentTags();
        input.value = '';
    }
}

function renderTalentTags() {
    const container = document.getElementById('talent-tags-container');
    container.innerHTML = talentTags.map(tag => `
        <span class="tag">
            ${tag.text}
            <button type="button" onclick="removeTalentTag('${tag.id}')">×</button>
        </span>
    `).join('');
}

function removeTalentTag(id) {
    talentTags = talentTags.filter(t => t.id !== id);
    renderTalentTags();
}

function addVentureRequirement() {
    const input = document.getElementById('venture-requirement-input');
    const value = input.value.trim();
    
    if (value && !ventureRequirements.some(r => r.text === value)) {
        ventureRequirements.push({ text: value, id: 'req-' + Date.now() });
        renderVentureRequirements();
        input.value = '';
    }
}

function renderVentureRequirements() {
    const container = document.getElementById('venture-requirements');
    container.innerHTML = ventureRequirements.map(req => `
        <span class="tag">
            ${req.text}
            <button type="button" onclick="removeVentureRequirement('${req.id}')">×</button>
        </span>
    `).join('');
}

function removeVentureRequirement(id) {
    ventureRequirements = ventureRequirements.filter(r => r.id !== id);
    renderVentureRequirements();
}

function addRequirement() {
    const input = document.getElementById('profile-requirement-input');
    const value = input.value.trim();
    
    if (value && !profileRequirements.some(r => r.text === value)) {
        profileRequirements.push({ text: value, id: 'req-' + Date.now() });
        renderProfileRequirements();
        input.value = '';
    }
}

function renderProfileRequirements() {
    const container = document.getElementById('profile-requirements');
    container.innerHTML = profileRequirements.map(req => `
        <span class="tag-display">
            ${req.text}
        </span>
    `).join('');
}

function addProfileTag() {
    const input = document.getElementById('profile-tag-input');
    const value = input.value.trim();
    
    if (value && !profileTags.some(t => t.text === value)) {
        profileTags.push({ text: value, id: 'ptag-' + Date.now() });
        renderProfileTags();
        input.value = '';
    }
}

function renderProfileTags() {
    const container = document.getElementById('profile-tags');
    container.innerHTML = profileTags.map(tag => `
        <span class="tag-display">
            ${tag.text}
        </span>
    `).join('');
}

// =============== VENTURES ===============
function showCreateVenture() {
    // Check if user has passed skill test
    if (!currentUser.isLauncher && !currentUser.testCompleted) {
        alert('Please complete the skill verification test first');
        takeSkillTest();
        return;
    }

    talentTags = [];
    ventureRequirements = [];
    document.getElementById('ventures-section').style.display = 'none';
    document.getElementById('venture-details-section').style.display = 'none';
    document.getElementById('create-venture-section').style.display = 'block';
    document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
    document.getElementById('create-venture-section').style.display = 'block';
}

function handleCreateVenture(event) {
    event.preventDefault();
    
    const venture = {
        id: 'venture-' + Date.now(),
        name: document.getElementById('venture-name').value,
        vision: document.getElementById('venture-vision').value,
        area: document.getElementById('venture-area').value,
        founderId: currentUser.id,
        founderName: currentUser.name,
        logo: '🚀', // Default emoji
        requirements: ventureRequirements.map(r => r.text),
        positions: document.getElementById('venture-positions').value,
        createdAt: new Date().toISOString(),
        status: 'active',
        rating: 0,
        reviews: [],
        applications: []
    };

    let ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    ventures.push(venture);
    localStorage.setItem('ventures', JSON.stringify(ventures));

    // Add to founder's ventures
    currentUser.ventures = currentUser.ventures || [];
    currentUser.ventures.push(venture.id);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    alert('Venture created successfully!');
    document.getElementById('create-venture-form').reset();
    ventureRequirements = [];
    showSection('ventures');
}

function loadVentures() {
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    const grid = document.getElementById('ventures-grid');
    
    grid.innerHTML = ventures.map(venture => {
        const skillBadge = getSkillBadgeForVenture(venture);
        const momentumColor = venture.momentumScore >= 70 ? '#22c55e' : venture.momentumScore >= 40 ? '#f59e0b' : '#ef4444';
        const momentumStatus = getMomentumStatus(venture.momentumScore || 0);
        
        return `
            <div class="venture-card" onclick="showVentureDetails('${venture.id}')">
                <div class="venture-card-image">
                    <div class="venture-logo-display">${venture.logo}</div>
                    ${skillBadge ? `<div class="venture-card-badge">${skillBadge.label}</div>` : ''}
                    <div class="venture-status-badge">${venture.status}</div>
                </div>
                <div class="venture-card-content">
                    <h3 class="venture-card-title">${venture.name}</h3>
                    <p class="venture-card-area">${venture.area}</p>
                    <p class="venture-card-description">${venture.vision.substring(0, 85)}...</p>
                    <div class="venture-card-meta">
                        <span class="venture-meta-item">📍 ${venture.positions} positions</span>
                        <span class="venture-meta-item">⭐ ${venture.rating}</span>
                        <span class="venture-meta-item" style="color: ${momentumColor}; font-weight: 600;" title="Platform activity momentum score">🔥 ${venture.momentumScore || 0}/100 ${momentumStatus}</span>
                    </div>
                    <div class="venture-card-skills">
                        ${venture.requirements.slice(0, 3).map(req => `
                            <span class="venture-skill-tag">${req}</span>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    if (ventures.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #b4b9d1;">No ventures yet. Be the first to create one!</p>';
    }
}

function getSkillBadgeForVenture(venture) {
    // Get average rating badge
    if (venture.reviews.length > 0) {
        const avgRating = venture.reviews.reduce((a, b) => a + b.rating, 0) / venture.reviews.length;
        if (avgRating >= 26) return SKILL_BADGES.diamond;
        if (avgRating >= 20) return SKILL_BADGES.platinum;
        if (avgRating >= 15) return SKILL_BADGES.gold;
        if (avgRating >= 10) return SKILL_BADGES.silver;
        if (avgRating >= 7) return SKILL_BADGES.bronze;
    }
    return null;
}

function showVentureDetails(ventureId) {
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    const venture = ventures.find(v => v.id === ventureId);
    
    if (!venture) return;

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const founder = users.find(u => u.id === venture.founderId) || {};

    const skillBadge = getSkillBadgeForVenture(venture);
    const momentumScore = venture.momentumScore || 0;
    const momentumStatus = getMomentumStatus(momentumScore);
    const momentumColor = momentumScore >= 70 ? '#22c55e' : momentumScore >= 40 ? '#f59e0b' : '#ef4444';

    const detailsHtml = `
        <div class="venture-profile-header">
            <div class="venture-profile-logo">${venture.logo}</div>
            <div class="venture-profile-info">
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <div>
                        <h1>${venture.name}</h1>
                        <p class="venture-profile-area">${venture.area}</p>
                        <p class="venture-profile-founder">Founded by <strong>${venture.founderName}</strong></p>
                        ${skillBadge ? `<span class="profile-badge" style="background: ${skillBadge.color}; color: #000;">${skillBadge.label}</span>` : ''}
                    </div>
                </div>
            </div>
        </div>

        <div class="venture-section">
            <h3>Momentum Score</h3>
            <div style="background: rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 12px; border: 1px solid var(--glass-border);">
                <div style="display: flex; align-items: center; gap: 1.5rem; margin-bottom: 0.75rem;">
                    <div style="font-size: 3rem; color: ${momentumColor}; font-weight: 700;">${momentumScore}</div>
                    <div>
                        <div style="font-size: 1.2rem; font-weight: 600; color: ${momentumColor};">${momentumStatus}</div>
                        <p style="color: #b4b9d1; margin-top: 0.25rem; font-size: 0.9rem;">Calculated from platform activity: updates, engagement, and consistency</p>
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid rgba(255,255,255,0.1);">
                    <div>
                        <p style="color: #b4b9d1; font-size: 0.85rem;">Closed Problems</p>
                        <p style="font-size: 1.5rem; font-weight: 600; color: var(--primary-color);">${venture.closedProblems || 0}</p>
                    </div>
                    <div>
                        <p style="color: #b4b9d1; font-size: 0.85rem;">Active Contributors</p>
                        <p style="font-size: 1.5rem; font-weight: 600; color: var(--secondary-color);">${(venture.verifiedContributors || []).length}</p>
                    </div>
                    <div>
                        <p style="color: #b4b9d1; font-size: 0.85rem;">Engagement Actions</p>
                        <p style="font-size: 1.5rem; font-weight: 600; color: #f59e0b;">${venture.engagementCount || 0}</p>
                    </div>
                    <div>
                        <p style="color: #b4b9d1; font-size: 0.85rem;">Last Update</p>
                        <p style="font-size: 0.95rem; color: var(--text-secondary);">${venture.lastUpdatedAt ? new Date(venture.lastUpdatedAt).toLocaleDateString() : 'Never'}</p>
                    </div>
                </div>
            </div>
        </div>

        <div class="venture-section">
            <h3>Vision Statement</h3>
            <p>${venture.vision}</p>
        </div>

        <div class="venture-section">
            <h3>Skills & Requirements</h3>
            <div>
                ${venture.requirements.map(req => `<span class="venture-requirement-tag">${req}</span>`).join('')}
            </div>
        </div>

        <div class="venture-section">
            <h3>Open Positions</h3>
            <p>${venture.positions}</p>
        </div>

        ${venture.reviews && venture.reviews.length > 0 ? `
            <div class="venture-section">
                <h3>Reviews & Ratings</h3>
                ${venture.reviews.map(review => `
                    <div style="background: rgba(255,255,255,0.05); padding: 1rem; border-radius: 8px; margin-bottom: 0.5rem;">
                        <p><strong>${review.author}</strong> - ${review.rating}/30 points</p>
                        <p>${review.comment}</p>
                    </div>
                `).join('')}
            </div>
        ` : ''}

        <div class="venture-action-buttons">
            ${currentUserRole === 'talent' && currentUser.testCompleted ? `
                <button onclick="applyForVenture('${ventureId}')" class="btn-primary">Apply Now</button>
            ` : ''}
            ${currentUserRole === 'founder' && currentUser.id === venture.founderId ? `
                <button onclick="deleteVenture('${ventureId}')" class="btn-secondary" style="background: rgba(239, 68, 68, 0.2); border-color: #ef4444; color: #fca5a5;">Delete Venture</button>
            ` : ''}
        </div>
    `;

    document.getElementById('venture-details-content').innerHTML = detailsHtml;
    document.querySelector('.section').style.display = 'none';
    document.getElementById('ventures-section').style.display = 'none';
    document.getElementById('venture-details-section').style.display = 'block';
}

function applyForVenture(ventureId) {
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    const venture = ventures.find(v => v.id === ventureId);
    
    if (!venture) return;

    const application = {
        id: 'app-' + Date.now(),
        ventureId: ventureId,
        talentId: currentUser.id,
        talentName: currentUser.name,
        talentEmail: currentUser.email,
        tags: currentUser.tags || [],
        status: 'pending',
        appliedAt: new Date().toISOString(),
        message: `I'm interested in joining ${venture.name}`
    };

    venture.applications = venture.applications || [];
    venture.applications.push(application);
    localStorage.setItem('ventures', JSON.stringify(ventures));

    // Add to talent's applications
    currentUser.applications = currentUser.applications || [];
    currentUser.applications.push(application.id);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    alert('Application submitted successfully!');
    showSection('ventures');
}

function deleteVenture(ventureId) {
    if (!confirm('Are you sure you want to delete this venture?')) return;
    
    let ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    ventures = ventures.filter(v => v.id !== ventureId);
    localStorage.setItem('ventures', JSON.stringify(ventures));

    showSection('ventures');
}

function filterVentures() {
    const searchTerm = document.getElementById('search-ventures').value.toLowerCase();
    const filterType = document.getElementById('filter-select').value;
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];

    let filtered = ventures.filter(v => 
        v.name.toLowerCase().includes(searchTerm) ||
        v.area.toLowerCase().includes(searchTerm) ||
        v.requirements.some(r => r.toLowerCase().includes(searchTerm))
    );

    // Apply additional filters
    if (filterType === 'new') {
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (filterType === 'old') {
        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (filterType === 'high-performing') {
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (filterType === 'low-performing') {
        filtered.sort((a, b) => (a.rating || 0) - (b.rating || 0));
    }

    const grid = document.getElementById('ventures-grid');
    grid.innerHTML = filtered.map(venture => {
        const skillBadge = getSkillBadgeForVenture(venture);
        return `
            <div class="venture-card" onclick="showVentureDetails('${venture.id}')">
                <div class="venture-card-image">
                    ${venture.logo}
                    ${skillBadge ? `<div class="venture-card-badge">${skillBadge.label}</div>` : ''}
                </div>
                <div class="venture-card-content">
                    <h3 class="venture-card-title">${venture.name}</h3>
                    <p class="venture-card-area">${venture.area}</p>
                    <p class="venture-card-description">${venture.vision.substring(0, 80)}...</p>
                    <div class="venture-card-skills">
                        ${venture.requirements.slice(0, 3).map(req => `
                            <span class="venture-skill-tag">${req}</span>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// =============== SKILL TEST ===============
async function takeSkillTest() {
    // Check if user is launcher (can bypass)
    if (currentUser.isLauncher) {
        currentUser.testCompleted = true;
        currentUser.skillBadge = 'diamond';
        currentUser.skillScore = 30;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        alert('Launcher account - Full access granted!');
        return;
    }

    // Check if already completed test today
    if (currentUser.testCompleted) {
        const nextTestDate = new Date(currentUser.nextTestDate);
        if (nextTestDate > new Date()) {
            alert(`You can take the test again on ${nextTestDate.toLocaleDateString()}`);
            return;
        }
    }

    skillTestInProgress = true;
    testAnswers = [];
    document.querySelector('.section').style.display = 'none';
    document.getElementById('skill-test-section').style.display = 'block';
    
    // Generate questions using Groq API
    const questions = await generateSkillQuestions();
    displaySkillTest(questions);
}

async function generateSkillQuestions() {
    // Generate questions based on user's selected skills/tags
    const userTags = currentUser.tags || currentUser.skills || [];
    return generateSkillQuestionsFromTags(userTags);
}

function generateSkillQuestionsFromTags(userTags) {
    // Comprehensive question database organized by skill
    const questionDatabase = {
        'javascript': [
            { question: 'What is a closure in JavaScript?', options: ['A variable scope', 'A function that remembers variables from outer scope', 'A memory leak', 'A loop statement'], correctAnswer: 1 },
            { question: 'What does async/await do?', options: ['Makes code faster', 'Handles asynchronous operations cleanly', 'Creates new threads', 'Prevents errors'], correctAnswer: 1 },
            { question: 'What is event delegation?', options: ['Event scheduling', 'Handling events on parent elements', 'CSS events', 'Browser feature'], correctAnswer: 1 },
            { question: 'What is destructuring?', options: ['Breaking code', 'Unpacking values from objects/arrays', 'Minifying', 'Type conversion'], correctAnswer: 1 },
            { question: 'What is the event loop?', options: ['CSS feature', 'Manages task and callback execution', 'Animation loop', 'Browser timer'], correctAnswer: 1 }
        ],
        'react': [
            { question: 'What is a React Hook?', options: ['CSS feature', 'Function for state management', 'Testing tool', 'Design pattern'], correctAnswer: 1 },
            { question: 'What is JSX?', options: ['Java syntax', 'JavaScript XML syntax', 'JSON extension', 'Testing library'], correctAnswer: 1 },
            { question: 'What does useState do?', options: ['Static analysis', 'Manages component state', 'Creates routes', 'Handles styles'], correctAnswer: 1 },
            { question: 'What is useEffect for?', options: ['Side effects in components', 'Performance', 'Routing', 'Styling'], correctAnswer: 0 },
            { question: 'What is the virtual DOM?', options: ['Browser memory', 'Shadow DOM', 'In-memory representation of DOM', 'CSS feature'], correctAnswer: 2 }
        ],
        'python': [
            { question: 'What is a decorator in Python?', options: ['CSS feature', 'Function wrapper', 'Variable type', 'Import'], correctAnswer: 1 },
            { question: 'What is list comprehension?', options: ['Documentation', 'Compact way to create lists', 'Loop', 'Error handling'], correctAnswer: 1 },
            { question: 'What is the GIL?', options: ['Graphics Library', 'Global Interpreter Lock', 'Git layer', 'Graphics module'], correctAnswer: 1 },
            { question: 'What does pip do?', options: ['Installation tool', 'Package manager', 'Python module', 'All of above'], correctAnswer: 3 },
            { question: 'What is PEP 8?', options: ['Python module', 'Style guide', 'Testing framework', 'Database tool'], correctAnswer: 1 }
        ],
        'node.js': [
            { question: 'What is npm?', options: ['Python Module', 'Node Package Manager', 'Network Protocol', 'Manager Protocol'], correctAnswer: 1 },
            { question: 'What is Express?', options: ['Speed measurement', 'Web framework', 'Package name', 'Testing library'], correctAnswer: 1 },
            { question: 'What is middleware?', options: ['Database layer', 'Function processing requests', 'CSS tool', 'Runtime'], correctAnswer: 1 },
            { question: 'What does require() do?', options: ['Needs modules', 'Imports modules', 'Demands code', 'Loads config'], correctAnswer: 1 },
            { question: 'What is package.json?', options: ['Config file', 'Project metadata', 'Dependency list', 'All of above'], correctAnswer: 3 }
        ],
        'sql': [
            { question: 'What does JOIN do?', options: ['Combines rows from tables', 'Deletes data', 'Creates index', 'Backs up database'], correctAnswer: 0 },
            { question: 'What is a PRIMARY KEY?', options: ['First column', 'Unique identifier', 'Security feature', 'Index'], correctAnswer: 1 },
            { question: 'What does GROUP BY do?', options: ['Sorts results', 'Aggregates data by column', 'Filters records', 'Joins tables'], correctAnswer: 1 },
            { question: 'What is a subquery?', options: ['Slow query', 'Query within another query', 'Join operation', 'Index'], correctAnswer: 1 },
            { question: 'What does UNION do?', options: ['Joins tables', 'Combines result sets', 'Merges columns', 'Filters data'], correctAnswer: 1 }
        ],
        'mongodb': [
            { question: 'MongoDB uses which data format?', options: ['XML', 'CSV', 'JSON/BSON', 'SQL'], correctAnswer: 2 },
            { question: 'What is a document?', options: ['Text file', 'JSON-like object', 'SQL record', 'Table'], correctAnswer: 1 },
            { question: 'What is a collection?', options: ['Group of documents', 'Database group', 'Index', 'Schema'], correctAnswer: 0 },
            { question: 'What is ObjectId?', options: ['Identifier', 'Unique document ID', 'Index', 'Query'], correctAnswer: 1 },
            { question: 'What does .find() do?', options: ['Creates query', 'Retrieves documents', 'Updates records', 'Deletes data'], correctAnswer: 1 }
        ],
        'css': [
            { question: 'What is flexbox?', options: ['Flexible boxes', 'Layout model', 'Animation', 'Color system'], correctAnswer: 1 },
            { question: 'What is specificity?', options: ['Accuracy', 'CSS priority system', 'Speed', 'Syntax'], correctAnswer: 1 },
            { question: 'What does z-index do?', options: ['Zoom', 'Controls stacking order', 'Size', 'Speed'], correctAnswer: 1 },
            { question: 'What is a pseudo-class?', options: ['Fake class', 'State selector', 'CSS extension', 'Theme'], correctAnswer: 1 },
            { question: 'What is media query?', options: ['Database', 'Responsive design tool', 'Animation', 'Font'], correctAnswer: 1 }
        ],
        'html': [
            { question: 'What does semantic HTML mean?', options: ['All HTML', 'Meaningful markup', 'Valid HTML', 'Clean code'], correctAnswer: 1 },
            { question: 'What is the purpose of alt text?', options: ['Alternative styling', 'Accessibility for images', 'SEO only', 'Backup'], correctAnswer: 1 },
            { question: 'What is the difference between div and span?', options: ['No difference', 'Block vs inline elements', 'Styling', 'None'], correctAnswer: 1 },
            { question: 'What is a form?', options: ['Layout', 'User input collection', 'Structure', 'Template'], correctAnswer: 1 },
            { question: 'What is DOCTYPE?', options: ['Document type', 'HTML version', 'Markup declaration', 'All of above'], correctAnswer: 3 }
        ]
    };
    
    // Normalize user tags to lowercase
    const normalizedTags = userTags.map(tag => tag.toLowerCase().trim());
    
    // Collect questions for user's skills
    let selectedQuestions = [];
    
    for (const tag of normalizedTags) {
        const skillQuestions = questionDatabase[tag];
        if (skillQuestions) {
            selectedQuestions.push(...skillQuestions);
        }
    }
    
    // If no matching skills, include some general questions
    if (selectedQuestions.length === 0) {
        selectedQuestions = [
            ...questionDatabase['javascript'].slice(0, 2),
            ...questionDatabase['html'].slice(0, 2),
            ...questionDatabase['css'].slice(0, 1)
        ];
    }
    
    // Shuffle questions and return 10 random ones
    return selectedQuestions
        .sort(() => Math.random() - 0.5)
        .slice(0, 10);
}

function generateDefaultQuestions() {
    return [
        {
            question: "What is the primary advantage of using version control?",
            options: ["Track code changes over time", "Increase application speed", "Reduce server costs", "Improve UI design"],
            correctAnswer: 0
        },
        {
            question: "Which of these is NOT a JavaScript framework?",
            options: ["React", "Vue", "Angular", "MySQL"],
            correctAnswer: 3
        },
        {
            question: "What does REST stand for?",
            options: ["Representational State Transfer", "Remote System Transfer", "Rapid Extension Specification", "Restricted Entity Storage"],
            correctAnswer: 0
        },
        {
            question: "Which CSS property is used for animations?",
            options: ["transform", "animation", "transition", "all of the above"],
            correctAnswer: 3
        },
        {
            question: "What is a microservice architecture?",
            options: ["A single monolithic application", "Breaking an app into small, independent services", "A type of database", "A front-end framework"],
            correctAnswer: 1
        },
        {
            question: "Which is a relational database?",
            options: ["MongoDB", "Firebase", "PostgreSQL", "Redis"],
            correctAnswer: 2
        },
        {
            question: "What does API stand for?",
            options: ["Application Programming Interface", "Advanced Performance Interface", "Automated Process Integration", "Application Protocol Interface"],
            correctAnswer: 0
        },
        {
            question: "In agile development, what is a sprint?",
            options: ["A type of bug", "A time-boxed iteration", "A testing phase", "A deployment process"],
            correctAnswer: 1
        },
        {
            question: "Which HTTP status code indicates success?",
            options: ["400", "500", "200", "404"],
            correctAnswer: 2
        },
        {
            question: "What is the purpose of unit testing?",
            options: ["To test the entire application", "To test individual components", "To test user interface", "To test database performance"],
            correctAnswer: 1
        }
    ];
}

function displaySkillTest(questions) {
    const testContent = document.getElementById('test-content');
    
    testContent.innerHTML = questions.map((q, idx) => `
        <div class="test-question" id="question-${idx}" style="${idx === 0 ? '' : 'display: none;'}">
            <div class="test-question-text">Question ${idx + 1} of ${questions.length}: ${q.question}</div>
            <div class="test-options">
                ${q.options.map((option, optIdx) => `
                    <label class="test-option">
                        <input type="radio" name="question-${idx}" value="${optIdx}" onchange="selectAnswer(${idx}, ${optIdx})">
                        ${option}
                    </label>
                `).join('')}
            </div>
            <div class="test-navigation" style="display: flex; gap: 1rem; margin-top: 1.5rem; justify-content: space-between;">
                <button class="btn-secondary" id="prev-btn-${idx}" onclick="previousQuestion(${idx}, ${questions.length})" style="${idx === 0 ? 'display: none;' : ''}">
                    ← Previous
                </button>
                ${idx === questions.length - 1 ? `
                    <button class="btn-primary" onclick="submitSkillTestNow()" style="flex: 1;">
                        Submit Test
                    </button>
                ` : `
                    <button class="btn-primary" id="next-btn-${idx}" onclick="nextQuestion(${idx}, ${questions.length})" style="flex: 1;">
                        Next Question →
                    </button>
                `}
            </div>
        </div>
    `).join('');

    let currentQuestion = 0;
    let timePerQuestion = 60;
    let remainingTime = timePerQuestion;

    // Timer
    testTimer = setInterval(() => {
        remainingTime--;
        document.getElementById('timer-display').innerText = remainingTime;

        if (remainingTime <= 10) {
            document.getElementById('test-timer').classList.add('timer-low');
        }

        if (remainingTime <= 0) {
            // Move to next question or submit
            if (currentQuestion < questions.length - 1) {
                currentQuestion++;
                remainingTime = timePerQuestion;
                showQuestion(currentQuestion, questions.length);
            } else {
                submitSkillTestNow();
            }
        }
    }, 1000);

    function showQuestion(qIdx, total) {
        document.querySelectorAll('.test-question').forEach(q => q.style.display = 'none');
        document.getElementById(`question-${qIdx}`).style.display = 'block';
        document.getElementById('question-number').innerText = `Question ${qIdx + 1}`;
        document.getElementById('progress-fill').style.width = ((qIdx + 1) / total * 100) + '%';
        remainingTime = timePerQuestion;
        document.getElementById('test-timer').classList.remove('timer-low');
    }

    window.selectAnswer = function(qIdx, ansIdx) {
        testAnswers[qIdx] = ansIdx;
    };

    window.nextQuestion = function(qIdx, total) {
        if (qIdx < total - 1) {
            currentQuestion++;
            showQuestion(currentQuestion, total);
        }
    };

    window.previousQuestion = function(qIdx, total) {
        if (qIdx > 0) {
            currentQuestion--;
            showQuestion(currentQuestion, total);
        }
    };

    window.submitSkillTestNow = function() {
        clearInterval(testTimer);
        submitSkillTest(questions);
    };
}

function submitSkillTest(questions) {
    clearInterval(testTimer);
    
    // Calculate score
    let score = 0;
    testAnswers.forEach((answer, idx) => {
        if (answer === questions[idx].correctAnswer) {
            score += 3; // 3 points per correct answer
        }
    });

    // Determine badge
    let badge = null;
    let passTest = true;
    let nextTestDate = null;

    if (score < 6) {
        passTest = false;
        nextTestDate = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours
    } else if (score >= 26) {
        badge = 'diamond';
    } else if (score >= 20) {
        badge = 'platinum';
    } else if (score >= 15) {
        badge = 'gold';
    } else if (score >= 10) {
        badge = 'silver';
    } else if (score >= 7) {
        badge = 'bronze';
    }

    currentUser.skillScore = score;
    currentUser.skillBadge = badge;
    currentUser.testCompleted = passTest;
    currentUser.nextTestDate = nextTestDate;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    const resultMessage = passTest 
        ? `Congratulations! You scored ${score}/30 and earned the ${badge?.toUpperCase() || 'BRONZE'} badge!`
        : `Your score was ${score}/30 (minimum 6 required). You can retake the test on ${nextTestDate?.toLocaleDateString()}.`;

    alert(resultMessage);
    skillTestInProgress = false;
    showSection('dashboard');
}

// =============== PROBLEM-TO-TALENT MATCHING ===============

/**
 * Create a startup problem/task
 * Called by founders when they have a specific task
 */
function createStartupProblem(problem) {
    const newProblem = {
        id: 'problem-' + Date.now(),
        startupId: currentUser.id,
        startupName: currentUser.companyName || currentUser.name,
        requiredSkills: Array.isArray(problem.requiredSkills) ? problem.requiredSkills : problem.requiredSkills.split(',').map(s => s.trim()),
        expectedDuration: problem.expectedDuration || '2 weeks',
        difficulty: problem.difficulty || 'Medium',
        startupStage: problem.startupStage || 'MVP',
        description: problem.description || '',
        budget: problem.budget || 'TBD',
        createdAt: new Date().toISOString(),
        isOpen: true
    };

    // Save to localStorage
    let allProblems = JSON.parse(localStorage.getItem('startupProblems') || '[]');
    allProblems.push(newProblem);
    localStorage.setItem('startupProblems', JSON.stringify(allProblems));

    // Calculate matches with all talents
    const matches = generateMatches(newProblem);
    newProblem.topMatches = matches;

    console.log('Problem created:', newProblem);
    return newProblem;
}

/**
 * Generate talent matches for a problem
 */
function generateMatches(problem) {
    const talents = JSON.parse(localStorage.getItem('talentProfiles') || '[]');
    
    if (talents.length === 0) {
        // Use sample talents for demo
        return [];
    }

    return findBestMatches(talents, problem, 5);
}

/**
 * Get best matches for a specific problem
 */
function getMatchesForProblem(problemId) {
    const problems = JSON.parse(localStorage.getItem('startupProblems') || '[]');
    const problem = problems.find(p => p.id === problemId);
    
    if (!problem) return [];

    return generateMatches(problem);
}

/**
 * Get problems that match a talent's profile
 */
function getProblemsForTalent(talentId) {
    const talent = currentUser; // Current talent user
    const problems = JSON.parse(localStorage.getItem('startupProblems') || '[]');

    const matchedProblems = problems
        .filter(p => p.isOpen)
        .map(problem => ({
            problem: problem,
            score: calculateMatchScore(talent, problem),
            matchPercentage: calculateMatchScore(talent, problem),
            matchLabel: getMatchLabel(calculateMatchScore(talent, problem))
        }))
        .sort((a, b) => b.score - a.score);

    return matchedProblems;
}

/**
 * Display best matches for a problem (Founder view)
 */
function displayBestMatches(problemId) {
    const matches = getMatchesForProblem(problemId);
    const matchesContainer = document.getElementById('problem-matches');
    
    if (!matchesContainer) return;

    if (matches.length === 0) {
        matchesContainer.innerHTML = '<p>No matching talents found yet.</p>';
        return;
    }

    matchesContainer.innerHTML = matches.map((match, idx) => `
        <div class="talent-match-card" style="border-left: 4px solid ${match.matchColor};">
            <div class="match-header">
                <div>
                    <h4>${match.talent.name}</h4>
                    <p style="font-size: 0.9rem; color: #999;">${match.talent.role} • ${match.talent.experienceLevel}</p>
                </div>
                <div class="match-score" style="background: ${match.matchColor}; color: white; padding: 0.5rem 1rem; border-radius: 20px; font-weight: bold;">
                    ${match.matchPercentage}%
                </div>
            </div>
            <p style="color: #999; font-size: 0.9rem; margin: 0.5rem 0;">${match.matchLabel}</p>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin: 0.5rem 0;">
                ${match.talent.skills.slice(0, 3).map(skill => `
                    <span style="background: rgba(99, 102, 241, 0.2); padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.85rem;">
                        ${skill}
                    </span>
                `).join('')}
            </div>
            <p style="font-size: 0.9rem; color: #999; margin: 0.5rem 0;">
                📊 Past Contributions: ${match.talent.pastContributions}
            </p>
            <button onclick="connectWithTalent('${match.talent.id}')" style="margin-top: 0.5rem; padding: 0.5rem 1rem; background: #6366f1; color: white; border: none; border-radius: 6px; cursor: pointer;">
                Connect
            </button>
        </div>
    `).join('');
}

/**
 * Display problems for a talent (Talent view)
 */
function displayMatchedProblems() {
    const problems = getProblemsForTalent(currentUser.id);
    const problemsContainer = document.getElementById('matched-problems');
    
    if (!problemsContainer) return;

    if (problems.length === 0) {
        problemsContainer.innerHTML = '<p>No matching problems found. Check back later!</p>';
        return;
    }

    problemsContainer.innerHTML = problems.map((item, idx) => `
        <div class="problem-match-card" style="border-left: 4px solid ${item.matchColor};">
            <div class="problem-header">
                <div>
                    <h4>${item.problem.startupName}</h4>
                    <p style="font-size: 0.9rem; color: #999;">${item.problem.difficulty} • ${item.problem.expectedDuration}</p>
                </div>
                <div class="match-score" style="background: ${item.matchColor}; color: white; padding: 0.5rem 1rem; border-radius: 20px; font-weight: bold;">
                    ${item.matchPercentage}%
                </div>
            </div>
            <p style="color: #ccc; margin: 0.5rem 0;">${item.problem.description.substring(0, 100)}...</p>
            <p style="color: #999; font-size: 0.9rem; margin: 0.5rem 0;">${item.matchLabel}</p>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin: 0.5rem 0;">
                ${item.problem.requiredSkills.slice(0, 3).map(skill => `
                    <span style="background: rgba(99, 102, 241, 0.2); padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.85rem;">
                        ${skill}
                    </span>
                `).join('')}
            </div>
            <button onclick="applyForProblem('${item.problem.id}')" style="margin-top: 0.5rem; padding: 0.5rem 1rem; background: #10b981; color: white; border: none; border-radius: 6px; cursor: pointer; width: 100%;">
                Apply Now
            </button>
        </div>
    `).join('');
}

function connectWithTalent(talentId) {
    alert('Connect feature coming soon!');
}

function applyForProblem(problemId) {
    alert('Application submitted! You will be contacted soon.');
}

// =============== PROFILE ===============
function loadProfile() {
    profileTags = (currentUser.tags || []).map(t => ({ text: t, id: 'tag-' + Math.random() }));
    profileRequirements = (currentUser.requirements || []).map(r => ({ text: r, id: 'req-' + Math.random() }));

    document.getElementById('profile-name').innerText = currentUser.name;
    document.getElementById('profile-email').innerText = currentUser.email;
    document.getElementById('profile-image').src = currentUser.profileImage || 'assets/default-avatar.png';
    document.getElementById('profile-bio').value = currentUser.bio || '';

    if (currentUserRole === 'founder') {
        document.getElementById('profile-talent-section').style.display = 'none';
        document.getElementById('profile-founder-section').style.display = 'block';
        document.getElementById('profile-venture-name').value = currentUser.companyName || '';
        document.getElementById('profile-venture-vision').value = currentUser.visionStatement || '';
        document.getElementById('profile-venture-area').value = currentUser.ventureArea || '';
        renderProfileRequirements();
    } else {
        document.getElementById('profile-talent-section').style.display = 'block';
        document.getElementById('profile-founder-section').style.display = 'none';
        renderProfileTags();
    }

    if (currentUser.skillBadge) {
        document.getElementById('profile-badge').innerText = currentUser.skillBadge.toUpperCase();
        document.getElementById('profile-badge').style.color = SKILL_BADGES[currentUser.skillBadge].color;
    }
}

function uploadProfileImage() {
    const file = document.getElementById('profile-image-input').files[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
        alert('Please upload an image file');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        const imageData = e.target.result;
        currentUser.profileImage = imageData;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        document.getElementById('profile-image').src = imageData;
        console.log('Profile image updated successfully');
    };
    reader.onerror = () => {
        alert('Error reading file');
    };
    reader.readAsDataURL(file);
}

function saveProfile() {
    currentUser.bio = document.getElementById('profile-bio').value;
    
    if (currentUserRole === 'founder') {
        currentUser.companyName = document.getElementById('profile-venture-name').value;
        currentUser.visionStatement = document.getElementById('profile-venture-vision').value;
        currentUser.ventureArea = document.getElementById('profile-venture-area').value;
        currentUser.requirements = profileRequirements.map(r => r.text);
    } else {
        currentUser.tags = profileTags.map(t => t.text);
    }

    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    alert('Profile saved successfully!');
    loadProfile();
}

// =============== FEED ===============
function loadFeed() {
    const momentum = JSON.parse(localStorage.getItem('momentum')) || [];
    const container = document.getElementById('feed-container');
    
    if (momentum.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #b4b9d1; padding: 2rem;">No updates yet. Check back soon for exciting news!</p>';
        return;
    }

    container.innerHTML = momentum.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .map(item => {
            const date = new Date(item.timestamp);
            const timeAgo = getTimeAgo(date);
            return `
                <div class="feed-item">
                    <div class="feed-header">
                        <div class="feed-avatar">${item.avatar}</div>
                        <div class="feed-info">
                            <div class="feed-title">${item.userName}</div>
                            <div class="feed-action">${item.action} <strong>${item.target || 'an opportunity'}</strong></div>
                            <div class="feed-time">${timeAgo}</div>
                        </div>
                    </div>
                    <div class="feed-content">${item.description}</div>
                    <div class="feed-engagement">
                        <span class="feed-engagement-item">❤️ ${item.likes} likes</span>
                        <span class="feed-engagement-item">💬 ${item.comments || 0} comments</span>
                        <span class="feed-engagement-item">↗️ ${item.shares || 0} shares</span>
                    </div>
                </div>
            `;
        }).join('');
}

function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' years ago';
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' months ago';
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' days ago';
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' hours ago';
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' minutes ago';
    return Math.floor(seconds) + ' seconds ago';
}

// =============== APPLICATIONS ===============
function loadApplications() {
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    const allApplications = JSON.parse(localStorage.getItem('applications') || '[]');
    const container = document.getElementById('applications-container');

    if (currentUserRole === 'founder') {
        // Show applications to my ventures
        let myVenturesApplications = [];
        ventures.filter(v => v.founderId === currentUser.id).forEach(venture => {
            (venture.applications || []).forEach(app => {
                myVenturesApplications.push({ 
                    ...app, 
                    venture: venture.name,
                    ventureId: venture.id 
                });
            });
        });

        if (myVenturesApplications.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #b4b9d1; padding: 2rem;">No applications yet. Share your venture to attract talent.</p>';
            return;
        }

        container.innerHTML = myVenturesApplications.map(app => `
            <div class="application-card">
                <div class="application-header">
                    <div class="application-avatar">${app.talentName.charAt(0)}</div>
                    <div>
                        <div class="application-title">${app.talentName}</div>
                        <div class="application-info">${app.venture} • ${new Date(app.appliedAt).toLocaleDateString()}</div>
                        ${app.matchScore ? `<div class="application-match">Match: ${app.matchScore}%</div>` : ''}
                    </div>
                    <span class="application-status application-status-${app.status}">${app.status}</span>
                </div>
                <div class="application-skills">
                    ${(app.skills || []).map(skill => `<span class="skill-badge">${skill}</span>`).join('')}
                </div>
                <div style="color: #b4b9d1; margin: 1rem 0; font-size: 0.9rem;">${app.experience}</div>
                <div style="color: #b4b9d1; margin-bottom: 1rem;">"${app.message}"</div>
                <div class="application-actions">
                    <button class="btn-primary" onclick="approveApplication('${app.id}')">Approve</button>
                    <button class="btn-secondary" onclick="rejectApplication('${app.id}')" style="background: rgba(239, 68, 68, 0.2); border-color: #ef4444; color: #fca5a5;">Reject</button>
                </div>
            </div>
        `).join('');
    } else {
        // Show my applications
        const myApplications = allApplications.filter(app => app.talentId === currentUser.id);

        if (myApplications.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #b4b9d1; padding: 2rem;">You haven\'t applied to any ventures yet. Browse opportunities in the Ventures section!</p>';
            return;
        }

        container.innerHTML = myApplications.map(app => {
            const venture = ventures.find(v => v.id === app.ventureId);
            return `
                <div class="application-card">
                    <div class="application-header">
                        <div class="application-avatar">${app.venture?.charAt(0) || '🚀'}</div>
                        <div>
                            <div class="application-title">${app.venture || 'Unknown Venture'}</div>
                            <div class="application-info">Applied ${new Date(app.appliedAt).toLocaleDateString()}</div>
                            ${app.matchScore ? `<div class="application-match">Match: ${app.matchScore}%</div>` : ''}
                        </div>
                        <span class="application-status application-status-${app.status}">${app.status}</span>
                    </div>
                    <div class="application-skills">
                        ${(app.skills || []).map(skill => `<span class="skill-badge">${skill}</span>`).join('')}
                    </div>
                    <div style="color: #b4b9d1; margin-bottom: 1rem;">${app.message}</div>
                </div>
            `;
        }).join('');
    }
}

function approveApplication(appId) {
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    for (let v of ventures) {
        const app = v.applications?.find(a => a.id === appId);
        if (app) {
            app.status = 'approved';
            break;
        }
    }
    localStorage.setItem('ventures', JSON.stringify(ventures));
    loadApplications();
    alert('Application approved!');
}

function rejectApplication(appId) {
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    for (let v of ventures) {
        const app = v.applications?.find(a => a.id === appId);
        if (app) {
            app.status = 'rejected';
            break;
        }
    }
    localStorage.setItem('ventures', JSON.stringify(ventures));
    loadApplications();
    alert('Application rejected!');
}

// =============== LOAD USER DATA ===============
function loadUserData() {
    if (currentUserRole === 'talent') {
        // Load user applications count
        const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
        let appCount = 0;
        ventures.forEach(v => {
            (v.applications || []).forEach(app => {
                if (app.talentId === currentUser.id) appCount++;
            });
        });
        currentUser.applications = currentUser.applications || [];
        currentUser.connections = currentUser.connections || [];
    }
    
    // Generate fake data if needed
    generateFakeData();
}

// =============== FAKE DATA GENERATOR ===============
function generateFakeData() {
    const existingVentures = JSON.parse(localStorage.getItem('ventures')) || [];
    const existingApplications = JSON.parse(localStorage.getItem('applications') || '[]');
    const existingMomentum = JSON.parse(localStorage.getItem('momentum') || '[]');
    
    // Generate 60 ventures each if not enough data
    if (existingVentures.length < 60) {
        const fakeVentures = generateFakeVentures(60 - existingVentures.length);
        const allVentures = [...existingVentures, ...fakeVentures];
        localStorage.setItem('ventures', JSON.stringify(allVentures));
    }
    
    if (existingApplications.length < 60) {
        const fakeApplications = generateFakeApplications(60 - existingApplications.length);
        const allApplications = [...existingApplications, ...fakeApplications];
        localStorage.setItem('applications', JSON.stringify(allApplications));
    }
    
    if (existingMomentum.length < 60) {
        const fakeMomentum = generateFakeMomentum(60 - existingMomentum.length);
        const allMomentum = [...existingMomentum, ...fakeMomentum];
        localStorage.setItem('momentum', JSON.stringify(allMomentum));
    }
}

function generateFakeVentures(count) {
    const ventureData = [
        { name: 'CloudSync AI', area: 'AI/ML', vision: 'Enterprise AI platform for real-time data synchronization and intelligent automation across cloud systems.' },
        { name: 'MediConnect', area: 'HealthTech', vision: 'Telemedicine platform connecting patients with specialist doctors globally for affordable healthcare.' },
        { name: 'FinFlow Pro', area: 'FinTech', vision: 'Automated financial management tool for small businesses with AI-powered insights.' },
        { name: 'EduScale', area: 'EdTech', vision: 'Personalized learning platform using AI to adapt education content for individual students.' },
        { name: 'GreenEnergy+', area: 'Green Tech', vision: 'IoT-based renewable energy monitoring and optimization platform for homes and businesses.' },
        { name: 'SecureVault', area: 'Security', vision: 'Zero-knowledge cloud storage with military-grade encryption for enterprise data protection.' },
        { name: 'DataDive Analytics', area: 'Analytics', vision: 'Real-time business intelligence platform with predictive analytics for decision making.' },
        { name: 'SwiftPay', area: 'FinTech', vision: 'Cross-border payment platform enabling instant transfers at competitive rates.' },
        { name: 'HealthTrack Pro', area: 'HealthTech', vision: 'Wearable integrated health monitoring app with AI-powered wellness recommendations.' },
        { name: 'CodeFlow IDE', area: 'DevTools', vision: 'Next-generation collaborative coding environment with AI code completion.' },
        { name: 'LogiChain', area: 'Web3', vision: 'Blockchain-based supply chain transparency solution for e-commerce and manufacturing.' },
        { name: 'CloudNine Infra', area: 'Cloud', vision: 'Serverless infrastructure platform simplifying deployment and scaling for developers.' },
        { name: 'ShopMax', area: 'E-commerce', vision: 'AI-powered e-commerce platform optimizing inventory, pricing, and customer experience.' },
        { name: 'TravelAI', area: 'Travel', vision: 'Personalized travel planning with AI recommendations for unforgettable experiences.' },
        { name: 'FoodFlow', area: 'Food-Tech', vision: 'Restaurant management software with demand forecasting and supply chain optimization.' },
        { name: 'GameStudio XR', area: 'Entertainment', vision: 'AR/VR gaming platform with immersive multiplayer experiences.' },
        { name: 'SmartHome Hub', area: 'IoT', vision: 'Universal smart home control system compatible with all major brands.' },
        { name: 'CargoTrack', area: 'Logistics', vision: 'Real-time shipment tracking and logistics optimization platform.' },
        { name: 'BuildFlow', area: 'MarketPlace', vision: 'Platform connecting construction projects with pre-vetted contractors and suppliers.' },
        { name: 'VoiceAI', area: 'AI/ML', vision: 'Advanced speech recognition and processing for enterprise automation.' },
        { name: 'HealthNet', area: 'HealthTech', vision: 'Hospital management system integrating patient care and operational efficiency.' },
        { name: 'PaymentHub', area: 'FinTech', vision: 'Unified payment processing platform for both online and offline merchants.' },
        { name: 'LearnHub', area: 'EdTech', vision: 'Live interactive learning platform connecting students with expert tutors worldwide.' },
        { name: 'SolarTrack', area: 'Green Tech', vision: 'Solar panel performance monitoring and maintenance optimization platform.' },
        { name: 'CyberShield', area: 'Security', vision: 'AI-powered cybersecurity platform detecting and preventing threats in real-time.' },
        { name: 'InsightBI', area: 'Analytics', vision: 'Business intelligence tool turning raw data into actionable business insights.' },
        { name: 'TransferNow', area: 'FinTech', vision: 'Instant money transfer service for gig workers and freelancers.' },
        { name: 'CliniQ', area: 'HealthTech', vision: 'Diagnostic AI tool assisting doctors with accurate patient diagnosis.' },
        { name: 'DevTools Suite', area: 'DevTools', vision: 'Complete development toolkit reducing code development time by 40%.' },
        { name: 'MetaChain', area: 'Web3', vision: 'Decentralized marketplace for digital assets and NFTs.' },
        { name: 'DataBank', area: 'Cloud', vision: 'Secure cloud backup solution with instant recovery capabilities.' },
        { name: 'StoreNow', area: 'E-commerce', vision: 'No-code e-commerce platform for entrepreneurs and small businesses.' },
        { name: 'FlightOptimize', area: 'Travel', vision: 'Airline pricing algorithm helping travelers find best flight deals.' },
        { name: 'RestaurantOS', area: 'Food-Tech', vision: 'Complete restaurant operating system from orders to delivery.' },
        { name: 'MetaVerse Games', area: 'Entertainment', vision: 'Social gaming platform built on virtual world economy.' },
        { name: 'ConnectIoT', area: 'IoT', vision: 'IoT connectivity platform for industrial IoT and smart cities.' },
        { name: 'ShipFlow', area: 'Logistics', vision: 'Last-mile delivery optimization for e-commerce platforms.' },
        { name: 'ContraHub', area: 'MarketPlace', vision: 'Crowdsourcing platform for specialized contract work projects.' },
        { name: 'SpeechLab', area: 'AI/ML', vision: 'Speech-to-text conversion with 99.9% accuracy across languages.' },
        { name: 'WellnessPro', area: 'HealthTech', vision: 'Corporate wellness program platform with fitness and mental health integration.' },
        { name: 'BlockchainPay', area: 'FinTech', vision: 'Cryptocurrency payment gateway for online merchants.' },
        { name: 'SkillShare', area: 'EdTech', vision: 'Peer-to-peer learning platform for skill development and knowledge sharing.' },
        { name: 'WindEnergy', area: 'Green Tech', vision: 'Smart wind farm optimization using AI and IoT sensors.' },
        { name: 'ThreatIntel', area: 'Security', vision: 'Threat intelligence platform providing real-time security alerts.' },
        { name: 'MetricsAI', area: 'Analytics', vision: 'Marketing analytics platform with attribution modeling.' },
        { name: 'RemitHub', area: 'FinTech', vision: 'Remittance platform for migrant workers sending money home.' },
        { name: 'PathCare', area: 'HealthTech', vision: 'AI-powered pathology diagnosis and reporting system.' },
        { name: 'ApiStack', area: 'DevTools', vision: 'API management and monetization platform for developers.' },
        { name: 'TokenSwap', area: 'Web3', vision: 'DEX aggregator providing best swap rates across chains.' },
        { name: 'CloudEdge', area: 'Cloud', vision: 'Edge computing platform bringing cloud computing to IoT devices.' },
        { name: 'MultiShop', area: 'E-commerce', vision: 'Multi-vendor marketplace with built-in logistics integration.' },
        { name: 'GlobeTrip', area: 'Travel', vision: 'AI travel concierge service planning complete trips.' },
        { name: 'KitchenOS', area: 'Food-Tech', vision: 'Cloud kitchen management software optimizing production.' },
        { name: 'VirtualStudio', area: 'Entertainment', vision: 'Virtual production platform for film and game development.' },
        { name: 'GridControl', area: 'IoT', vision: 'Smart grid management for utilities and power distribution.' },
        { name: 'RouteMaster', area: 'Logistics', vision: 'Route optimization engine reducing delivery costs by 30%.' },
        { name: 'TalentHub', area: 'MarketPlace', vision: 'Freelance marketplace connecting skills with project opportunities.' },
        { name: 'NeuralNet', area: 'AI/ML', vision: 'Machine learning as a service platform for enterprises.' },
        { name: 'VitalsApp', area: 'HealthTech', vision: 'Patient vital signs monitoring and alert system for hospitals.' }
    ];

    const statuses = ['active', 'scaling', 'launching', 'ideation', 'growth', 'funded', 'series-a', 'profitable'];
    const skills = ['JavaScript', 'Python', 'React', 'Node.js', 'UI/UX Design', 'Product Management', 'Marketing', 'Data Science', 'DevOps', 'Blockchain', 'Mobile Dev', 'Cloud Architecture', 'Leadership', 'Sales', 'Backend Development', 'Frontend Development', 'Full-Stack', 'Data Engineering'];

    const existingVentures = JSON.parse(localStorage.getItem('ventures')) || [];
    const ventures = [];
    
    for (let i = 0; i < count; i++) {
        const ventureIndex = (existingVentures.length + i) % ventureData.length;
        const data = ventureData[ventureIndex];
        
        ventures.push({
            id: 'venture-' + Date.now() + '-' + i,
            name: data.name + ' ' + (existingVentures.length + i + 1),
            vision: data.vision,
            area: data.area,
            founderId: 'founder-' + (existingVentures.length + i),
            founderName: `Founder ${existingVentures.length + i + 1}`,
            logo: '🚀',
            requirements: Array.from({ length: 3 }, (_, j) => skills[(existingVentures.length + i + j) % skills.length]),
            positions: Math.floor(Math.random() * 8) + 2,
            createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
            status: statuses[Math.floor(Math.random() * statuses.length)],
            rating: (Math.random() * 2 + 3.5).toFixed(1),
            description: `${data.name} is seeking talented professionals to join our mission in ${data.area}. Be part of an innovative team solving real problems.`,
            reviews: Math.floor(Math.random() * 100),
            budget: '$' + (Math.floor(Math.random() * 500) + 50) + 'k',
            timeline: Math.floor(Math.random() * 12) + 3 + ' months',
            applications: [],
            // Momentum Score Fields
            momentumScore: Math.floor(Math.random() * 60) + 40,
            momentumStatus: 'Active',
            closedProblems: Math.floor(Math.random() * 5),
            verifiedContributors: [],
            engagementCount: Math.floor(Math.random() * 10),
            activityWeeks: [true, true, Math.random() > 0.5, Math.random() > 0.5],
            lastUpdatedAt: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString()
        });
    }
    return ventures;
}

function generateFakeApplications(count) {
    const talentProfiles = [
        { name: 'Alex Chen', skills: ['React', 'Node.js', 'UI/UX Design'], exp: 5 },
        { name: 'Sarah Johnson', skills: ['Python', 'Data Science', 'ML'], exp: 7 },
        { name: 'Mike Davis', skills: ['JavaScript', 'Product', 'Leadership'], exp: 8 },
        { name: 'Emma Wilson', skills: ['Mobile Dev', 'Swift', 'iOS'], exp: 6 },
        { name: 'James Brown', skills: ['DevOps', 'Cloud Architecture', 'Kubernetes'], exp: 9 },
        { name: 'Lisa Anderson', skills: ['UI/UX Design', 'Figma', 'User Research'], exp: 5 },
        { name: 'Tom Martinez', skills: ['Backend', 'Java', 'Microservices'], exp: 10 },
        { name: 'Jessica Lee', skills: ['Marketing', 'Growth', 'Analytics'], exp: 6 },
        { name: 'David Kumar', skills: ['Data Engineering', 'SQL', 'BigData'], exp: 7 },
        { name: 'Rachel White', skills: ['Security', 'Blockchain', 'Cryptography'], exp: 8 },
        { name: 'Chris Taylor', skills: ['Full-Stack', 'Node.js', 'React'], exp: 6 },
        { name: 'Anna Garcia', skills: ['Product Management', 'Strategy', 'Analytics'], exp: 9 },
        { name: 'Robert Martinez', skills: ['AI/ML', 'TensorFlow', 'Python'], exp: 8 },
        { name: 'Sophia Rodriguez', skills: ['Frontend', 'Vue.js', 'CSS'], exp: 5 },
        { name: 'Daniel Lopez', skills: ['Leadership', 'Sales', 'Business Dev'], exp: 11 },
        { name: 'Jennifer White', skills: ['DevOps', 'Docker', 'AWS'], exp: 7 },
        { name: 'Kevin Park', skills: ['Backend', 'Go', 'APIs'], exp: 6 },
        { name: 'Maria Santos', skills: ['Data Science', 'Python', 'Statistics'], exp: 8 },
        { name: 'Brandon Lee', skills: ['Mobile Dev', 'React Native', 'Flutter'], exp: 5 },
        { name: 'Nicole Johnson', skills: ['UI/UX', 'Prototyping', 'Accessibility'], exp: 6 }
    ];

    const statuses = ['pending', 'accepted', 'rejected', 'reviewing', 'shortlisted', 'interview-scheduled', 'offer-extended'];
    const messages = [
        'I am very interested in joining your venture and contributing my expertise to drive innovation.',
        'My background and skills align perfectly with your requirements. Excited to discuss collaboration opportunities.',
        'I have successfully delivered similar projects. Ready to bring proven results to your team.',
        'Your mission resonates with me. I would love to be part of this transformative journey.',
        'With my experience and passion for this field, I am confident I can make meaningful contributions.',
        'I am impressed by your vision and would be thrilled to join your growing team.',
        'Let us connect and explore how my skills can accelerate your venture forward.',
        'I bring strong technical expertise and leadership experience to your project.',
        'Your problem resonates with my career interests. Keen to contribute and grow together.',
        'I have relevant industry experience and am ready to add immediate value.'
    ];

    const existingApplications = JSON.parse(localStorage.getItem('applications') || '[]');
    const existingVentures = JSON.parse(localStorage.getItem('ventures')) || [];
    const applications = [];
    
    for (let i = 0; i < count; i++) {
        const talentIndex = i % talentProfiles.length;
        const talent = talentProfiles[talentIndex];
        const ventureIdx = (i % Math.max(1, existingVentures.length)) || 0;
        const ventureId = existingVentures[ventureIdx]?.id || ('venture-' + i);
        
        applications.push({
            id: 'app-' + Date.now() + '-' + i,
            ventureId: ventureId,
            talentId: 'talent-' + (existingApplications.length + i),
            talentName: talent.name + ' ' + (Math.floor(i / talentProfiles.length) + 1),
            message: messages[i % messages.length],
            status: statuses[Math.floor(Math.random() * statuses.length)],
            appliedAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
            rating: (Math.random() * 2 + 3.5).toFixed(1),
            skills: talent.skills,
            experience: talent.exp + ' years',
            matchScore: Math.floor(Math.random() * 30) + 70,
            salary: '$' + (Math.floor(Math.random() * 80) + 60) + 'k-$' + (Math.floor(Math.random() * 100) + 120) + 'k',
            availability: Math.floor(Math.random() * 8) + 1 + ' weeks'
        });
    }
    return applications;
}

function generateFakeMomentum(count) {
    const momentumActions = [
        { action: 'joined the team at', icon: '🚀' },
        { action: 'successfully applied to', icon: '📝' },
        { action: 'completed major project in', icon: '✅' },
        { action: 'launched innovative venture', icon: '🎯' },
        { action: 'reached significant milestone at', icon: '🏆' },
        { action: 'secured Series A funding for', icon: '💰' },
        { action: 'led hiring initiative at', icon: '👥' },
        { action: 'collaborated on breakthrough with', icon: '🤝' },
        { action: 'mentored upcoming talent at', icon: '📚' },
        { action: 'invested strategically in', icon: '💎' },
        { action: 'expanded operations in', icon: '🌍' },
        { action: 'achieved 1M users milestone at', icon: '📊' },
        { action: 'won innovation award at', icon: '🥇' },
        { action: 'secured partnership with major player', icon: '🤖' }
    ];

    const ventureMomentum = [
        'CloudSync AI launches enterprise version',
        'MediConnect expands to 5 new countries',
        'FinFlow Pro achieves 100k users',
        'EduScale partners with top universities',
        'GreenEnergy+ secures Series A',
        'SecureVault achieves ISO 27001 certification',
        'DataDive Analytics wins AI Innovation Award',
        'SwiftPay goes live in 50 countries',
        'HealthTrack Pro hits 500k downloads',
        'CodeFlow IDE launches beta program',
        'LogiChain partners with Fortune 500 company',
        'CloudNine Infra reaches unicorn status',
        'ShopMax achieves profitability milestone',
        'TravelAI reaches 2M active users',
        'FoodFlow expands to enterprise tier'
    ];

    const userNames = ['Alex Chen', 'Sarah Johnson', 'Mike Davis', 'Emma Wilson', 'James Brown', 'Lisa Anderson', 'Tom Martinez', 'Jessica Lee', 'David Kumar', 'Rachel White', 'Chris Taylor', 'Anna Garcia', 'Robert Martinez', 'Sophia Rodriguez', 'Daniel Lopez'];
    const icons = ['🚀', '💡', '🎯', '⚡', '🔥', '💰', '🌟', '📱', '🤖', '🔐', '🏆', '👑', '⭐', '💎', '🎖️'];

    const existingMomentum = JSON.parse(localStorage.getItem('momentum') || '[]');
    const momentum = [];
    
    for (let i = 0; i < count; i++) {
        const actionIndex = i % momentumActions.length;
        const action = momentumActions[actionIndex];
        const isVentureMomentum = i % 3 === 0;
        
        momentum.push({
            id: 'momentum-' + Date.now() + '-' + i,
            userType: isVentureMomentum ? 'venture' : (i % 2 === 0 ? 'talent' : 'founder'),
            userName: isVentureMomentum ? ventureMomentum[i % ventureMomentum.length] : userNames[i % userNames.length],
            action: action.action,
            target: isVentureMomentum ? '' : `Project ${existingMomentum.length + i + 1}`,
            timestamp: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString(),
            avatar: action.icon,
            likes: Math.floor(Math.random() * 400) + 20,
            comments: Math.floor(Math.random() * 40),
            shares: Math.floor(Math.random() * 25),
            description: `${isVentureMomentum ? ventureMomentum[i % ventureMomentum.length] : userNames[i % userNames.length]} ${action.action} ${!isVentureMomentum ? 'exciting opportunity' : 'new milestone'}`
        });
    }
    return momentum;
}

// =============== SUCCESS STORIES ===============
function loadSuccessStories() {
    // Load ventures and generate success stories from real venture data
    const ventures = StorageUtils.get('ventures', []) || generateFakeVentures(20);
    const emojis = ['⚡', '🌱', '🏥', '💰', '📚', '☁️', '🔒', '📊', '📱', '🌐', '🤖', '⛓️', '🔌', '🚀', '💡', '🎯', '🔥', '🌟', '✨', '💻'];
    const statuses = ['Funded', 'Growing', 'Launched', 'Series A', 'Scaling', 'Profitable', 'Beta', 'Launching', 'MVP', 'Raising'];
    
    const areaEmojis = {
        'AI/ML': '🤖',
        'Healthcare': '🏥',
        'Finance': '💰',
        'Education': '📚',
        'Green Tech': '🌱',
        'Cloud': '☁️',
        'Security': '🔒',
        'Analytics': '📊',
        'Mobile': '📱',
        'Web3': '⛓️',
        'IoT': '🔌',
        'Energy': '⚡',
        'E-commerce': '🛍️',
        'SaaS': '☁️'
    };
    
    // 20 Curated Success Stories with 20-word narratives each
    const narratives = [
        "CloudSync AI revolutionizes data management through cutting-edge artificial intelligence technology. Started as MVP, now serves hundreds of enterprise clients globally. Secured Series B funding recently with impressive quarterly growth metrics and expansion.",
        "MediConnect bridges healthcare provider and patient communication gap seamlessly today. Developed innovative platform solving critical communication bottleneck in hospitals worldwide. Revenue doubled quarterly with expanding hospital network partnerships across five continents.",
        "FinFlow Pro transforms personal finance management for millennial users worldwide successfully. Achieved profitability in first two years of operation with organic growth. Built strong community with active user engagement and referral-driven customer acquisition.",
        "EduLearn builds adaptive learning platform powered by advanced machine learning algorithms. Reached one million students across Asia-Pacific region in just eighteen months. Partnered with major education institutions for strategic market expansion internationally.",
        "GreenGrow focuses sustainable agriculture technology helping farmers increase crop yields significantly. Pilot program expanded to twenty countries with overwhelmingly positive farmer feedback received. Series A funding enables rapid scaling and technology advancement next quarter.",
        "SecureVault provides military-grade encryption solutions for enterprise security needs worldwide. Trusted by Fortune 500 companies for sensitive data protection requirements today. Revenue streams diversifying across multiple vertical market segments and international territories.",
        "DataAnalytics Hub delivers real-time insights for strategic business decision making. Customers report thirty percent operational efficiency improvements measured monthly consistently. Strategic partnerships with tech giants accelerate platform adoption rates across industries.",
        "MobileFirst develops cross-platform applications for emerging market penetration strategy globally. User base grew five hundred percent year-over-year through organic growth only. Expanding developer ecosystem through open-source community building and API partnerships.",
        "WebDesign Studio creates conversion-optimized websites for e-commerce businesses globally successfully. Portfolio includes hundreds of successful client projects and inspiring case studies documented. Team expanded to fifty designers serving international market with distributed workforce.",
        "APIConnect simplifies backend infrastructure for developer productivity improvements dramatically today. Integration ecosystem now includes five hundred compatible third-party services for users. Developer community growing exponentially with active forums and documentation resources.",
        "SmartHome Hub controls IoT devices through unified intelligent platform interface seamlessly. Partnerships with major appliance manufacturers driving market adoption rates significantly upward. Residential market segment shows strongest growth trajectory with promising future potential.",
        "PaymentGate processes international transactions with minimal fees and processing delays. Supported payment methods expanded to cover ninety percent of global markets. Enterprise customers include major retailers, startups, and subscription service companies.",
        "ContentAI generates high-quality marketing copy automatically using advanced machine learning models. Saves marketing teams countless hours on tedious copywriting and editing tasks daily. Subscription revenue model demonstrates strong recurring customer retention rates quarterly.",
        "RealEstateAI predicts property values using advanced data analysis techniques accurately. Accuracy rate exceeds ninety-five percent across diverse geographic markets worldwide tested. Real estate agents rely on platform for transaction pricing decisions confidently.",
        "TravelNow offers personalized travel itineraries through intelligent recommendation engine effectively. Booking volume increased three hundred percent following comprehensive product refinement phase. Strategic airline partnerships enhance customer value proposition and travel experience significantly.",
        "FitnessTrack monitors personal health metrics through wearable device integration seamlessly today. Active user base reached two million with strong engagement metrics reported. Corporate wellness programs becoming largest revenue growth segment for business expansion.",
        "LegalBot automates legal document creation for small business efficiency and savings. Eliminated traditional bottlenecks in contract generation and document review processes efficiently. Legal professionals increasingly recommending platform to small firm clients regularly.",
        "SustainableShop connects eco-conscious consumers with sustainable product marketplace successfully today. Environmental impact measured in tons of plastic waste prevented annually reported. Brand awareness growing through influencer partnerships and strategic social media campaigns.",
        "VoiceCommand platform enables voice control for smart home and business applications. Voice recognition accuracy reached ninety-eight percent across multiple languages and accents. Integration with major operating systems expanding user accessibility options significantly worldwide.",
        "BlockchainTrack provides transparent supply chain tracking for manufacturing and logistics industries. Enterprise customers report significant fraud reduction and operational efficiency improvements measured. Expansion into pharmaceutical and automotive sectors beginning soon with partnerships."
    ];
    
    successStories = [];
    
    // Create 20 success stories from venture data
    for (let i = 0; i < 20; i++) {
        const venture = ventures[i % ventures.length] || generateFakeVentures(1)[0];
        const area = venture.area || 'Tech';
        const emoji = areaEmojis[area] || emojis[i % emojis.length];
        
        successStories.push({
            id: venture.id || `story-${i}`,
            name: venture.name || `Startup ${i + 1}`,
            emoji: emoji,
            status: statuses[i % statuses.length],
            narrative: narratives[i],
            area: venture.area || 'Tech',
            rating: venture.rating || (Math.random() * 2 + 3).toFixed(1),
            index: i + 1
        });
    }

    // Display success stories in carousel
    const storiesContainer = document.getElementById('stories-track-1');
    if (storiesContainer) {
        storiesContainer.innerHTML = successStories.map((story, idx) => `
            <div class="success-story-card" data-index="${idx}" style="animation: slideIn 0.6s ease-out ${idx * 0.05}s both;">
                <div class="story-card-header">
                    <span class="story-emoji">${story.emoji}</span>
                    <span class="story-number">${story.index}/20</span>
                </div>
                <div class="story-card-content">
                    <h4 class="story-title">${story.name}</h4>
                    <small class="story-area">${story.area}</small>
                    <p class="story-narrative">${story.narrative}</p>
                </div>
                <div class="story-card-footer">
                    <span class="story-status">${story.status}</span>
                    <span class="story-rating">⭐ ${story.rating}</span>
                </div>
            </div>
        `).join('');
        
        // Initialize carousel animation
        initializeSuccessStoriesCarousel();
    }
}

// Initialize carousel auto-scroll animation
function initializeSuccessStoriesCarousel() {
    const container = document.getElementById('stories-carousel-container');
    const track = document.getElementById('stories-track-1');
    
    if (!container || !track) return;
    
    let scrollPosition = 0;
    let scrollSpeed = 1;
    let isAutoScrolling = true;
    
    // Pause on hover
    container.addEventListener('mouseenter', () => {
        isAutoScrolling = false;
    });
    
    // Resume on leave
    container.addEventListener('mouseleave', () => {
        isAutoScrolling = true;
    });
    
    // Auto-scroll animation
    setInterval(() => {
        if (isAutoScrolling) {
            scrollPosition += scrollSpeed;
            const maxScroll = track.scrollWidth - container.clientWidth;
            
            if (scrollPosition >= maxScroll) {
                scrollPosition = 0;
            }
            
            track.style.transform = `translateX(-${scrollPosition}px)`;
        }
    }, 30);
}

// =============== CHATBOT FUNCTIONS ===============
function initializeChatbot() {
    if (currentUser && !chatbot) {
        chatbot = new VentureChatbot();
        const ventures = StorageUtils.get('ventures', []);
        chatbot.init(currentUser, ventures);
    }
}

// =============== CURSOR EFFECT FUNCTIONS ===============
function initializeCursorEffect() {
    const savedCursorMode = localStorage.getItem('cursorMode') || 'none';
    if (savedCursorMode !== 'none' && !fluidCursor) {
        fluidCursor = new FluidCursor('fluid', savedCursorMode);
    }
}

function changeCursorEffect(mode) {
    localStorage.setItem('cursorMode', mode);
    cursorMode = mode;
    applyCursor(mode);
    Utils.Toast.success(`Cursor effect changed to ${mode}`);
}

// =============== THEME FUNCTIONS ===============
function changeTheme(theme) {
    localStorage.setItem('userTheme', theme);
    applyTheme(theme);
    Utils.Toast.success(`Theme changed to ${theme}`);
}

function applyTheme(theme) {
    const html = document.documentElement;
    currentTheme = theme;
    localStorage.setItem('userTheme', theme);
    
    const themes = {
        light: {
            primary: '#6366f1',
            secondary: '#8b5cf6',
            darkBg: '#f5f5f5',
            darkerBg: '#ffffff',
            textPrimary: '#1f2937',
            textSecondary: '#374151',
            glassBg: 'rgba(0, 0, 0, 0.05)',
            glassBorder: 'rgba(0, 0, 0, 0.1)',
            bodyBg: 'linear-gradient(135deg, #ffffff 0%, #f5f5f5 50%, #ffffff 100%)'
        },
        dark: {
            primary: '#6366f1',
            secondary: '#8b5cf6',
            darkBg: '#0f172a',
            darkerBg: '#0a0e27',
            textPrimary: '#ffffff',
            textSecondary: '#e5e7eb',
            glassBg: 'rgba(255, 255, 255, 0.1)',
            glassBorder: 'rgba(255, 255, 255, 0.2)',
            bodyBg: 'linear-gradient(135deg, #0a0e27 0%, #1a1f3a 50%, #0f172a 100%)'
        },
        purple: {
            primary: '#a855f7',
            secondary: '#ec4899',
            darkBg: '#1e0b3a',
            darkerBg: '#16051f',
            textPrimary: '#f0e1ff',
            textSecondary: '#d4b5f8',
            glassBg: 'rgba(168, 85, 247, 0.15)',
            glassBorder: 'rgba(168, 85, 247, 0.3)',
            bodyBg: 'linear-gradient(135deg, #16051f 0%, #2d0747 50%, #1e0b3a 100%)'
        },
        ocean: {
            primary: '#06b6d4',
            secondary: '#0ea5e9',
            darkBg: '#082f49',
            darkerBg: '#051e2d',
            textPrimary: '#cffafe',
            textSecondary: '#a5f3fc',
            glassBg: 'rgba(6, 182, 212, 0.15)',
            glassBorder: 'rgba(6, 182, 212, 0.3)',
            bodyBg: 'linear-gradient(135deg, #051e2d 0%, #164e63 50%, #082f49 100%)'
        },
        sunset: {
            primary: '#f97316',
            secondary: '#f43f5e',
            darkBg: '#3a1a0a',
            darkerBg: '#1f0d04',
            textPrimary: '#fff7ed',
            textSecondary: '#fed7aa',
            glassBg: 'rgba(249, 115, 22, 0.15)',
            glassBorder: 'rgba(249, 115, 22, 0.3)',
            bodyBg: 'linear-gradient(135deg, #1f0d04 0%, #6b2a1a 50%, #3a1a0a 100%)'
        }
    };
    
    const selectedTheme = themes[theme] || themes.dark;
    
    html.style.setProperty('--primary-color', selectedTheme.primary);
    html.style.setProperty('--secondary-color', selectedTheme.secondary);
    html.style.setProperty('--dark-bg', selectedTheme.darkBg);
    html.style.setProperty('--darker-bg', selectedTheme.darkerBg);
    html.style.setProperty('--text-primary', selectedTheme.textPrimary);
    html.style.setProperty('--text-secondary', selectedTheme.textSecondary);
    html.style.setProperty('--glass-bg', selectedTheme.glassBg);
    html.style.setProperty('--glass-border', selectedTheme.glassBorder);
    document.body.style.background = selectedTheme.bodyBg;
    
    // Update select element
    const themeSelect = document.getElementById('theme-select-new');
    if (themeSelect) themeSelect.value = theme;
}

function changeFontSize(size) {
    const sizes = {
        small: '14px',
        medium: '16px',
        large: '18px'
    };
    localStorage.setItem('fontSize', size);
    document.documentElement.style.fontSize = sizes[size];
    Utils.Toast.success(`Font size changed to ${size}`);
}

function toggleAnimations(reduce) {
    localStorage.setItem('reduceAnimations', reduce);
    if (reduce) {
        document.documentElement.style.setProperty('--animation-duration', '0s');
        document.body.style.setProperty('prefers-reduced-motion', 'reduce');
    } else {
        document.documentElement.style.setProperty('--animation-duration', '0.3s');
    }
    Utils.Toast.success(reduce ? 'Animations reduced' : 'Animations enabled');
}

// =============== SETTINGS FUNCTIONS ===============
function showSettingsTab(tab) {
    // Hide all tabs
    document.querySelectorAll('.settings-content').forEach(el => {
        el.classList.remove('active');
    });
    
    // Remove active from all buttons
    document.querySelectorAll('.settings-tab').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    const tabEl = document.getElementById(`${tab}-settings`);
    if (tabEl) {
        tabEl.classList.add('active');
    }
    
    // Set button active
    event.target.classList.add('active');
    
    // Populate email if account tab
    if (tab === 'account' && currentUser) {
        document.getElementById('settings-email').textContent = currentUser.email;
    }
}

function changePassword() {
    const currentPass = document.getElementById('current-password').value;
    const newPass = document.getElementById('new-password').value;
    const confirmPass = document.getElementById('confirm-password').value;
    
    if (!currentPass || !newPass || !confirmPass) {
        Utils.Toast.error('All password fields are required');
        return;
    }
    
    if (currentPass !== currentUser.password) {
        Utils.Toast.error('Current password is incorrect');
        return;
    }
    
    if (newPass !== confirmPass) {
        Utils.Toast.error('New passwords do not match');
        return;
    }
    
    if (newPass.length < 8) {
        Utils.Toast.error('Password must be at least 8 characters');
        return;
    }
    
    currentUser.password = newPass;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Update user in users array
    const users = StorageUtils.get('users', []);
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex].password = newPass;
        StorageUtils.set('users', users);
    }
    
    document.getElementById('current-password').value = '';
    document.getElementById('new-password').value = '';
    document.getElementById('confirm-password').value = '';
    
    Utils.Toast.success('Password updated successfully');
}

function deleteAccount() {
    if (!confirm('Are you sure? This action cannot be undone.')) {
        return;
    }
    
    if (!confirm('This will permanently delete your account, profile, and all data. Are you absolutely sure?')) {
        return;
    }
    
    // Remove user from database
    const users = StorageUtils.get('users', []);
    const filteredUsers = users.filter(u => u.id !== currentUser.id);
    StorageUtils.set('users', filteredUsers);
    
    Utils.Toast.success('Account deleted. You will be logged out.');
    setTimeout(() => logout(), 2000);
}

function saveNotificationSettings() {
    const settings = {
        applications: document.getElementById('notif-applications').checked,
        messages: document.getElementById('notif-messages').checked,
        recommendations: document.getElementById('notif-recommendations').checked,
        updates: document.getElementById('notif-updates').checked
    };
    localStorage.setItem('notificationSettings', JSON.stringify(settings));
    Utils.Toast.success('Notification settings saved');
}

function exportUserData() {
    const userData = {
        user: currentUser,
        ventures: StorageUtils.get('ventures', []),
        applications: StorageUtils.get('applications', []),
        profile: StorageUtils.get('userProfile_' + currentUser.id, {}),
        skills: StorageUtils.get('userSkills_' + currentUser.id, []),
        endorsements: StorageUtils.get('endorsements_' + currentUser.id, []),
        connections: StorageUtils.get('connections_' + currentUser.id, []),
        exportedAt: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(userData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cobuild-data-${currentUser.id}-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    Utils.Toast.success('Data exported successfully');
}

function exportChatHistory() {
    const conversations = StorageUtils.get('chatConversations', []);
    const dataStr = JSON.stringify(conversations, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `chat-history-${currentUser.id}-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    Utils.Toast.success('Chat history exported successfully');
}

// =============== CUSTOM DROPDOWN FUNCTIONS ===============

/**
 * Toggle custom dropdown menu
 */
function toggleDropdown(headerEl) {
    const dropdown = headerEl.nextElementSibling;
    headerEl.classList.toggle('active');
    dropdown.classList.toggle('open');
    
    // Close other dropdowns
    document.querySelectorAll('.select-dropdown').forEach(dd => {
        if (dd !== dropdown && dd.classList.contains('open')) {
            dd.classList.remove('open');
            dd.previousElementSibling.classList.remove('active');
        }
    });
}

/**
 * Close all dropdowns when clicking outside
 */
document.addEventListener('click', function(event) {
    if (!event.target.closest('.custom-select')) {
        document.querySelectorAll('.select-dropdown').forEach(dd => {
            dd.classList.remove('open');
        });
        document.querySelectorAll('.select-header').forEach(header => {
            header.classList.remove('active');
        });
    }
});

// Select option handlers
function selectTheme(value, optionEl) {
    const header = optionEl.closest('.custom-select').querySelector('.select-header');
    header.querySelector('.select-value').textContent = optionEl.textContent;
    changeTheme(value);
    
    // Update selected state
    optionEl.parentElement.querySelectorAll('.select-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    optionEl.classList.add('selected');
}

function selectCursorEffect(value, optionEl) {
    const header = optionEl.closest('.custom-select').querySelector('.select-header');
    header.querySelector('.select-value').textContent = optionEl.textContent;
    changeCursorEffect(value);
    
    // Update selected state
    optionEl.parentElement.querySelectorAll('.select-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    optionEl.classList.add('selected');
}

function selectColorTheme(value, optionEl) {
    const header = optionEl.closest('.custom-select').querySelector('.select-header');
    header.querySelector('.select-value').textContent = optionEl.textContent;
    applyTheme(value);
    
    // Update selected state
    optionEl.parentElement.querySelectorAll('.select-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    optionEl.classList.add('selected');
}

function selectFontSize(value, optionEl) {
    const header = optionEl.closest('.custom-select').querySelector('.select-header');
    header.querySelector('.select-value').textContent = optionEl.textContent;
    changeFontSize(value);
    
    // Update selected state
    optionEl.parentElement.querySelectorAll('.select-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    optionEl.classList.add('selected');
}

function selectExperience(value, optionEl) {
    const header = optionEl.closest('.custom-select').querySelector('.select-header');
    header.querySelector('.select-value').textContent = optionEl.textContent;
    
    // Update selected state
    optionEl.parentElement.querySelectorAll('.select-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    optionEl.classList.add('selected');
}

/**
 * Save profile settings
 */
function saveProfileSettings() {
    const name = document.getElementById('profile-name-input').value.trim();
    const bio = document.getElementById('profile-bio-input').value.trim();
    const skills = document.getElementById('profile-skills-input').value.trim();
    
    if (!name) {
        Utils.Toast.error('Please enter your name');
        return;
    }
    
    // Update current user
    currentUser.name = name;
    currentUser.bio = bio;
    currentUser.skills = skills.split(',').map(s => s.trim()).filter(s => s);
    
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Update in users array
    const users = StorageUtils.get('users', []);
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = { ...users[userIndex], ...currentUser };
        StorageUtils.set('users', users);
    }
    
    Utils.Toast.success('Profile updated successfully!');
}
