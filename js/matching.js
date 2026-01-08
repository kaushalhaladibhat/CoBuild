// =============== PROBLEM-TO-TALENT SMART MATCHING SYSTEM ===============

/**
 * Calculates match score between a talent user and a startup problem
 * Uses rule-based algorithm with 100-point scale
 * 
 * Scoring Breakdown:
 * - Skill Match: 50 points
 * - Availability: 20 points  
 * - Experience Level: 15 points
 * - Past Contributions: 15 points
 */
function calculateMatchScore(talent, problem) {
    let score = 0;

    // 1. SKILL MATCH (50 points)
    const skillScore = calculateSkillMatch(talent.skills, problem.requiredSkills);
    score += skillScore;

    // 2. AVAILABILITY (20 points)
    const availabilityScore = calculateAvailabilityScore(talent.availability);
    score += availabilityScore;

    // 3. EXPERIENCE LEVEL (15 points)
    const experienceScore = calculateExperienceScore(talent.experienceLevel, problem.difficulty);
    score += experienceScore;

    // 4. PAST CONTRIBUTIONS (15 points)
    const contributionScore = Math.min(talent.pastContributions * 5, 15);
    score += contributionScore;

    // Bonus: Role relevance (optional, doesn't exceed 100)
    const roleBonus = calculateRoleBonus(talent.role, problem.requiredSkills);
    score = Math.min(score + roleBonus, 100);

    return Math.round(score);
}

/**
 * Calculate skill match score (50 points max)
 */
function calculateSkillMatch(talentSkills, requiredSkills) {
    if (requiredSkills.length === 0) return 50;

    const matchedSkills = talentSkills.filter(skill =>
        requiredSkills.some(req =>
            req.toLowerCase().includes(skill.toLowerCase()) ||
            skill.toLowerCase().includes(req.toLowerCase())
        )
    );

    return (matchedSkills.length / requiredSkills.length) * 50;
}

/**
 * Calculate availability score (20 points max)
 */
function calculateAvailabilityScore(availability) {
    const availabilityScores = {
        'Full-time': 20,
        'Part-time': 15,
        'Limited': 8,
        'full-time': 20,
        'part-time': 15,
        'limited': 8
    };

    return availabilityScores[availability] || 0;
}

/**
 * Calculate experience score based on problem difficulty (15 points max)
 */
function calculateExperienceScore(experienceLevel, problemDifficulty) {
    const experienceScores = {
        'Advanced': 15,
        'Intermediate': 10,
        'Beginner': 5,
        'advanced': 15,
        'intermediate': 10,
        'beginner': 5
    };

    const baseScore = experienceScores[experienceLevel] || 5;

    // Bonus if experience matches problem difficulty
    const difficultyMatch = {
        'Hard': { 'Advanced': 5, 'Intermediate': 0, 'Beginner': -5 },
        'Medium': { 'Advanced': 2, 'Intermediate': 5, 'Beginner': 0 },
        'Easy': { 'Advanced': 0, 'Intermediate': 2, 'Beginner': 5 },
        'hard': { 'Advanced': 5, 'Intermediate': 0, 'Beginner': -5 },
        'medium': { 'Advanced': 2, 'Intermediate': 5, 'Beginner': 0 },
        'easy': { 'Advanced': 0, 'Intermediate': 2, 'Beginner': 5 }
    };

    const bonus = difficultyMatch[problemDifficulty]?.[experienceLevel] || 0;
    return Math.max(0, Math.min(baseScore + bonus, 15));
}

/**
 * Calculate role bonus for specialized skills
 */
