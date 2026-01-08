// CoBuild Utility Functions and Helpers

// =============== PERFORMANCE OPTIMIZATION ===============
class PerformanceOptimizer {
    constructor() {
        this.cache = {};
        this.timers = {};
    }

    // Debounce function for search/filter
    debounce(func, delay) {
        return (...args) => {
            clearTimeout(this.timers[func.name]);
            this.timers[func.name] = setTimeout(() => func(...args), delay);
        };
    }

    // Throttle function for scroll events
    throttle(func, delay) {
        let lastCall = 0;
        return (...args) => {
            const now = Date.now();
            if (now - lastCall >= delay) {
                lastCall = now;
                return func(...args);
            }
        };
    }

    // Memoize expensive computations
    memoize(func) {
        return (...args) => {
            const key = JSON.stringify(args);
            if (!(key in this.cache)) {
                this.cache[key] = func(...args);
            }
            return this.cache[key];
        };
    }

    // Lazy load images
    lazyLoadImages() {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.add('loaded');
                    observer.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }

    // Clear cache
    clearCache() {
        this.cache = {};
    }
}

// =============== DATA VALIDATION ===============
class DataValidator {
    static isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    static isValidPassword(password) {
        // At least 8 characters, 1 uppercase, 1 number, 1 special character
        const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        return passwordRegex.test(password);
    }

    static isValidUrl(url) {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    }

    static sanitizeInput(input) {
        const div = document.createElement('div');
        div.textContent = input;
        return div.innerHTML;
    }

    static validateVenture(venture) {
        if (!venture.name || venture.name.trim().length === 0) {
            return { valid: false, error: 'Venture name is required' };
        }
        if (!venture.vision || venture.vision.trim().length === 0) {
            return { valid: false, error: 'Vision statement is required' };
        }
        if (!venture.area || venture.area.trim().length === 0) {
            return { valid: false, error: 'Area of work is required' };
        }
        return { valid: true };
    }

    static validateUserProfile(profile) {
        if (!profile.name || profile.name.trim().length === 0) {
            return { valid: false, error: 'Name is required' };
        }
        if (!this.isValidEmail(profile.email)) {
            return { valid: false, error: 'Invalid email format' };
        }
        return { valid: true };
    }
}

// =============== DATE & TIME UTILITIES ===============
class DateTimeUtils {
    static formatDate(date) {
        return new Date(date).toLocaleDateString();
    }

    static formatTime(date) {
        return new Date(date).toLocaleTimeString();
    }

    static formatDateTime(date) {
        const d = new Date(date);
        return d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
    }

    static getRelativeTime(date) {
        const now = Date.now();
        const diff = now - new Date(date);
        
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (seconds < 60) return 'just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return this.formatDate(date);
    }

    static daysUntil(date) {
        const target = new Date(date);
        const now = new Date();
        const diff = target - now;
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    }

    static addHours(date, hours) {
        const result = new Date(date);
        result.setHours(result.getHours() + hours);
        return result;
    }
}

// =============== STRING UTILITIES ===============
class StringUtils {
    static capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    static truncate(str, length = 50) {
        return str.length > length ? str.substring(0, length) + '...' : str;
    }

    static slug(str) {
        return str
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-');
    }

    static toTitleCase(str) {
        return str.replace(/\w\S*/g, txt => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
    }

    static generateId(prefix = '') {
        return `${prefix}${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    static generateColor() {
        return '#' + Math.floor(Math.random() * 16777215).toString(16);
    }
}

// =============== LOCAL STORAGE UTILITIES ===============
class StorageUtils {
    static get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch {
            return defaultValue;
        }
    }

    static set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Storage error:', e);
            return false;
        }
    }

    static remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch {
            return false;
        }
    }

    static clear() {
        try {
            localStorage.clear();
            return true;
        } catch {
            return false;
        }
    }

    static getAllKeys() {
        return Object.keys(localStorage);
    }

    static exportData() {
        const data = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            data[key] = this.get(key);
        }
        return data;
    }

    static importData(data) {
        for (const [key, value] of Object.entries(data)) {
            this.set(key, value);
        }
    }
}

// =============== ARRAY UTILITIES ===============
class ArrayUtils {
    static shuffle(arr) {
        const shuffled = [...arr];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    static unique(arr) {
        return [...new Set(arr)];
    }

    static chunk(arr, size) {
        const chunks = [];
        for (let i = 0; i < arr.length; i += size) {
            chunks.push(arr.slice(i, i + size));
        }
        return chunks;
    }

    static flatten(arr) {
        return arr.reduce((acc, val) => acc.concat(val), []);
    }

    static groupBy(arr, key) {
        return arr.reduce((acc, obj) => {
            const group = obj[key];
            if (!acc[group]) acc[group] = [];
            acc[group].push(obj);
            return acc;
        }, {});
    }

    static sortBy(arr, key, order = 'asc') {
        return [...arr].sort((a, b) => {
            if (order === 'desc') return b[key] - a[key];
            return a[key] - b[key];
        });
    }
}

// =============== DOM UTILITIES ===============
class DOMUtils {
    static createElement(tag, attrs = {}, content = '') {
        const el = document.createElement(tag);
        Object.entries(attrs).forEach(([key, value]) => {
            if (key === 'class') {
                el.className = value;
            } else if (key === 'style') {
                Object.assign(el.style, value);
            } else {
                el.setAttribute(key, value);
            }
        });
        if (content) el.innerHTML = content;
        return el;
    }

    static addClass(el, className) {
        el.classList.add(className);
    }

    static removeClass(el, className) {
        el.classList.remove(className);
    }

    static toggleClass(el, className) {
        el.classList.toggle(className);
    }

    static hasClass(el, className) {
        return el.classList.contains(className);
    }

    static show(el) {
        el.style.display = 'block';
    }

    static hide(el) {
        el.style.display = 'none';
    }

    static fadeIn(el, duration = 300) {
        el.style.opacity = '0';
        el.style.display = 'block';
        el.offsetHeight; // Trigger reflow
        el.style.transition = `opacity ${duration}ms`;
        el.style.opacity = '1';
    }

    static fadeOut(el, duration = 300) {
        el.style.transition = `opacity ${duration}ms`;
        el.style.opacity = '0';
        setTimeout(() => el.style.display = 'none', duration);
    }
}

// =============== NOTIFICATION/TOAST SYSTEM ===============
class Toast {
    static show(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    static success(message, duration = 3000) {
        this.show(message, 'success', duration);
    }

    static error(message, duration = 3000) {
        this.show(message, 'error', duration);
    }

    static info(message, duration = 3000) {
        this.show(message, 'info', duration);
    }
}

// =============== EXPORT ALL UTILITIES ===============
const Utils = {
    Performance: new PerformanceOptimizer(),
    Validator: DataValidator,
    DateTime: DateTimeUtils,
    String: StringUtils,
    Storage: StorageUtils,
    Array: ArrayUtils,
    DOM: DOMUtils,
    Toast: Toast
};
