const API_URL = 'http://localhost:5000/api/v1/auth';

// Add event listeners when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const googleBtn = document.getElementById('googleBtn');
  const facebookBtn = document.getElementById('facebookBtn');
  const logoutBtn = document.getElementById('logoutBtn');

  if (googleBtn) googleBtn.addEventListener('click', loginWithGoogle);
  if (facebookBtn) facebookBtn.addEventListener('click', loginWithFacebook);
  if (logoutBtn) logoutBtn.addEventListener('click', logout);
});

// Check if user is already logged in or coming from OAuth callback
window.addEventListener('load', () => {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token');
  const refreshToken = params.get('refreshToken');
  const user = params.get('user');
  const provider = params.get('provider');
  
  // If OAuth callback with tokens
  if (token && refreshToken && user) {
    localStorage.setItem('accessToken', token);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', user);
    
    showSuccess(`Welcome ${JSON.parse(user).name}!`);
    showWelcomeScreen(JSON.parse(user));
    
    // Clean up URL
    window.history.replaceState({}, document.title, window.location.pathname);
  } else {
    // Check if already logged in from localStorage
    const storedToken = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      showWelcomeScreen(JSON.parse(storedUser));
    }
  }
});

// Show error message
function showError(message) {
  const errorDiv = document.getElementById('errorMsg');
  errorDiv.textContent = message;
  errorDiv.style.display = 'block';
  setTimeout(() => {
    errorDiv.style.display = 'none';
  }, 5000);
}

// Show success message
function showSuccess(message) {
  const successDiv = document.getElementById('successMsg');
  successDiv.textContent = message;
  successDiv.style.display = 'block';
  setTimeout(() => {
    successDiv.style.display = 'none';
  }, 3000);
}

// Show loading state
function setLoading(isLoading) {
  document.getElementById('loading').style.display = isLoading ? 'block' : 'none';
}

// Login with Google
async function loginWithGoogle() {
  setLoading(true);
  try {
    // Get Google OAuth URL
    const response = await fetch(`${API_URL}/google/url`);
    const data = await response.json();
    
    if (data.success) {
      // Redirect to Google OAuth
      window.location.href = data.data.url;
    } else {
      showError('Failed to get Google login URL');
    }
  } catch (error) {
    showError('Error: ' + error.message);
  } finally {
    setLoading(false);
  }
}

// Login with Facebook
async function loginWithFacebook() {
  setLoading(true);
  try {
    // Get Facebook OAuth URL
    const response = await fetch(`${API_URL}/facebook/url`);
    const data = await response.json();
    
    if (data.success) {
      // Redirect to Facebook OAuth
      window.location.href = data.data.url;
    } else {
      showError('Failed to get Facebook login URL');
    }
  } catch (error) {
    showError('Error: ' + error.message);
  } finally {
    setLoading(false);
  }
}

// Show welcome screen
function showWelcomeScreen(user) {
  document.getElementById('loginSection').style.display = 'none';
  document.getElementById('welcomeSection').style.display = 'block';

  // Set user information
  document.getElementById('userName').textContent = user.name;
  document.getElementById('userNameInfo').textContent = user.name;
  document.getElementById('userEmailInfo').textContent = user.email;
  document.getElementById('userProviderInfo').textContent = 
    user.provider.charAt(0).toUpperCase() + user.provider.slice(1);

  // Set avatar if available
  if (user.avatar) {
    document.getElementById('userAvatar').src = user.avatar;
  } else {
    document.getElementById('userAvatar').textContent = user.name.charAt(0).toUpperCase();
  }
}

// Logout
function logout() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  
  document.getElementById('loginSection').style.display = 'block';
  document.getElementById('welcomeSection').style.display = 'none';
  
  showSuccess('You have been logged out successfully');
}
