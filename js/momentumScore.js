// =============== STARTUP MOMENTUM SCORE CALCULATOR ===============
/**
 * Calculates a startup's momentum score (0-100) based on platform activity
 * Shows how active and serious a startup is on the platform
 * NOT a credit score, purely activity-based
 * 
 * Scoring Breakdown (Max 100):
 * - Recent Updates: 25 points
 * - Closed Problems: 25 points
 * - Active Contributors: 20 points
 * - Founder Engagement: 15 points
 * - Weekly Consistency: 15 points
 */

function calculateMomentumScore(startup) {
    if (!startup) return 0;

    let score = 0;

    // 1. RECENT UPDATES (25 points max)
    const updateScore = calculateRecentUpdatesScore(startup.createdAt, startup.lastUpdatedAt);
    score += updateScore;

    // 2. CLOSED PROBLEMS (25 points max)
    const closedProblems = (startup.closedProblems || 0);
    const problemScore = Math.min(closedProblems * 5, 25);
    score += problemScore;

    // 3. ACTIVE CONTRIBUTORS (20 points max)
    const activeContributors = (startup.verifiedContributors || []).length;
    const contributorScore = Math.min(activeContributors * 5, 20);
    score += contributorScore;

    // 4. FOUNDER ENGAGEMENT (15 points max)
    const engagementActions = (startup.engagementCount || 0);
    const engagementScore = Math.min(engagementActions * 3, 15);
    score += engagementScore;

    // 5. WEEKLY CONSISTENCY (15 points max)
    const consistencyScore = calculateWeeklyConsistencyScore(startup.activityWeeks);
    score += consistencyScore;

    // Clamp between 0-100
    return Math.max(0, Math.min(100, Math.round(score)));
}

/**
 * Calculate score based on recent update activity
 */
function calculateRecentUpdatesScore(createdAt, lastUpdatedAt) {
    if (!lastUpdatedAt) {
        return 0; // No updates yet
    }

    const now = new Date();
    const lastUpdate = new Date(lastUpdatedAt);
    const daysSinceUpdate = Math.floor((now - lastUpdate) / (1000 * 60 * 60 * 24));

    if (daysSinceUpdate <= 7) {
        return 25; // Update in last 7 days
    } else if (daysSinceUpdate <= 14) {
        return 15; // 8-14 days
    } else if (daysSinceUpdate <= 30) {
        return 5; // >14 days but recent
    }
    return 0; // No recent activity
}

/**
 * Calculate score based on weekly activity consistency
 */
function calculateWeeklyConsistencyScore(activityWeeks) {
    if (!activityWeeks || activityWeeks.length === 0) {
        return 0;
    }

    const activeWeeksCount = activityWeeks.filter(week => week === true).length;

    if (activeWeeksCount >= 4) {
        return 15; // Active 4+ weeks
    } else if (activeWeeksCount >= 2) {
        return 10; // Active 2-3 weeks
    } else if (activeWeeksCount >= 1) {
        return 5; // Active 1 week
    }
    return 0;
}

/**
 * Get momentum status label
 */
function getMomentumStatus(score) {
    if (score >= 70) return "Active";
    if (score >= 40) return "Moderate";
    return "Inactive";
}

/**
 * Get momentum status color
 */
function getMomentumColor(score) {
    if (score >= 70) return "#22c55e"; // Green - Active
    if (score >= 40) return "#f59e0b"; // Amber - Moderate
    return "#ef4444"; // Red - Inactive
}

/**
 * Update startup momentum score
 * Call this when:
 * - Startup posts an update
 * - Problem is closed
 * - Contributor is verified
 * - Founder engages (reply, verify)
 */
function updateMomentumScore(startupId) {
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    const venture = ventures.find(v => v.id === startupId);

    if (!venture) return null;

    // Calculate new score
    const newScore = calculateMomentumScore(venture);
    
    // Update venture with new momentum score
    venture.momentumScore = newScore;
    venture.momentumStatus = getMomentumStatus(newScore);
    venture.momentumLastUpdated = new Date().toISOString();

    // Save back to localStorage
    const index = ventures.findIndex(v => v.id === startupId);
    ventures[index] = venture;
    localStorage.setItem('ventures', JSON.stringify(ventures));

    return {
        momentumScore: newScore,
        status: venture.momentumStatus
    };
}

/**
 * Track activity for consistency scoring
 */
function trackActivityWeek(startupId) {
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    const venture = ventures.find(v => v.id === startupId);

    if (!venture) return;

    // Initialize activityWeeks if not exists
    if (!venture.activityWeeks) {
        venture.activityWeeks = [];
    }

    const currentWeek = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
    
    // Keep last 4 weeks of activity
    if (venture.activityWeeks.length > 4) {
        venture.activityWeeks = venture.activityWeeks.slice(-4);
    }

    // Mark current week as active if not already
    if (!venture.activityWeeks.includes(true)) {
        venture.activityWeeks.push(true);
    }

    // Save changes
    const index = ventures.findIndex(v => v.id === startupId);
    ventures[index] = venture;
    localStorage.setItem('ventures', JSON.stringify(ventures));
}

/**
 * Increment engagement count
 */
function incrementEngagementCount(startupId) {
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    const venture = ventures.find(v => v.id === startupId);

    if (!venture) return;

    venture.engagementCount = (venture.engagementCount || 0) + 1;
    venture.lastUpdatedAt = new Date().toISOString();

    const index = ventures.findIndex(v => v.id === startupId);
    ventures[index] = venture;
    localStorage.setItem('ventures', JSON.stringify(ventures));

    // Update momentum score
    updateMomentumScore(startupId);
}

/**
 * Add verified contributor
 */
function addVerifiedContributor(startupId, contributorId) {
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    const venture = ventures.find(v => v.id === startupId);

    if (!venture) return;

    if (!venture.verifiedContributors) {
        venture.verifiedContributors = [];
    }

    // Add if not already exists
    if (!venture.verifiedContributors.includes(contributorId)) {
        venture.verifiedContributors.push(contributorId);
    }

    const index = ventures.findIndex(v => v.id === startupId);
    ventures[index] = venture;
    localStorage.setItem('ventures', JSON.stringify(ventures));

    // Update momentum score
    updateMomentumScore(startupId);
}

/**
 * Mark problem as closed
 */
function closeProblem(startupId) {
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    const venture = ventures.find(v => v.id === startupId);

    if (!venture) return;

    venture.closedProblems = (venture.closedProblems || 0) + 1;
    venture.lastUpdatedAt = new Date().toISOString();

    const index = ventures.findIndex(v => v.id === startupId);
    ventures[index] = venture;
    localStorage.setItem('ventures', JSON.stringify(ventures));

    // Update momentum score
    updateMomentumScore(startupId);
}
