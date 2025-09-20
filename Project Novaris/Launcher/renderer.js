// Project Novaris Launcher - Renderer Process

let selectedGamePath = null;

// DOM Elements
const selectPathBtn = document.getElementById('selectPathBtn');
const launchBtn = document.getElementById('launchBtn');
const gamePathInput = document.getElementById('gamePath');
const launchStatus = document.getElementById('launchStatus');
const serverStatus = document.getElementById('serverStatus');
const fileInfo = document.getElementById('fileInfo');
const exeName = document.getElementById('exeName');
const gameDir = document.getElementById('gameDir');
const fileStatus = document.getElementById('fileStatus');
const pathSelection = document.querySelector('.path-selection');

// Initialize the launcher
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    checkBackendStatus();
    setInterval(checkBackendStatus, 5000); // Check every 5 seconds
    setupIPCEvents();
});

// Setup event listeners
function setupEventListeners() {
    selectPathBtn.addEventListener('click', handleSelectPath);
    launchBtn.addEventListener('click', handleLaunchFortnite);

    // Setup sidebar navigation
    setupSidebarNavigation();
}

// Setup sidebar navigation
function setupSidebarNavigation() {
    const menuItems = document.querySelectorAll('.menu-item');

    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const tabName = item.getAttribute('data-tab');
            switchTab(tabName);
        });
    });
}

// Setup IPC event listeners
function setupIPCEvents() {
    // Handle DLL injection failure
    window.electronAPI.onDllInjectionFailed((event, data) => {
        updateLaunchStatus(
            `DLL injection failed: ${data.error}. You may need to inject Paradise.dll manually into Fortnite process ${data.processId}`,
            'error'
        );
    });

    // Handle DLL injection success
    window.electronAPI.onDllInjectionSuccess((event, data) => {
        updateLaunchStatus(
            `DLL injection successful! Paradise.dll injected into Fortnite process ${data.processId}`,
            'success'
        );
    });
}

// Handle path selection
async function handleSelectPath() {
    try {
        const result = await window.electronAPI.selectFortnitePath();

        if (result.success) {
            selectedGamePath = result;
            gamePathInput.value = result.exePath;

            // Update file info display
            exeName.textContent = result.exeName;
            gameDir.textContent = result.path;
            fileStatus.textContent = 'Valid Fortnite executable';
            fileInfo.classList.add('show');

            // Update validation classes
            pathSelection.classList.remove('invalid');
            pathSelection.classList.add('valid');

            launchBtn.disabled = false;
            launchBtn.textContent = 'Launch Fortnite';
            updateLaunchStatus('Fortnite executable selected successfully!', 'success');
        } else {
            // Clear file info and show error state
            fileInfo.classList.remove('show');
            pathSelection.classList.remove('valid');
            pathSelection.classList.add('invalid');
            launchBtn.disabled = true;

            updateLaunchStatus(result.error || 'Failed to select Fortnite executable', 'error');
        }
    } catch (error) {
        console.error('Error selecting executable:', error);
        fileInfo.classList.remove('show');
        pathSelection.classList.remove('valid');
        pathSelection.classList.add('invalid');
        launchBtn.disabled = true;
        updateLaunchStatus('Error selecting Fortnite executable', 'error');
    }
}

// Handle Fortnite launch
async function handleLaunchFortnite() {
    if (!selectedGamePath) {
        updateLaunchStatus('Please select Fortnite executable first', 'error');
        return;
    }

    try {
        launchBtn.disabled = true;
        launchBtn.classList.add('loading');

        updateLaunchStatus('Launching Fortnite...', 'info');

        console.log('Attempting to launch Fortnite with data:', selectedGamePath);
        const result = await window.electronAPI.launchFortnite(selectedGamePath);

        console.log('Launch result:', result);

        launchBtn.classList.remove('loading');

        if (result.success) {
            updateLaunchStatus(result.message, 'success');
            launchBtn.textContent = 'Launched!';
            // Keep button disabled after successful launch
        } else {
            updateLaunchStatus(result.error || 'Failed to launch Fortnite', 'error');
            showTroubleshooting();
            launchBtn.disabled = false;
            launchBtn.textContent = 'Launch Fortnite';
        }
    } catch (error) {
        console.error('Error launching Fortnite:', error);
        launchBtn.classList.remove('loading');
        updateLaunchStatus('Error launching Fortnite: ' + error.message, 'error');
        showTroubleshooting();
        launchBtn.disabled = false;
        launchBtn.textContent = 'Launch Fortnite';
    }
}

// Check backend server status
async function checkBackendStatus() {
    try {
        const response = await fetch('http://localhost:3000/health');
        if (response.ok) {
            updateServerStatus(true, 'Online');
            updateSystemInfoStatus('Online');
            updateSystemStatus('Ready');
        } else {
            updateServerStatus(false, 'Error');
            updateSystemInfoStatus('Error');
            updateSystemStatus('Error');
        }
    } catch (error) {
        updateServerStatus(false, 'Offline');
        updateSystemInfoStatus('Offline');
        updateSystemStatus('Offline');
    }
}

// Update server status display
function updateServerStatus(isOnline, status) {
    const statusDot = serverStatus.querySelector('.status-dot');
    const statusText = serverStatus.querySelector('.status-text');

    if (isOnline) {
        statusDot.className = 'status-dot online';
        statusText.textContent = `Backend: ${status}`;
    } else {
        statusDot.className = 'status-dot offline';
        statusText.textContent = `Backend: ${status}`;
    }
}

// Update system info status
function updateSystemInfoStatus(status) {
    const backendStatus = document.getElementById('backendStatus');
    if (backendStatus) {
        backendStatus.textContent = status;
        backendStatus.className = `value ${status.toLowerCase()}`;
    }
}

// Update system status
function updateSystemStatus(status) {
    const systemStatus = document.getElementById('systemStatus');
    if (systemStatus) {
        systemStatus.textContent = status;
    }
}

// Show troubleshooting information
function showTroubleshooting() {
    const troubleshooting = document.getElementById('troubleshooting');
    if (troubleshooting) {
        troubleshooting.style.display = 'block';
    }
}

// Update launch status
function updateLaunchStatus(message, type) {
    launchStatus.textContent = message;
    launchStatus.className = `launch-status ${type}`;

    // Auto-clear success messages after 5 seconds
    if (type === 'success') {
        setTimeout(() => {
            launchStatus.textContent = '';
            launchStatus.className = 'launch-status';
        }, 5000);
    }
}

// Tab switching functionality
function switchTab(tabName) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => tab.classList.remove('active'));

    // Remove active class from all menu items
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => item.classList.remove('active'));

    // Show selected tab
    const selectedTab = document.getElementById(`${tabName}-tab`);
    const selectedMenuItem = document.querySelector(`[data-tab="${tabName}"]`);

    if (selectedTab && selectedMenuItem) {
        selectedTab.classList.add('active');
        selectedMenuItem.classList.add('active');
    }
}

// Window controls (if needed)
// You can add minimize, maximize, close buttons here if desired

// Error handling
window.addEventListener('error', (event) => {
    console.error('Renderer error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});
