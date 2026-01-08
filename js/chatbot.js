// AI Chatbot with Venture Recommendations
class VentureChatbot {
  constructor() {
    this.isOpen = false;
    this.messages = [];
    this.userProfile = null;
    this.ventures = [];
    this.conversationHistory = [];
    this.isTyping = false;
  }

  init(userProfile, ventures) {
    this.userProfile = userProfile;
    this.ventures = ventures;
    this.createChatbotUI();
    this.setupEventListeners();
    this.addMessage('bot', `Hey ${userProfile.name}! 👋 I'm CoBuild AI. I can help you find the perfect ventures that match your skills. What are you interested in exploring?`);
  }

  createChatbotUI() {
    // Check if already created
    if (document.getElementById('chatbot-widget')) return;

    const widget = document.createElement('div');
    widget.id = 'chatbot-widget';
    widget.className = 'chatbot-widget';
    widget.innerHTML = `
      <div class="chatbot-header">
        <div class="chatbot-title">
          <span class="chatbot-icon">🤖</span>
          CoBuild AI
        </div>
        <button class="chatbot-close">×</button>
      </div>
      <div class="chatbot-messages"></div>
      <div class="chatbot-input-area">
        <input 
          type="text" 
          class="chatbot-input" 
          placeholder="Ask about ventures, skills, or recommendations..."
          maxlength="500"
        />
        <button class="chatbot-send">↑</button>
      </div>
    `;

    document.body.appendChild(widget);

    // Floating button
    const floatingBtn = document.createElement('button');
    floatingBtn.id = 'chatbot-toggle';
    floatingBtn.className = 'chatbot-toggle';
    floatingBtn.innerHTML = '💬';
    floatingBtn.title = 'Chat with AI';
    document.body.appendChild(floatingBtn);
  }

