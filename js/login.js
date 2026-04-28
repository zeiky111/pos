/* LOGIN PAGE FUNCTIONALITY */

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleLogin();
        });
    }

    // Redirect if already logged in
    if (AuthManager.isAuthenticated()) {
        window.location.replace(resolveDashboardUrl());
    }
});

function handleLogin() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    // Input validation
    if (!username || !password) {
        showLoginError('Please enter both username and password');
        return;
    }

    if (username.length < 3) {
        showLoginError('Username must be at least 3 characters');
        document.getElementById('username').focus();
        return;
    }

    if (password.length < 6) {
        showLoginError('Password must be at least 6 characters');
        document.getElementById('password').focus();
        return;
    }

    // Attempt authentication
    const user = AuthManager.authenticate(username, password);

    if (user) {
        if (rememberMe) {
            safeStorageSet('rememberMe', 'true');
            safeStorageSet('lastUsername', username);
        }
        
        // Show success message
        const loginForm = document.getElementById('loginForm');
        const btn = loginForm.querySelector('button[type="submit"]');
        const originalText = btn.textContent;
        btn.textContent = 'Logging in...';
        btn.disabled = true;

        // Redirect to dashboard after brief delay
        setTimeout(() => {
            window.location.replace(resolveDashboardUrl());
        }, 500);
    } else {
        showLoginError('Invalid credentials. Admin access only. Contact your administrator.');
        document.getElementById('password').value = '';
        document.getElementById('password').focus();
    }
}

function showLoginError(message) {
    const errorDiv = document.getElementById('loginError') || createErrorElement();
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

function createErrorElement() {
    const errorDiv = document.createElement('div');
    errorDiv.id = 'loginError';
    errorDiv.style.cssText = `
        background-color: #fee2e2;
        border: 1px solid #fca5a5;
        color: #991b1b;
        padding: 12px 16px;
        border-radius: 8px;
        margin-bottom: 16px;
        display: none;
        font-size: 14px;
    `;
    const loginForm = document.getElementById('loginForm');
    loginForm.insertBefore(errorDiv, loginForm.firstChild);
    return errorDiv;
}

// Load remembered username
window.addEventListener('load', () => {
    if (safeStorageGet('rememberMe') === 'true') {
        const lastUsername = safeStorageGet('lastUsername');
        if (lastUsername) {
            document.getElementById('username').value = lastUsername;
            document.getElementById('password').focus();
        }
    }
});

function resolveDashboardUrl() {
    return new URL('dashboard.html', window.location.href).href;
}

function safeStorageGet(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        return null;
    }
}

function safeStorageSet(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        // Ignore storage failures.
    }
}
