// CoBuild Configuration File
// Update this file with your own API keys and settings

const CONFIG = {
    // Application Settings
    APP_NAME: 'CoBuild',
    APP_VERSION: '1.0.0',
    
    // API Keys
    GROQ_API_KEY: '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',
    
    // Supabase Configuration
    SUPABASE: {
        URL: 'https://your-project.supabase.co',
        ANON_KEY: 'your-anon-key',
        ENABLED: false // Set to true when Supabase is configured
    },
    
    // Skill Test Settings
    SKILL_TEST: {
        MIN_QUESTIONS: 10,
        MAX_QUESTIONS: 30,
        TIME_PER_QUESTION: 60, // seconds
        PASSING_SCORE: 6,
        LOCKOUT_HOURS: 48
    },
    
    // Skill Badge Thresholds
    BADGES: {
        BRONZE: 7,
        SILVER: 10,
        GOLD: 15,
        PLATINUM: 20,
        DIAMOND: 26
    },
    
    // Pagination
    PAGINATION: {
        VENTURES_PER_PAGE: 12,
        FEED_ITEMS_PER_PAGE: 10,
        APPLICATIONS_PER_PAGE: 5
    },
    
    // Features
    FEATURES: {
        SKILL_TEST_ENABLED: true,
        REAL_TIME_NOTIFICATIONS: true,
        FEED_ENABLED: true,
        APPLICATIONS_ENABLED: true,
        RATINGS_ENABLED: true
    },
    
    // Launcher Account (Do not modify)
    LAUNCHER_ACCOUNT: {
        USERNAME: 'Kaushalll',
        EMAIL: 'kaushallhaladi24@gmail.com',
        PASSWORD: 'Kaushalll@241211'
    },
    
    // Default Values
    DEFAULT_AVATAR: 'assets/default-avatar.svg',
    MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
    
    // Animation Settings
    ANIMATION: {
        DURATION: 300, // ms
        EASING: 'ease-out'
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
