let allConversations = [];

// Format date nicely
function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Get date range for a conversation
function getConversationDateRange(conversation) {
    const timestamps = conversation.data.map(msg => new Date(msg.timestamp));
    const start = new Date(Math.min(...timestamps));
    const end = new Date(Math.max(...timestamps));
    return { start, end };
}

// Render markdown-like formatting (basic)
function renderContent(content) {
    // Convert markdown headers
    content = content.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    content = content.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    content = content.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // Convert bold
    content = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Convert links
    content = content.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');
    
    // Convert line breaks
    content = content.replace(/\n/g, '<br>');
    
    return content;
}

// Render a single conversation
function renderConversation(conversation, index) {
    const { start, end } = getConversationDateRange(conversation);
    const messageCount = conversation.data.length;
    const firstUserMessage = conversation.data.find(msg => msg.role === 'user');

    const card = document.createElement('div');
    card.className = 'conversation-card';
    card.dataset.index = index;
    card.dataset.startDate = start.toISOString();
    card.dataset.endDate = end.toISOString();

    const messagesHtml = conversation.data.map(message => `
        <div class="message ${message.role}">
            <div class="message-header">
                <span class="role-badge ${message.role}">${message.role}</span>
                <span class="timestamp">${formatDate(message.timestamp)}</span>
            </div>
            <div class="message-content">${renderContent(message.content)}</div>
        </div>
    `).join('');

    card.innerHTML = `
        <div class="conversation-header">
            <div class="conversation-meta">
                <span class="meta-badge">Conversation #${index + 1}</span>
                <span class="meta-info">💬 ${messageCount} messages</span>
                <span class="meta-info">📅 ${formatDate(start)}</span>
            </div>
            <button class="toggle-btn" onclick="toggleMessages(${index})">
                Show/Hide
            </button>
        </div>
        <div class="messages" id="messages-${index}">
            ${messagesHtml}
        </div>
    `;

    return card;
}

// Toggle message visibility
function toggleMessages(index) {
    const messagesDiv = document.getElementById(`messages-${index}`);
    messagesDiv.classList.toggle('collapsed');
}

// Filter conversations
function filterConversations() {
    const searchText = document.getElementById('searchText').value.toLowerCase();
    const dateFrom = document.getElementById('dateFrom').value;
    const dateTo = document.getElementById('dateTo').value;

    const cards = document.querySelectorAll('.conversation-card');
    let visibleCount = 0;

    cards.forEach(card => {
        const index = parseInt(card.dataset.index);
        const conversation = allConversations[index];
        const startDate = new Date(card.dataset.startDate);
        const endDate = new Date(card.dataset.endDate);

        let visible = true;

        // Text search
        if (searchText) {
            const conversationText = conversation.data
                .map(msg => msg.content.toLowerCase())
                .join(' ');
            visible = visible && conversationText.includes(searchText);
        }

        // Date filtering
        if (dateFrom) {
            const fromDate = new Date(dateFrom);
            visible = visible && endDate >= fromDate;
        }

        if (dateTo) {
            const toDate = new Date(dateTo);
            toDate.setHours(23, 59, 59, 999);
            visible = visible && startDate <= toDate;
        }

        card.style.display = visible ? 'block' : 'none';
        if (visible) visibleCount++;
    });

    document.getElementById('visibleConversations').textContent = visibleCount;
}

// Clear all filters
function clearAllFilters() {
    document.getElementById('searchText').value = '';
    document.getElementById('dateFrom').value = '';
    document.getElementById('dateTo').value = '';
    filterConversations();
}

// Toggle all conversations
let allHidden = false;
function toggleAllConversations() {
    const allMessages = document.querySelectorAll('.messages');
    const toggleBtn = document.getElementById('toggleAll');
    
    allHidden = !allHidden;
    
    allMessages.forEach(messages => {
        if (allHidden) {
            messages.classList.add('collapsed');
        } else {
            messages.classList.remove('collapsed');
        }
    });
    
    toggleBtn.textContent = allHidden ? 'Show All' : 'Hide All';
}

