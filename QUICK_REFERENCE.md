# Quick Reference: Feature Functions

## Startup Momentum Score

### Main Functions

```javascript
// Calculate score (automatically called internally)
calculateMomentumScore(startup) → number (0-100)

// Update and save score
updateMomentumScore(startupId) → { momentumScore, status }

// Get status label
getMomentumStatus(score) → "Active" | "Moderate" | "Inactive"

// Get status color
getMomentumColor(score) → "#22c55e" | "#f59e0b" | "#ef4444"
```

### Activity Tracking

```javascript
// Mark problem as closed (adds 5 points)
closeProblem(startupId)

// Add verified contributor (adds 5 points each)
addVerifiedContributor(startupId, contributorId)

// Increment engagement count (adds 3 points each)
incrementEngagementCount(startupId)

// Track weekly activity (for consistency scoring)
trackActivityWeek(startupId)
```

### API Queries

```javascript
// Get score for single startup
getMomentumData(startupId) → {
  momentumScore: number,
  status: string,
  closedProblems: number,
  verifiedContributors: number,
  engagementCount: number,
  lastUpdatedAt: string
}

// Get scores for multiple startups
getBatchMomentumData(startupIds) → Array

// Get all startups sorted by score
getStartupsByMomentum() → Array (descending order)

// Filter by status
getStartupsByStatus(statusFilter) → Array
  // statusFilter: "Active" | "Moderate" | "Inactive"
```

---

## Problem-to-Talent Matching

### Main Calculation

```javascript
// Calculate match score between talent and problem
calculateMatchScore(talent, problem) → number (0-100)

// Find top N matching talents for a problem
findBestMatches(talents, problem, topN = 5) → Array of {
  talent: object,
  score: number
}

// Get all problems ranked for a talent
getProblemsForTalent(talentId, allProblems) → Array (sorted)

// Get all talents ranked for a problem
getMatchesForProblem(problemId, allTalents) → Array (sorted)
```

### Scoring Breakdown

```javascript
// Get components of match score
calculateSkillMatch(talentSkills, requiredSkills) → 0-50
calculateAvailabilityScore(availability) → 0-20
calculateExperienceScore(experienceLevel, problemDifficulty) → 0-15

// Get label and color for score
getMatchLabel(score) → "Perfect Match" | "Great Match" | ...
getMatchColor(score) → CSS color code
```

### Data Models

```javascript
// Talent object
{
  id: string,
  role: string,
  skills: string[],
  availability: "Full-time" | "Part-time" | "Limited",
  experienceLevel: "Beginner" | "Intermediate" | "Advanced",
  pastContributions: number
}

// Problem object
{
  id: string,
  startupId: string,
  requiredSkills: string[],
  expectedDuration: string,
  difficulty: "Easy" | "Medium" | "Hard",
  startupStage: "Idea" | "MVP" | "Live"
}
```

---

## Venture Model Fields (Extended)

```javascript
// Original fields
{
  id, name, vision, area, founderId, founderName,
  logo, requirements, positions, createdAt, status,
  rating, description, reviews, budget, timeline,
  applications
}

// NEW MOMENTUM FIELDS
{
  momentumScore: number (0-100),           // Platform activity score
  momentumStatus: string,                  // "Active" | "Moderate" | "Inactive"
  closedProblems: number,                  // Count of closed problems
  verifiedContributors: array,             // List of verified contributor IDs
  engagementCount: number,                 // Count of engagement actions
  activityWeeks: array,                    // Last 4 weeks activity [T/F, T/F, ...]
  lastUpdatedAt: ISO string,               // Last activity timestamp
  momentumLastUpdated: ISO string          // Last score recalculation
}
```

---

## Common Usage Patterns

### Pattern 1: Display Momentum on Cards
```javascript
ventures.map(v => {
  const score = v.momentumScore || 0;
  const status = getMomentumStatus(score);
  const color = getMomentumColor(score);
  return `<span style="color: ${color}">🔥 ${score}/100 ${status}</span>`;
});
```

