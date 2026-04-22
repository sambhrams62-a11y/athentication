// Selectors
const authWrapper = document.getElementById('authWrapper');
const dashboardWrapper = document.getElementById('dashboardWrapper');

// Toggle Elements
const btnShowLogin = document.getElementById('btnShowLogin');
const btnShowRegister = document.getElementById('btnShowRegister');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

// Auth Form Elements
const loginEmail = document.getElementById('loginEmail');
const loginPassword = document.getElementById('loginPassword');
const registerName = document.getElementById('registerName');
const registerEmail = document.getElementById('registerEmail');
const registerPassword = document.getElementById('registerPassword');
const btnLogout = document.getElementById('btnLogout');

// Messages
const loginMessage = document.getElementById('loginMessage');
const registerMessage = document.getElementById('registerMessage');

// Dashboard Elements
const profileName = document.getElementById('profileName');
const profileEmail = document.getElementById('profileEmail');

// UI Toggle Logic
btnShowLogin.addEventListener('click', () => {
    btnShowLogin.classList.add('active');
    btnShowRegister.classList.remove('active');
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    clearMessages();
});

btnShowRegister.addEventListener('click', () => {
    btnShowRegister.classList.add('active');
    btnShowLogin.classList.remove('active');
    registerForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    clearMessages();
});

function clearMessages() {
    loginMessage.textContent = '';
    loginMessage.className = 'message-box';
    registerMessage.textContent = '';
    registerMessage.className = 'message-box';
}

function showMessage(element, msg, type) {
    element.textContent = msg;
    element.className = `message-box msg-${type}`;
}

// Authentication Logic
// Check for token on load
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('jwtToken');
    if (token) {
        fetchProfile(token);
    }
});

// LOGIN
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById('loginSubmitBtn');
    submitBtn.textContent = 'Signing In...';
    try {
        const res = await fetch('/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: loginEmail.value,
                password: loginPassword.value
            })
        });
        const data = await res.json();
        
        if (res.ok) {
            localStorage.setItem('jwtToken', data.token);
            showMessage(loginMessage, 'Login successful!', 'success');
            loginEmail.value = '';
            loginPassword.value = '';
            // Load dashboard
            fetchProfile(data.token);
        } else {
            showMessage(loginMessage, data.message || 'Login failed', 'error');
        }
    } catch (err) {
        showMessage(loginMessage, 'Connection error', 'error');
    } finally {
        submitBtn.textContent = 'Sign In';
    }
});

// REGISTER
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById('registerSubmitBtn');
    submitBtn.textContent = 'Registering...';
    try {
        const res = await fetch('/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: registerName.value,
                email: registerEmail.value,
                password: registerPassword.value
            })
        });
        const data = await res.json();
        
        if (res.ok) {
            showMessage(registerMessage, 'Registration successful! Please login.', 'success');
            registerName.value = '';
            registerEmail.value = '';
            registerPassword.value = '';
            // Automatically switch to login
            setTimeout(() => btnShowLogin.click(), 1500);
        } else {
            showMessage(registerMessage, data.message || 'Registration failed', 'error');
        }
    } catch (err) {
        showMessage(registerMessage, 'Connection error', 'error');
    } finally {
        submitBtn.textContent = 'Register';
    }
});

// FETCH PROFILE
async function fetchProfile(token) {
    try {
        const res = await fetch('/profile', {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        
        if (res.ok) {
            // Show dashboard, hide auth forms
            authWrapper.classList.add('hidden');
            dashboardWrapper.classList.remove('hidden');
            
            // Populate data
            profileName.textContent = data.user.name;
            profileEmail.textContent = data.user.email;
        } else {
            // Token invalid or expired
            localStorage.removeItem('jwtToken');
        }
    } catch (err) {
        console.error('Error fetching profile:', err);
    }
}

// LOGOUT
btnLogout.addEventListener('click', () => {
    localStorage.removeItem('jwtToken');
    dashboardWrapper.classList.add('hidden');
    authWrapper.classList.remove('hidden');
});