  setupEventListeners() {
    const chatbot = document.getElementById('chatbot-widget');
    const toggle = document.getElementById('chatbot-toggle');
    const closeBtn = chatbot.querySelector('.chatbot-close');
    const input = chatbot.querySelector('.chatbot-input');
    const sendBtn = chatbot.querySelector('.chatbot-send');

    toggle.addEventListener('click', () => this.toggleChat());
    closeBtn.addEventListener('click', () => this.toggleChat());
    sendBtn.addEventListener('click', () => this.sendMessage());
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });
  }

  toggleChat() {
    const widget = document.getElementById('chatbot-widget');
    const toggle = document.getElementById('chatbot-toggle');
    
    this.isOpen = !this.isOpen;
    widget.classList.toggle('open', this.isOpen);
    toggle.classList.toggle('hidden', this.isOpen);
  }

  addMessage(sender, text, type = 'text') {
    const messagesContainer = document.querySelector('.chatbot-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chatbot-message ${sender}`;
    
    if (type === 'recommendations') {
      messageDiv.innerHTML = `
        <div class="message-content">
          <p>${text}</p>
          <div class="venture-recommendations">
            ${this.ventures.slice(0, 3).map(v => `
              <div class="venture-card-mini" onclick="showVentureDetails('${v.id}')">
                <div class="venture-mini-header">
                  <h4>${v.name}</h4>
                  <span class="venture-badge">${v.category}</span>
                </div>
                <p class="venture-mini-desc">${v.vision.substring(0, 60)}...</p>
                <div class="venture-mini-tags">
                  ${v.requirements.slice(0, 2).map(r => `<span class="mini-tag">${r}</span>`).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else {
      messageDiv.innerHTML = `<div class="message-content">${this.escapeHtml(text)}</div>`;
    }

    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    this.messages.push({ sender, text, type });
  }

  sendMessage() {
    const input = document.querySelector('.chatbot-input');
    const text = input.value.trim();

    if (!text) return;

    this.addMessage('user', text);
    input.value = '';

    this.isTyping = true;
    document.querySelector('.chatbot-send').disabled = true;

    // Simulate AI thinking
    setTimeout(() => {
      this.generateResponse(text);
      this.isTyping = false;
      document.querySelector('.chatbot-send').disabled = false;
    }, 800 + Math.random() * 1200);
  }

  generateResponse(userInput) {
    const input = userInput.toLowerCase();
    let response = '';

    // Check for intent
    if (input.includes('recommend') || input.includes('match') || input.includes('suitable')) {
      response = this.getRecommendations();
    } else if (input.includes('skill') || input.includes('verify') || input.includes('test')) {
      response = `Great! You can take our skill verification test to showcase your abilities. This will help you unlock ventures that match your level. Go to the Skill Test section to get started! 🎯`;
    } else if (input.includes('filter') || input.includes('search') || input.includes('find')) {
      response = `You can use the search and filter system to find ventures by:\n• Category\n• Required skills\n• Experience level\n• Compensation\n• Tags\n\nUse the filters in the ventures section to narrow down your options! 🔍`;
    } else if (input.includes('application') || input.includes('apply')) {
      response = `To apply for a venture:\n1. Find a venture you're interested in\n2. Click "Apply"\n3. Review the requirements\n4. Submit your application\n\nThe founder will review and get back to you soon! 📝`;
    } else if (input.includes('badge') || input.includes('achievement') || input.includes('point')) {
      const userBadge = this.getUserBadge();
      response = `Your current badge: ${userBadge} 🏆\n\nBadge levels:\n• Bronze: 7+ points\n• Silver: 10+ points\n• Gold: 15+ points\n• Platinum: 20+ points\n• Diamond: 26+ points\n\nGain points by successfully completing ventures!`;
    } else if (input.includes('hello') || input.includes('hi') || input.includes('hey')) {
      response = `Hi ${this.userProfile.name}! 👋 How can I assist you today? I can help with:\n• Finding ventures\n• Skill recommendations\n• Answering questions about the platform\n• Venture details`;
    } else {
      response = this.getAIResponse(userInput);
    }

    this.addMessage('bot', response);
  }

  getRecommendations() {
    if (!this.userProfile || !this.ventures.length) {
      return `I'd love to recommend ventures, but I need your profile info first. Make sure your talents and skills are set up! 🎯`;
    }

    const userTalents = this.userProfile.talentTags || [];
    const userRole = this.userProfile.role;

    if (userRole !== 'talent') {
      return `Venture recommendations are for talents! 💡 If you're looking to recruit, check out the talent directory instead.`;
    }

    if (userTalents.length === 0) {
      return `To get personalized recommendations, please add your skills to your profile first. Go to Settings > Profile and add your talent tags! 🌟`;
    }

    // Score ventures based on matching skills
    const scoredVentures = this.ventures.map(venture => {
      const matchingSkills = venture.requirements.filter(req =>
        userTalents.some(talent => 
          talent.toLowerCase().includes(req.toLowerCase()) ||
          req.toLowerCase().includes(talent.toLowerCase())
        )
      ).length;
      return { venture, score: matchingSkills };
    }).sort((a, b) => b.score - a.score);

    const topMatches = scoredVentures.slice(0, 3);

    if (topMatches[0].score === 0) {
      return `Based on your skills (${userTalents.join(', ')}), here are some ventures to explore. While they might not be a perfect match now, they could be great learning opportunities! 🚀`;
    }

    return `Based on your skills, I found these perfect matches for you! 🎯`;
  }

  getAIResponse(userInput) {
    const responses = [
      `That's an interesting question! 🤔 You can explore our ventures, check the documentation, or reach out to the team at kaushalhaladi2011@gmail.com for more details.`,
      `Great question! 💡 I'm here to help you navigate the platform and find the best opportunities for your skills.`,
      `I'm still learning! 📚 If you need specific help, try asking about ventures, skills, badges, or how to apply!`,
      `That's something our team can help with better. Feel free to contact us at kaushalhaladi2011@gmail.com for more information.`,
      `I'd love to help! Can you be more specific? Try asking about venture recommendations, skills, or how to use the platform. 😊`
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  getUserBadge() {
    const testResults = StorageUtils.get('skillTestResults', []);
    const totalPoints = testResults.reduce((sum, result) => sum + (result.score * 3), 0);

    const badges = [
      { name: 'Bronze', minPoints: 7 },
      { name: 'Silver', minPoints: 10 },
      { name: 'Gold', minPoints: 15 },
      { name: 'Platinum', minPoints: 20 },
      { name: 'Diamond', minPoints: 26 }
    ];

    const badge = [...badges].reverse().find(b => totalPoints >= b.minPoints);
    return badge ? `${badge.name} (${totalPoints} points)` : `Novice (${totalPoints} points)`;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  saveConversation() {
    const conversations = StorageUtils.get('chatConversations', []);
    conversations.push({
      date: new Date().toISOString(),
      messages: this.messages
    });
    StorageUtils.set('chatConversations', conversations.slice(-10)); // Keep last 10
  }
}

// Export
window.VentureChatbot = VentureChatbot;
