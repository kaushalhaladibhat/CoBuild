# CoBuild - Startup Launchpad Platform

A modern, glassmorphism-designed startup launchpad platform where innovators and supporters connect to bring ideas to life.

## Features

### 1. **Venture Directory & Discovery**
- Visual grid display of active startups with cards showing Logo, Name, and Area of Work
- Detailed venture profiles with founder bio and vision statement
- Real-time search and filtering by area, stage, and skills
- Skill requirement matching system

### 2. **Momentum - Activity Feed**
- Real-time social feed showing startup progress and updates
- Specialized badges for different startup stages
- Interactive activity updates from founders
- Community engagement tracking

### 3. **Role-Based Authentication**
- Two user roles: **Talent** and **Founder/Admin**
- Secure login/signup system
- Profile management with photo uploads
- Account dashboard with stats and quick actions

### 4. **Skill Verification Test**
- AI-powered skill tests using Groq API
- 10-30 questions based on skill level
- 1-minute timer per question
- Badge system:
  - Bronze: 7+ points
  - Silver: 10+ points
  - Gold: 15+ points
  - Platinum: 20+ points
  - Diamond: 26+ points
- Minimum score 6 to participate
- 48-hour lockout for failed tests

### 5. **Application System**
- Talents can apply to open positions
- Founders can manage and review applications
- Application status tracking
- Talent portfolio showcase

### 6. **Real-Time Notifications**
- Skill match notifications
- Application status updates
- New venture alerts
- Feed updates

### 7. **LinkedIn-Inspired Features**
- Profile badges and endorsements
- Activity feed/momentum
- Skill verification system
- Application management
- Venture ratings and reviews
- Connection system
- Professional profile management

### 8. **Success Stories**
- Animated scrolling success stories
- 3-line carousel (alternating directions)
- 40+ featured successful ventures
- Real-time performance metrics

### 9. **Search & Filter System**
- Advanced search by venture name, skills, area
- Filter options:
  - My Tagged
  - New
  - Old
  - High Performing
  - Low Performing
- Tag-based discovery

### 10. **UI/UX Features**
- Glassmorphism design with liquid glass effects
- Smooth animations and transitions
- Reflecting light effects
- Responsive mobile design
- Fast loading optimization
- Dark mode with gradient backgrounds

## Launcher Account

**Default Credentials:**
- Username: `Kaushalll`
- Email: `kaushallhaladi24@gmail.com`
- Password: `Kaushalll@241211`

The launcher account bypasses the skill test requirement and can start ventures immediately.

## Technology Stack

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Database:** Supabase (Firebase-compatible)
- **AI/ML:** Groq API for skill test generation
- **Real-time:** Supabase Realtime subscriptions
- **Storage:** LocalStorage (fallback) / Supabase Storage

## Installation & Setup

### Option 1: Local Development

1. Clone or download the CoBuild folder
2. Open `index.html` in a modern web browser
3. No build process required!

### Option 2: With Supabase Integration

1. Create a Supabase account at https://supabase.com
2. Update `js/supabase.js` with your credentials:
   ```javascript
   const SUPABASE_URL = 'your-project-url';
   const SUPABASE_ANON_KEY = 'your-anon-key';
   ```
3. Create the required tables using the schema in `js/supabase.js`
4. All data will now sync to Supabase

### Option 3: With Groq AI Integration

1. Get your Groq API key from https://console.groq.com
2. Update `js/app.js` with your key:
   ```javascript
   const GROQ_API_KEY = 'your-groq-api-key';
   ```
3. Skill tests will now use AI-generated questions

## File Structure

```
CoBuild/
├── index.html              # Main HTML file
├── css/
│   ├── styles.css         # Main stylesheet with glassmorphism
│   └── landing.css        # Landing page styles
├── js/
│   ├── app.js            # Main application logic
│   └── supabase.js       # Database and auth integration
└── assets/
    └── default-avatar.svg # Default profile image
```

## Usage Guide

### For Talents

1. **Sign Up:** Create account with role "Talent"
2. **Add Skills:** Select from available tags or create new ones
3. **Take Test:** Complete skill verification (required for participation)
4. **Browse Ventures:** Explore startup opportunities
5. **Apply:** Submit applications to interesting ventures
6. **Track Status:** Monitor application progress

### For Founders

1. **Sign Up:** Create account with role "Founder"
2. **Create Venture:** Define startup details and requirements
3. **Set Requirements:** Add skills/roles needed
4. **Review Applications:** Manage incoming talent applications
5. **Share Updates:** Post to the momentum feed
6. **Manage Team:** Track approved applications

## Data Storage

### LocalStorage (Default)

All data is stored in the browser's localStorage:
- Users: `localStorage.getItem('users')`
- Ventures: `localStorage.getItem('ventures')`
- Feed: `localStorage.getItem('feed')`
- Applications: Embedded in ventures

### Supabase (Optional)

When configured, all data syncs automatically to Supabase cloud database:
- Real-time synchronization
- Multi-device support
- Backup and recovery
- Advanced analytics

## Customization

### Change Colors

Edit `:root` variables in `css/styles.css`:
```css
:root {
    --primary-color: #6366f1;
    --secondary-color: #8b5cf6;
    --tertiary-color: #06b6d4;
    /* ... more colors */
}
```

### Modify Skill Thresholds

Update badge thresholds in `js/app.js`:
```javascript
const SKILL_BADGES = {
    bronze: { min: 7, max: 9, ... },
    // ... more badges
}
```

### Customize Questions

Edit `generateDefaultQuestions()` in `js/app.js` or configure Groq API.

## Performance Optimization

- Lazy loading of venture cards
- Optimized CSS animations with GPU acceleration
- Efficient localStorage queries
- Minimal DOM manipulation
- Responsive image loading

## Browser Support

- Chrome/Edge: Latest 2 versions
- Firefox: Latest 2 versions
- Safari: Latest 2 versions
- Mobile browsers: iOS Safari 12+, Chrome for Android

## Security Notes

⚠️ **Important:** This is a demo application using localStorage for authentication.

For production, implement:
- Password hashing (bcrypt/Argon2)
- JWT token authentication
- HTTPS only
- Content Security Policy
- SQL injection prevention
- XSS protection

## API Integrations

### Groq API
Used for generating skill verification questions:
- Endpoint: `https://api.groq.com/openai/v1/chat/completions`
- Model: `mixtral-8x7b-32768`
- Cost: Free tier available

### Supabase
Cloud database and authentication:
- Endpoints: REST API, Realtime, Auth
- Authentication: API Key
- Database: PostgreSQL

## Troubleshooting

### Data Not Persisting
- Check browser localStorage is enabled
- Clear cache and reload
- Check browser console for errors

### Skill Test Not Working
- Verify Groq API key is set
- Check internet connection
- Fallback to default questions works offline

### Ventures Not Showing
- Ensure at least one venture is created
- Check localStorage in DevTools
- Reload the page

## Future Enhancements

- [ ] Video interviews
- [ ] Payment processing
- [ ] Advanced analytics
- [ ] Machine learning for matching
- [ ] Mobile app version
- [ ] Mentorship programs
- [ ] Event management
- [ ] Investment tracking
- [ ] Team collaboration tools
- [ ] Milestone tracking

## License

MIT License - Feel free to use and modify

## Support

For issues, questions, or feature requests, please create an issue or contact the development team.

---

**Built with ❤️ for innovators and supporters**