### Pattern 2: Update After Action
```javascript
// When founder closes a problem
function handleProblemClosed(ventureId) {
  closeProblem(ventureId);
  // Automatically recalculates and saves score
}

// When talent contribution is verified
function handleVerifyContributor(ventureId, talentId) {
  addVerifiedContributor(ventureId, talentId);
  // Automatically recalculates and saves score
}
```

### Pattern 3: Show Top Matches
```javascript
const problem = problems.find(p => p.id === problemId);
const topMatches = findBestMatches(allTalents, problem, 3);

topMatches.forEach(({ talent, score }) => {
  console.log(`${talent.name} - ${score}/100`);
});
```

### Pattern 4: Filter by Status
```javascript
const activeStartups = getStartupsByStatus('Active');
const sorted = getStartupsByMomentum(); // All, sorted desc

// Display active startups to new talent
activeStartups.forEach(startup => {
  // Show startup card
});
```

---

## Scoring Quick Reference

### Momentum Score Components
```
Recent Updates (25 max):
  ├─ Last 7 days → 25
  ├─ 8-14 days → 15
  ├─ >14 days → 5
  └─ None → 0

Closed Problems (25 max):
  └─ Each problem × 5 (capped at 25)

Contributors (20 max):
  └─ Each verified × 5 (capped at 20)

Engagement (15 max):
  └─ Each action × 3 (capped at 15)

Consistency (15 max):
  ├─ 4+ weeks active → 15
  ├─ 2-3 weeks → 10
  ├─ 1 week → 5
  └─ None → 0
```

### Match Score Components
```
Skills (50 max):
  └─ (matched / required) × 50

Availability (20 max):
  ├─ Full-time → 20
  ├─ Part-time → 15
  └─ Limited → 8

Experience (15 max):
  ├─ Advanced → 15
  ├─ Intermediate → 10
  └─ Beginner → 5
  Plus difficulty bonus/penalty

Contributions (15 max):
  └─ Each × 5 (capped at 15)
```

---

## Status Indicators

### Momentum Status
```
Active ✅ 🟢      (70-100)   - Highly active on platform
Moderate ⚠️  🟡    (40-69)    - Regular activity
Inactive ❌ 🔴      (<40)      - Low platform engagement
```

### Match Quality
```
Perfect Match 🎯  (90-100)   - Excellent fit
Great Match ⭐    (75-89)    - Strong fit
Good Match ✓     (60-74)    - Suitable
Fair Match ⚪    (45-59)    - Possible fit
Poor Match ✗     (<45)      - Not recommended
```

---

## Developer Tips

### Testing Momentum Score
```javascript
// Create test startup
const startup = {
  closedProblems: 5,
  verifiedContributors: ['user1', 'user2', 'user3'],
  engagementCount: 8,
  activityWeeks: [true, true, true, true],
  lastUpdatedAt: new Date().toISOString()
};

// Calculate
const score = calculateMomentumScore(startup);
console.log(score); // Should be high (70-100)
```

### Testing Matching
```javascript
// Simple talent and problem
const talent = {
  skills: ['React', 'Node.js'],
  availability: 'Full-time',
  experienceLevel: 'Advanced',
  pastContributions: 2
};

const problem = {
  requiredSkills: ['React', 'Node.js', 'TypeScript'],
  difficulty: 'Medium'
};

const score = calculateMatchScore(talent, problem);
console.log(score); // 40-100 depending on match
```

### Batch Operations
```javascript
// Get top 5 active startups
const active = getStartupsByMomentum()
  .filter(s => s.status === 'Active')
  .slice(0, 5);

// Get all matches for multiple problems
const allProblems = [...];
const matches = allProblems.map(p => ({
  problem: p,
  bestMatches: findBestMatches(talents, p, 3)
}));
```

---

## Files to Know

| File | Purpose | Key Functions |
|------|---------|----------------|
| `js/momentumScore.js` | Momentum calculation | calculateMomentumScore, updateMomentumScore |
| `js/momentumAPI.js` | Momentum API | getMomentumData, getBatchMomentumData, getStartupsByStatus |
| `js/matching.js` | Talent matching | calculateMatchScore, findBestMatches, getMatchesForProblem |
| `js/app.js` | UI integration | loadVentures, showVentureDetails |

---

**Last Updated**: January 8, 2026  
**Status**: ✅ Ready to Use
