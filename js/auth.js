const Auth = {
    token: localStorage.getItem('fg_token'),
    user: JSON.parse(localStorage.getItem('fg_user') || 'null'),
    isLoggedIn() { return !!this.token; },
    logout() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('fg_token');
        localStorage.removeItem('fg_user');
        location.reload();
    }
};

const AuthUI = {
    init() {
        const loginBtn = document.getElementById('login-btn');
        if (loginBtn) loginBtn.addEventListener('click', () => this.openModal());
        this.updateUI();
    },
    updateUI() {
        const loginBtn = document.getElementById('login-btn');
        const profile = document.getElementById('user-profile');
        if (Auth.isLoggedIn()) {
            if (loginBtn) loginBtn.style.display = 'none';
            if (profile) profile.style.display = 'block';
        } else {
            if (loginBtn) loginBtn.style.display = 'inline-flex';
            if (profile) profile.style.display = 'none';
        }
    },
    openModal() {
        alert('Authentication module - implement login/signup here');
    },
    changePassword() {
        alert('Change password functionality');
    }
};

document.addEventListener('DOMContentLoaded', () => AuthUI.init());