function calculateRoleBonus(role, requiredSkills) {
    const roleSkillMap = {
        'developer': ['javascript', 'python', 'react', 'node', 'database', 'backend', 'frontend', 'api', 'code'],
        'designer': ['ui', 'ux', 'figma', 'design', 'css', 'animation', 'branding', 'visual'],
        'marketer': ['marketing', 'growth', 'seo', 'analytics', 'content', 'social', 'brand', 'campaign'],
        'product': ['product', 'management', 'strategy', 'roadmap', 'user', 'research', 'analytics'],
        'founder': ['strategy', 'leadership', 'business', 'management', 'vision', 'fundraising']
    };

    const roleMatches = roleSkillMap[role?.toLowerCase()] || [];
    const matchCount = requiredSkills.filter(req =>
        roleMatches.some(skill => req.toLowerCase().includes(skill) || skill.includes(req.toLowerCase()))
    ).length;

    return Math.min(matchCount * 2, 5); // Max 5 point bonus
}

/**
 * Find best matching talents for a problem
 * Returns top 3-5 talents sorted by match score
 */
function findBestMatches(talents, problem, topN = 5) {
    const matches = talents.map(talent => ({
        talent: talent,
        score: calculateMatchScore(talent, problem),
        matchPercentage: Math.round(calculateMatchScore(talent, problem))
    }));

    // Sort by score descending
    matches.sort((a, b) => b.score - a.score);

    // Return top N results (ensure at least 3, max 5)
    const resultCount = Math.min(Math.max(3, topN), 5);
    return matches.slice(0, resultCount);
}

/**
 * Get match status label
 */
function getMatchLabel(score) {
    if (score >= 90) return 'Perfect Match';
    if (score >= 80) return 'Excellent Match';
    if (score >= 70) return 'Great Match';
    if (score >= 60) return 'Good Match';
    if (score >= 50) return 'Decent Match';
    if (score >= 30) return 'Potential Match';
    return 'Not Recommended';
}

/**
 * Get match color based on score
 */
function getMatchColor(score) {
    if (score >= 90) return '#10b981'; // Emerald
    if (score >= 80) return '#06b6d4'; // Cyan
    if (score >= 70) return '#8b5cf6'; // Purple
    if (score >= 60) return '#f59e0b'; // Amber
    if (score >= 50) return '#3b82f6'; // Blue
    if (score >= 30) return '#ef4444'; // Red
    return '#6b7280'; // Gray
}

/**
 * Format talent profile with match score for display
 */
function formatTalentMatch(talent, score) {
    return {
        id: talent.id,
        name: talent.name,
        role: talent.role,
        skills: talent.skills,
        availability: talent.availability,
        experienceLevel: talent.experienceLevel,
        pastContributions: talent.pastContributions,
        matchScore: score,
        matchPercentage: score,
        matchLabel: getMatchLabel(score),
        matchColor: getMatchColor(score)
    };
}

/**
 * Example usage function
 */
function demonstrateMatching() {
    // Sample talents
    const sampleTalents = [
        {
            id: 't1',
            name: 'Alice Chen',
            role: 'developer',
            skills: ['javascript', 'react', 'node.js', 'mongodb'],
            availability: 'Full-time',
            experienceLevel: 'Advanced',
            pastContributions: 5
        },
        {
            id: 't2',
            name: 'Bob Smith',
            role: 'designer',
            skills: ['ui/ux', 'figma', 'css'],
            availability: 'Part-time',
            experienceLevel: 'Intermediate',
            pastContributions: 2
        },
        {
            id: 't3',
            name: 'Carol Johnson',
            role: 'developer',
            skills: ['python', 'django', 'postgresql'],
            availability: 'Full-time',
            experienceLevel: 'Advanced',
            pastContributions: 8
        }
    ];

    // Sample problem
    const sampleProblem = {
        id: 'p1',
        startupId: 's1',
        requiredSkills: ['javascript', 'react', 'node.js'],
        expectedDuration: '2 weeks',
        difficulty: 'Hard',
        startupStage: 'MVP'
    };

    // Find matches
    const matches = findBestMatches(sampleTalents, sampleProblem, 3);
    
    return matches.map(m => formatTalentMatch(m.talent, m.score));
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        calculateMatchScore,
        findBestMatches,
        getMatchLabel,
        getMatchColor,
        formatTalentMatch,
        calculateSkillMatch,
        calculateAvailabilityScore,
        calculateExperienceScore
    };
}
