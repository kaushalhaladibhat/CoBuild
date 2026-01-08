// Advanced LinkedIn-Inspired Features for CoBuild

// =============== 1. ENDORSEMENTS SYSTEM ===============
class EndorsementSystem {
    constructor() {
        this.endorsements = JSON.parse(localStorage.getItem('endorsements')) || {};
    }

    endorseSkill(userId, skill, endorserId) {
        if (!this.endorsements[userId]) {
            this.endorsements[userId] = {};
        }
        if (!this.endorsements[userId][skill]) {
            this.endorsements[userId][skill] = [];
        }
        
        // Prevent duplicate endorsements
        if (!this.endorsements[userId][skill].includes(endorserId)) {
            this.endorsements[userId][skill].push(endorserId);
            this.save();
            return true;
        }
        return false;
    }

    getEndorsementCount(userId, skill) {
        return this.endorsements[userId]?.[skill]?.length || 0;
    }

    getTopEndorsedSkills(userId, limit = 5) {
        const userEndorsements = this.endorsements[userId] || {};
        return Object.entries(userEndorsements)
            .sort((a, b) => b[1].length - a[1].length)
            .slice(0, limit)
            .map(([skill, endorsers]) => ({ skill, count: endorsers.length }));
    }

    save() {
        localStorage.setItem('endorsements', JSON.stringify(this.endorsements));
    }
}

// =============== 2. CONNECTIONS SYSTEM ===============
class ConnectionSystem {
    constructor() {
        this.connections = JSON.parse(localStorage.getItem('connections')) || {};
    }

    sendConnectionRequest(senderId, receiverId, message = '') {
        const requestId = `req-${Date.now()}`;
        const request = {
            id: requestId,
            from: senderId,
            to: receiverId,
            message: message,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        if (!this.connections[receiverId]) {
            this.connections[receiverId] = [];
        }

        this.connections[receiverId].push(request);
        this.save();
        return request;
    }

    acceptConnection(requestId, userId) {
        if (this.connections[userId]) {
            const request = this.connections[userId].find(r => r.id === requestId);
            if (request) {
                request.status = 'accepted';
                this.save();
                return true;
            }
        }
        return false;
    }

    rejectConnection(requestId, userId) {
        if (this.connections[userId]) {
            this.connections[userId] = this.connections[userId].filter(r => r.id !== requestId);
            this.save();
            return true;
        }
        return false;
    }

    getConnections(userId) {
        return (this.connections[userId] || []).filter(c => c.status === 'accepted');
    }

    getPendingRequests(userId) {
        return (this.connections[userId] || []).filter(c => c.status === 'pending');
    }

    save() {
        localStorage.setItem('connections', JSON.stringify(this.connections));
    }
}

// =============== 3. ACTIVITY & TIMELINE ===============
class ActivityTimeline {
    constructor() {
        this.activities = JSON.parse(localStorage.getItem('activities')) || [];
    }

    logActivity(userId, type, description, metadata = {}) {
        const activity = {
            id: `activity-${Date.now()}`,
            userId: userId,
            type: type, // 'application', 'venture_created', 'skill_endorsed', 'connection', etc.
            description: description,
            metadata: metadata,
            timestamp: new Date().toISOString()
        };

        this.activities.push(activity);
        this.save();
        return activity;
    }

    getUserTimeline(userId, limit = 20) {
        return this.activities
            .filter(a => a.userId === userId)
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, limit);
    }

    getAllActivities(limit = 50) {
        return this.activities
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, limit);
    }

    save() {
        localStorage.setItem('activities', JSON.stringify(this.activities));
    }
}

// =============== 4. VENTURE RATINGS & REVIEWS ===============
class RatingSystem {
    constructor() {
        this.ratings = JSON.parse(localStorage.getItem('ratings')) || {};
    }