// Load conversations from API
async function loadConversations() {
    const loadingDiv = document.getElementById('loading');
    const errorDiv = document.getElementById('error');
    const conversationsDiv = document.getElementById('conversations');

    try {
        // Call PHP proxy endpoint instead of direct API call
        // The API key is now handled server-side
        const response = await fetch('api.php', {
            headers: {
                'Accept': 'application/json'
            },
            credentials: 'same-origin' // Include cookies for session
        });

        if (!response.ok) {
            // Check if it's an authentication error
            if (response.status === 401) {
                const data = await response.json();
                if (!data.authenticated) {
                    // Session expired - show login again
                    isAuthenticated = false;
                    document.getElementById('loginContainer').style.display = 'flex';
                    document.getElementById('mainContainer').style.display = 'none';
                    document.getElementById('password').focus();
                    return;
                }
            }
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        allConversations = await response.json();

        loadingDiv.style.display = 'none';

        if (allConversations.length === 0) {
            conversationsDiv.innerHTML = `
                <div class="no-results">
                    <h3>No conversations found</h3>
                    <p>Check back later for recorded chats.</p>
                </div>
            `;
            return;
        }

        // Calculate total messages
        const totalMessages = allConversations.reduce((sum, conv) => sum + conv.data.length, 0);

        // Sort conversations by most recent message (newest first)
        allConversations.sort((a, b) => {
            const aLatest = Math.max(...a.data.map(msg => new Date(msg.timestamp).getTime()));
            const bLatest = Math.max(...b.data.map(msg => new Date(msg.timestamp).getTime()));
            return bLatest - aLatest;
        });

        // Update stats
        document.getElementById('totalConversations').textContent = allConversations.length;
        document.getElementById('totalMessages').textContent = totalMessages;
        document.getElementById('visibleConversations').textContent = allConversations.length;

        // Render conversations (most recent first)
        allConversations.forEach((conversation, index) => {
            const card = renderConversation(conversation, index);
            conversationsDiv.appendChild(card);
        });

    } catch (error) {
        loadingDiv.style.display = 'none';
        errorDiv.style.display = 'block';
        errorDiv.className = 'error';
        errorDiv.innerHTML = `
            <strong>Error loading conversations:</strong><br>
            ${error.message}
        `;
    }
}

// Authentication state
let isAuthenticated = false;

// Check authentication status
async function checkAuth() {
    try {
        const response = await fetch('check_auth.php');
        const data = await response.json();
        return data.authenticated === true;
    } catch (error) {
        return false;
    }
}

// Handle login
async function handleLogin(event) {
    event.preventDefault();
    
    const passwordInput = document.getElementById('password');
    const loginBtn = document.getElementById('loginBtn');
    const loginError = document.getElementById('loginError');
    
    const password = passwordInput.value;
    
    if (!password) {
        loginError.textContent = 'Please enter a password';
        loginError.style.display = 'block';
        return;
    }
    
    // Disable button and show loading
    loginBtn.disabled = true;
    loginBtn.textContent = 'Logging in...';
    loginError.style.display = 'none';
    
    try {
        const formData = new FormData();
        formData.append('password', password);
        
        const response = await fetch('login.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Login successful - show main content
            isAuthenticated = true;
            document.getElementById('loginContainer').style.display = 'none';
            document.getElementById('mainContainer').style.display = 'block';
            
            // Set up event listeners for authenticated content
            setupEventListeners();
            
            // Load conversations
            loadConversations();
        } else {
            // Login failed
            loginError.textContent = data.message || 'Invalid password';
            loginError.style.display = 'block';
            passwordInput.value = '';
            passwordInput.focus();
        }
    } catch (error) {
        loginError.textContent = 'Error connecting to server. Please try again.';
        loginError.style.display = 'block';
    } finally {
        loginBtn.disabled = false;
        loginBtn.textContent = 'Login';
    }
}

// Set up event listeners (only when authenticated)
function setupEventListeners() {
    const searchText = document.getElementById('searchText');
    const dateFrom = document.getElementById('dateFrom');
    const dateTo = document.getElementById('dateTo');
    const clearFilters = document.getElementById('clearFilters');
    const toggleAll = document.getElementById('toggleAll');
    
    if (searchText) searchText.addEventListener('input', filterConversations);
    if (dateFrom) dateFrom.addEventListener('change', filterConversations);
    if (dateTo) dateTo.addEventListener('change', filterConversations);
    if (clearFilters) clearFilters.addEventListener('click', clearAllFilters);
    if (toggleAll) toggleAll.addEventListener('click', toggleAllConversations);
}

// Initialize app
async function init() {
    // Set up login form handler (always available)
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Check if already authenticated
    isAuthenticated = await checkAuth();
    
    if (isAuthenticated) {
        // Show main content
        document.getElementById('loginContainer').style.display = 'none';
        document.getElementById('mainContainer').style.display = 'block';
        
        // Set up event listeners for authenticated content
        setupEventListeners();
        
        // Load conversations
        loadConversations();
    } else {
        // Show login form
        document.getElementById('loginContainer').style.display = 'flex';
        document.getElementById('mainContainer').style.display = 'none';
    }
}

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
