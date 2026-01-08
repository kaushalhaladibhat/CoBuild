# Feature Integration Guide: Startup Momentum Score

## Overview
Added **Startup Momentum Score** feature to measure platform activity for startups. This is a rule-based scoring system (0-100) that shows how active and serious a startup is on the platform.

---

## Files Added

### 1. `js/momentumScore.js` (230 lines)
Core calculation engine with functions:
- `calculateMomentumScore(startup)` - Main scoring function
- `updateMomentumScore(startupId)` - Updates and saves score
- `getMomentumStatus(score)` - Returns status label
- `getMomentumColor(score)` - Returns status color
- Helper functions for each scoring category

### 2. `js/momentumAPI.js` (90 lines)
API endpoint handlers:
- `getMomentumData(startupId)` - Get score for single startup
- `getBatchMomentumData(startupIds)` - Get scores for multiple
- `getStartupsByMomentum()` - Get all sorted by score
- `getStartupsByStatus(statusFilter)` - Filter by Active/Moderate/Inactive

---

## Files Modified

### 1. `index.html`
Added script references:
```html
<script src="js/momentumScore.js"></script>
<script src="js/momentumAPI.js"></script>
```

### 2. `js/app.js`
Extended venture model in `generateFakeVentures()`:
```javascript
// Added fields to each venture:
momentumScore: number (0-100),
momentumStatus: string ("Active" | "Moderate" | "Inactive"),
closedProblems: number,
verifiedContributors: array,
engagementCount: number,
activityWeeks: array,
lastUpdatedAt: ISO timestamp
```

Updated `loadVentures()`:
- Now displays momentum score on venture cards
- Shows color-coded status (🟢 Active, 🟡 Moderate, 🔴 Inactive)
- Displays "🔥 75/100 Active" format with tooltip

Updated `showVentureDetails()`:
- Added full momentum score breakdown section
- Shows closed problems, contributors, engagement, last update
- Grid layout with color-coded metrics

---

## Scoring System

### Calculation Rules (Total: 100 points)

| Category | Max Points | Scoring Logic |
|----------|-----------|---------------|
| Recent Updates | 25 | Last 7 days: 25, 8-14 days: 15, >14: 5, None: 0 |
| Closed Problems | 25 | Each problem × 5, capped at 25 |
| Active Contributors | 20 | Each verified × 5, capped at 20 |
| Founder Engagement | 15 | Each action × 3, capped at 15 |
| Weekly Consistency | 15 | 4+ weeks: 15, 2-3: 10, 1: 5, None: 0 |

### Status Mapping
- **70-100**: Active 🟢 (Green - #22c55e)
- **40-69**: Moderate 🟡 (Amber - #f59e0b)
- **<40**: Inactive 🔴 (Red - #ef4444)

---

## When to Update Score

Call `updateMomentumScore(startupId)` when:
1. Startup posts an update → `incrementEngagementCount()`
2. Problem is closed → `closeProblem()`
3. Contributor is verified → `addVerifiedContributor()`
4. Founder engages (reply/verify) → `incrementEngagementCount()`

Example:
```javascript
// When a problem is closed
closeProblem(ventureId);

// When contributor is verified
addVerifiedContributor(ventureId, contributorId);

// When founder engages
incrementEngagementCount(ventureId);
```

---

## Frontend Display

### Venture Card
Shows momentum score in metadata row:
```
📍 3 positions | ⭐ 4.2 | 🔥 75/100 Active
```

Styled with color based on score:
- Green for Active (70+)
- Amber for Moderate (40-69)
- Red for Inactive (<40)

### Venture Details
Full momentum section displays:
- Large score number with color
- Status label (Active/Moderate/Inactive)
- Explanation text
- Grid of 4 metrics:
  - Closed Problems
  - Active Contributors
  - Engagement Actions
  - Last Update

---

## API Endpoints

### GET `/api/startups/:id/momentum`
```json
{
  "momentumScore": 75,
  "status": "Active",
  "closedProblems": 5,
  "verifiedContributors": 3,
  "engagementCount": 8,
  "lastUpdatedAt": "2026-01-08T10:30:00Z"
}
```

### GET `/api/startups/momentum/all`
Returns all startups sorted by momentum score:
```json
[
  {
    "id": "venture-xxx",
    "name": "CloudSync AI 1",
    "area": "AI/ML",
    "momentumScore": 85,
    "status": "Active"
  },
  ...
]
```

### GET `/api/startups/momentum/status?filter=Active`
Filter startups by status (Active/Moderate/Inactive)

---

## Integration Checklist

- ✅ Added `js/momentumScore.js` with calculation engine
- ✅ Added `js/momentumAPI.js` with API handlers
- ✅ Extended venture model with momentum fields
- ✅ Updated `generateFakeVentures()` to include momentum data
- ✅ Modified `loadVentures()` to display scores
- ✅ Enhanced `showVentureDetails()` with momentum breakdown
- ✅ Added script references to `index.html`
- ✅ Color-coded status display
- ✅ Helper functions for tracking activity

---

## Usage Examples

### Get Momentum Score for Startup
```javascript
const data = getMomentumData('venture-xxx');
console.log(data.momentumScore); // 75
console.log(data.status); // "Active"
```

### Update Score After Action
```javascript
// After closing a problem
closeProblem(ventureId);
// Score automatically recalculated and saved

// After verifying contributor
addVerifiedContributor(ventureId, contributorId);
// Score automatically updated
```

### Filter by Status
```javascript
const activeStartups = getStartupsByStatus('Active');
const allByScore = getStartupsByMomentum(); // Sorted descending
```

---

## Notes

- **Non-financial**: This score is purely activity-based, not financial
- **Rule-based only**: No AI/ML algorithms
- **Auto-calculated**: Updates whenever action occurs
- **Persisted**: Saved to localStorage alongside venture data
- **Hackathon-friendly**: Simple, efficient calculation logic
- **Minimal changes**: Only added fields to existing venture model

---

## Future Extensions

Could expand to include:
- Response time to applications
- Quality ratings from collaborators
- Code review/merge patterns
- Discussion engagement
- Revenue/funding tier weighting

---

## Testing

1. Navigate to Ventures section
2. See momentum scores on all 60 venture cards
3. Click venture to see detailed breakdown
4. Scores update in real-time when:
   - Problems marked closed
   - Contributors verified
   - Founder engages
5. Use API functions to query scores programmatically

---

**Status**: ✅ Integrated into existing codebase  
**Last Updated**: January 8, 2026  
**Version**: 1.0