    submitRating(ventureId, reviewerId, rating, comment = '') {
        if (!this.ratings[ventureId]) {
            this.ratings[ventureId] = [];
        }

        const review = {
            id: `review-${Date.now()}`,
            ventureId: ventureId,
            reviewerId: reviewerId,
            rating: Math.min(30, Math.max(0, rating)), // 0-30 scale
            comment: comment,
            createdAt: new Date().toISOString()
        };

        // Update or replace existing review from same person
        const existingIndex = this.ratings[ventureId].findIndex(r => r.reviewerId === reviewerId);
        if (existingIndex >= 0) {
            this.ratings[ventureId][existingIndex] = review;
        } else {
            this.ratings[ventureId].push(review);
        }

        this.save();
        return review;
    }

    getAverageRating(ventureId) {
        const reviews = this.ratings[ventureId] || [];
        if (reviews.length === 0) return 0;
        const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
        return (sum / reviews.length).toFixed(1);
    }

    getReviews(ventureId) {
        return (this.ratings[ventureId] || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    save() {
        localStorage.setItem('ratings', JSON.stringify(this.ratings));
    }
}

// =============== 5. SEARCH & RECOMMENDATIONS ===============
class RecommendationEngine {
    constructor() {
        this.viewHistory = JSON.parse(localStorage.getItem('viewHistory')) || {};
    }

    recordView(userId, ventureId) {
        if (!this.viewHistory[userId]) {
            this.viewHistory[userId] = [];
        }

        if (!this.viewHistory[userId].includes(ventureId)) {
            this.viewHistory[userId].push(ventureId);
            localStorage.setItem('viewHistory', JSON.stringify(this.viewHistory));
        }
    }

    getRecommendations(userId, ventures, userProfile) {
        // Score based on matching skills and interests
        const scores = ventures.map(venture => {
            let score = 0;

            // Skill match (40%)
            const matchedSkills = (userProfile.tags || []).filter(tag => 
                venture.requirements.includes(tag)
            ).length;
            score += (matchedSkills / Math.max(venture.requirements.length, 1)) * 40;

            // Activity (30%)
            if (this.viewHistory[userId]?.includes(venture.id)) {
                score += 30; // Already viewed
            } else {
                score += (Math.random() * 15); // Random boost for diversity
            }

            // Recency (20%)
            const daysSinceCreation = (Date.now() - new Date(venture.createdAt)) / (1000 * 60 * 60 * 24);
            score += Math.max(0, 20 - (daysSinceCreation / 7));

            // Popularity (10%)
            const rating = (venture.reviews || []).reduce((a, r) => a + r.rating, 0) / Math.max(venture.reviews?.length, 1);
            score += (rating / 30) * 10;

            return { venture, score };
        });

        return scores
            .sort((a, b) => b.score - a.score)
            .slice(0, 10)
            .map(item => item.venture);
    }
}

// =============== 6. MESSAGE NOTIFICATIONS ===============
class NotificationCenter {
    constructor() {
        this.notifications = JSON.parse(localStorage.getItem('notifications')) || [];
        this.unreadCount = 0;
    }

    createNotification(userId, type, title, message, link = null) {
        const notification = {
            id: `notif-${Date.now()}`,
            userId: userId,
            type: type, // 'application', 'message', 'endorsement', 'connection', etc.
            title: title,
            message: message,
            link: link,
            read: false,
            createdAt: new Date().toISOString()
        };

        this.notifications.push(notification);
        this.save();
        return notification;
    }

    getUnreadNotifications(userId) {
        return this.notifications.filter(n => n.userId === userId && !n.read);
    }

    markAsRead(notificationId) {
        const notif = this.notifications.find(n => n.id === notificationId);
        if (notif) {
            notif.read = true;
            this.save();
        }
    }

    markAllAsRead(userId) {
        this.notifications.forEach(n => {
            if (n.userId === userId && !n.read) {
                n.read = true;
            }
        });
        this.save();
    }

    save() {
        localStorage.setItem('notifications', JSON.stringify(this.notifications));
    }
}

// =============== 7. ADVANCED SEARCH ===============
class AdvancedSearch {
    searchVentures(ventures, query, filters = {}) {
        let results = [...ventures];

        // Text search
        if (query) {
            const q = query.toLowerCase();
            results = results.filter(v =>
                v.name.toLowerCase().includes(q) ||
                v.vision.toLowerCase().includes(q) ||
                v.area.toLowerCase().includes(q) ||
                (v.requirements || []).some(r => r.toLowerCase().includes(q))
            );
        }

        // Apply filters
        if (filters.area) {
            results = results.filter(v => v.area === filters.area);
        }

        if (filters.founderId) {
            results = results.filter(v => v.founderId === filters.founderId);
        }

        if (filters.minRating !== undefined) {
            results = results.filter(v => {
                const rating = (v.reviews || []).reduce((a, r) => a + r.rating, 0) / Math.max(v.reviews?.length, 1);
                return rating >= filters.minRating;
            });
        }

        if (filters.sortBy) {
            switch (filters.sortBy) {
                case 'newest':
                    results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                    break;
                case 'oldest':
                    results.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                    break;
                case 'topRated':
                    results.sort((a, b) => {
                        const ratingA = (a.reviews || []).reduce((s, r) => s + r.rating, 0) / Math.max(a.reviews?.length, 1);
                        const ratingB = (b.reviews || []).reduce((s, r) => s + r.rating, 0) / Math.max(b.reviews?.length, 1);
                        return ratingB - ratingA;
                    });
                    break;
            }
        }

        return results;
    }

    searchTalents(users, query, filters = {}) {
        let results = [...users].filter(u => u.role === 'talent');

        // Text search
        if (query) {
            const q = query.toLowerCase();
            results = results.filter(u =>
                u.name.toLowerCase().includes(q) ||
                u.bio.toLowerCase().includes(q) ||
                (u.tags || []).some(t => t.toLowerCase().includes(q))
            );
        }

        // Skill filters
        if (filters.skills && filters.skills.length > 0) {
            results = results.filter(u =>
                filters.skills.some(skill => (u.tags || []).includes(skill))
            );
        }

        // Badge filter
        if (filters.minBadge) {
            const badgeRank = { bronze: 1, silver: 2, gold: 3, platinum: 4, diamond: 5 };
            results = results.filter(u => 
                (badgeRank[u.skillBadge] || 0) >= badgeRank[filters.minBadge]
            );
        }

        return results;
    }
}

// =============== 8. ANALYTICS ===============
class Analytics {
    constructor() {
        this.events = JSON.parse(localStorage.getItem('analytics')) || [];
    }

    trackEvent(userId, eventType, metadata = {}) {
        const event = {
            id: `event-${Date.now()}`,
            userId: userId,
            type: eventType,
            metadata: metadata,
            timestamp: new Date().toISOString()
        };

        this.events.push(event);
        this.save();
        return event;
    }

    getStats(userId) {
        const userEvents = this.events.filter(e => e.userId === userId);
        
        return {
            totalEvents: userEvents.length,
            ventureViews: userEvents.filter(e => e.type === 'venture_view').length,
            applications: userEvents.filter(e => e.type === 'application').length,
            profileViews: userEvents.filter(e => e.type === 'profile_view').length,
            endorsements: userEvents.filter(e => e.type === 'endorsement').length
        };
    }

    save() {
        localStorage.setItem('analytics', JSON.stringify(this.events));
    }
}

// =============== INITIALIZE ALL SYSTEMS ===============
const endorsementSystem = new EndorsementSystem();
const connectionSystem = new ConnectionSystem();
const activityTimeline = new ActivityTimeline();
const ratingSystem = new RatingSystem();
const recommendationEngine = new RecommendationEngine();
const notificationCenter = new NotificationCenter();
const advancedSearch = new AdvancedSearch();
const analytics = new Analytics();
