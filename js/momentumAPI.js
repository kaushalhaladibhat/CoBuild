// =============== MOMENTUM SCORE API ENDPOINT ===============
/**
 * GET /api/startups/:id/momentum
 * 
 * Returns momentum score data for a specific startup
 * 
 * Response:
 * {
 *   momentumScore: number (0-100),
 *   status: "Active" | "Moderate" | "Inactive",
 *   closedProblems: number,
 *   verifiedContributors: number,
 *   engagementCount: number,
 *   lastUpdatedAt: ISO string
 * }
 * 
 * Status Mapping:
 * - 70-100: Active (🟢 Green)
 * - 40-69: Moderate (🟡 Amber)
 * - <40: Inactive (🔴 Red)
 */

// Simulated API endpoint handler (for client-side)
function getMomentumData(startupId) {
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    const startup = ventures.find(v => v.id === startupId);

    if (!startup) {
        return {
            error: 'Startup not found',
            status: 404
        };
    }

    return {
        momentumScore: startup.momentumScore || 0,
        status: getMomentumStatus(startup.momentumScore || 0),
        closedProblems: startup.closedProblems || 0,
        verifiedContributors: (startup.verifiedContributors || []).length,
        engagementCount: startup.engagementCount || 0,
        lastUpdatedAt: startup.lastUpdatedAt || null,
        description: "Calculated from updates, engagement, and consistency"
    };
}

// Helper function to batch get momentum scores for multiple startups
function getBatchMomentumData(startupIds) {
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    
    return startupIds.map(id => {
        const startup = ventures.find(v => v.id === id);
        if (!startup) return null;
        
        return {
            id: startup.id,
            name: startup.name,
            momentumScore: startup.momentumScore || 0,
            status: getMomentumStatus(startup.momentumScore || 0)
        };
    }).filter(Boolean);
}

// Get all startups sorted by momentum score
function getStartupsByMomentum() {
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    
    return ventures
        .map(v => ({
            id: v.id,
            name: v.name,
            area: v.area,
            momentumScore: v.momentumScore || 0,
            status: getMomentumStatus(v.momentumScore || 0),
            founderName: v.founderName
        }))
        .sort((a, b) => b.momentumScore - a.momentumScore);
}

// Get startups filtered by momentum status
function getStartupsByStatus(statusFilter) {
    const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
    
    return ventures.filter(v => {
        const status = getMomentumStatus(v.momentumScore || 0);
        return status === statusFilter;
    }).map(v => ({
        id: v.id,
        name: v.name,
        area: v.area,
        momentumScore: v.momentumScore || 0,
        status: status
    }));
}
