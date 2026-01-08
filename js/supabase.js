// Supabase Configuration
// Project: cocblfqquvrmcipdzvyi
const SUPABASE_URL = 'https://cocblfqquvrmcipdzvyi.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_KEY || 'sb_publishable_bBXbSklh9L02RKDB4BDD9w_73QOi8fi';

// Initialize Supabase (for future implementation)
class SupabaseClient {
    constructor(url, key) {
        this.url = url;
        this.key = key;
        this.isConfigured = url !== 'https://your-project.supabase.co';
    }

    // Auth methods
    async signUp(email, password, userData) {
        if (!this.isConfigured) {
            console.log('Using localStorage instead of Supabase');
            return this._localSignUp(email, password, userData);
        }
        
        try {
            const response = await fetch(`${this.url}/auth/v1/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': this.key,
                },
                body: JSON.stringify({ email, password, data: userData })
            });
            return await response.json();
        } catch (error) {
            console.error('Signup error:', error);
            return null;
        }
    }

    async signIn(email, password) {
        if (!this.isConfigured) {
            console.log('Using localStorage instead of Supabase');
            return this._localSignIn(email, password);
        }

        try {
            const response = await fetch(`${this.url}/auth/v1/token?grant_type=password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': this.key,
                },
                body: JSON.stringify({ email, password })
            });
            return await response.json();
        } catch (error) {
            console.error('Signin error:', error);
            return null;
        }
    }

    // Database methods
    async insert(table, data) {
        if (!this.isConfigured) {
            return this._localInsert(table, data);
        }

        try {
            const response = await fetch(`${this.url}/rest/v1/${table}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': this.key,
                    'Authorization': `Bearer ${this.token}`,
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify(data)
            });
            return await response.json();
        } catch (error) {
            console.error('Insert error:', error);
            return null;
        }
    }

    async select(table, filter = null) {
        if (!this.isConfigured) {
            return this._localSelect(table, filter);
        }

        try {
            let url = `${this.url}/rest/v1/${table}?select=*`;
            if (filter) {
                url += `&${Object.entries(filter).map(([k, v]) => `${k}=eq.${v}`).join('&')}`;
            }
            
            const response = await fetch(url, {
                headers: {
                    'apikey': this.key,
                    'Authorization': `Bearer ${this.token}`
                }
            });
            return await response.json();
        } catch (error) {
            console.error('Select error:', error);
            return [];
        }
    }

    async update(table, data, filter) {
        if (!this.isConfigured) {
            return this._localUpdate(table, data, filter);
        }

        try {
            let url = `${this.url}/rest/v1/${table}`;
            if (filter) {
                url += `?${Object.entries(filter).map(([k, v]) => `${k}=eq.${v}`).join('&')}`;
            }

            const response = await fetch(url, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': this.key,
                    'Authorization': `Bearer ${this.token}`,
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify(data)
            });
            return await response.json();
        } catch (error) {
            console.error('Update error:', error);
            return null;
        }
    }

    async delete(table, filter) {
        if (!this.isConfigured) {
            return this._localDelete(table, filter);
        }

        try {
            let url = `${this.url}/rest/v1/${table}`;
            if (filter) {
                url += `?${Object.entries(filter).map(([k, v]) => `${k}=eq.${v}`).join('&')}`;
            }

            const response = await fetch(url, {
                method: 'DELETE',
                headers: {
                    'apikey': this.key,
                    'Authorization': `Bearer ${this.token}`
                }
            });
            return response.ok;
        } catch (error) {
            console.error('Delete error:', error);
            return false;
        }
    }

    // Real-time subscriptions (placeholder for future use)
    subscribe(table, callback) {
        console.log(`Subscribed to ${table} changes`);
        // This would connect to Supabase realtime
        return () => console.log(`Unsubscribed from ${table}`);
    }

    // Local storage fallbacks
    _localSignUp(email, password, userData) {
        let users = JSON.parse(localStorage.getItem('users')) || [];
        if (users.find(u => u.email === email)) {
            return { error: 'Email already exists' };
        }

        const user = {
            id: 'user-' + Date.now(),
            email,
            password,
            ...userData
        };
        users.push(user);
        localStorage.setItem('users', JSON.stringify(users));
        return { user };
    }

    _localSignIn(email, password) {
        let users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.email === email && u.password === password);
        return user ? { user } : { error: 'Invalid credentials' };
    }

    _localInsert(table, data) {
        let tableData = JSON.parse(localStorage.getItem(table)) || [];
        const newItem = { ...data, id: 'id-' + Date.now() };
        tableData.push(newItem);
        localStorage.setItem(table, JSON.stringify(tableData));
        return [newItem];
    }

    _localSelect(table, filter) {
        let tableData = JSON.parse(localStorage.getItem(table)) || [];
        if (filter) {
            return tableData.filter(item => {
                return Object.entries(filter).every(([k, v]) => item[k] === v);
            });
        }
        return tableData;
    }

    _localUpdate(table, data, filter) {
        let tableData = JSON.parse(localStorage.getItem(table)) || [];
        tableData = tableData.map(item => {
            if (Object.entries(filter).every(([k, v]) => item[k] === v)) {
                return { ...item, ...data };
            }
            return item;
        });
        localStorage.setItem(table, JSON.stringify(tableData));
        return tableData.filter(item => Object.entries(filter).every(([k, v]) => item[k] === v));
    }

    _localDelete(table, filter) {
        let tableData = JSON.parse(localStorage.getItem(table)) || [];
        const initialLength = tableData.length;
        tableData = tableData.filter(item => {
            return !Object.entries(filter).every(([k, v]) => item[k] === v);
        });
        localStorage.setItem(table, JSON.stringify(tableData));
        return tableData.length < initialLength;
    }
}

// Initialize Supabase client
const supabase = new SupabaseClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Real-time notifications system
class NotificationManager {
    constructor() {
        this.subscriptions = [];
        this.notifications = [];
    }

    // Subscribe to skill match notifications
    subscribeToSkillMatches(talentId, callback) {
        // This would use Supabase realtime in production
        const subscription = setInterval(() => {
            const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
            const talent = JSON.parse(localStorage.getItem('currentUser')) || {};

            ventures.forEach(venture => {
                const matches = venture.requirements.filter(req => 
                    talent.tags?.includes(req)
                );
                
                if (matches.length > 0) {
                    callback({
                        type: 'skill-match',
                        venture: venture.name,
                        matchedSkills: matches
                    });
                }
            });
        }, 5000); // Check every 5 seconds

        this.subscriptions.push(subscription);
        return subscription;
    }

    // Subscribe to application updates
    subscribeToApplications(founderId, callback) {
        const subscription = setInterval(() => {
            const ventures = JSON.parse(localStorage.getItem('ventures')) || [];
            
            ventures.filter(v => v.founderId === founderId).forEach(venture => {
                (venture.applications || []).forEach(app => {
                    if (!this.notifications.find(n => n.id === app.id)) {
                        this.notifications.push(app);
                        callback({
                            type: 'new-application',
                            venture: venture.name,
                            applicant: app.talentName
                        });
                    }
                });
            });
        }, 5000);

        this.subscriptions.push(subscription);
        return subscription;
    }

    // Unsubscribe from all
    unsubscribeAll() {
        this.subscriptions.forEach(sub => clearInterval(sub));
        this.subscriptions = [];
    }
}

const notificationManager = new NotificationManager();

// Database schema (for reference)
const DATABASE_SCHEMA = {
    users: {
        id: 'uuid',
        email: 'text',
        password: 'text',
        name: 'text',
        role: 'text',
        profile_image: 'text',
        bio: 'text',
        skill_badge: 'text',
        skill_score: 'integer',
        test_completed: 'boolean',
        next_test_date: 'timestamp',
        created_at: 'timestamp'
    },
    ventures: {
        id: 'uuid',
        name: 'text',
        vision: 'text',
        area: 'text',
        founder_id: 'uuid',
        logo: 'text',
        requirements: 'json',
        positions: 'text',
        status: 'text',
        created_at: 'timestamp'
    },
    applications: {
        id: 'uuid',
        venture_id: 'uuid',
        talent_id: 'uuid',
        status: 'text',
        applied_at: 'timestamp'
    },
    feed: {
        id: 'uuid',
        author_id: 'uuid',
        venture_id: 'uuid',
        content: 'text',
        badge: 'text',
        created_at: 'timestamp'
    },
    reviews: {
        id: 'uuid',
        venture_id: 'uuid',
        reviewer_id: 'uuid',
        rating: 'integer',
        comment: 'text',
        created_at: 'timestamp'
    }
};
