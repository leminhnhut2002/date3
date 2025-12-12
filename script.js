// DOM Elements
const passcodeScreen = document.getElementById('passcodeScreen');
const mainScreen = document.getElementById('mainScreen');
const passcodeText = document.getElementById('passcodeText');
const passcodeDots = document.querySelectorAll('.dot');
const passcodeError = document.getElementById('passcodeError');
const keys = document.querySelectorAll('.key[data-key]');
const clearBtn = document.getElementById('clearBtn');
const submitBtn = document.getElementById('submitBtn');
const menuBtn = document.getElementById('menuBtn');
const closeMenuBtn = document.getElementById('closeMenuBtn');
const sideMenu = document.getElementById('sideMenu');
const lockBtn = document.getElementById('lockBtn');
const memoryBtn = document.getElementById('memoryBtn');
const memoryModal = document.getElementById('memoryModal');
const closeMemoryBtn = document.getElementById('closeMemoryBtn');
const aboutBtn = document.getElementById('aboutBtn');
const aboutModal = document.getElementById('aboutModal');
const closeAboutBtn = document.getElementById('closeAboutBtn');
const themeSelect = document.getElementById('themeSelect');
const changePassBtn = document.getElementById('changePassBtn');
const clearDataBtn = document.getElementById('clearDataBtn');
const installPrompt = document.getElementById('installPrompt');
const installBtn = document.getElementById('installBtn');

// Counter Elements
const totalDaysEl = document.getElementById('totalDays');
const yearsEl = document.getElementById('years');
const monthsEl = document.getElementById('months');
const weeksEl = document.getElementById('weeks');
const loveMessageEl = document.getElementById('loveMessage');
const startDateEl = document.getElementById('startDate');
const todayBtn = document.getElementById('todayBtn');

// Photo Upload Elements
const upload1 = document.getElementById('upload1');
const upload2 = document.getElementById('upload2');
const avatar1 = document.getElementById('avatar1');
const avatar2 = document.getElementById('avatar2');
const name1 = document.getElementById('name1');
const name2 = document.getElementById('name2');

// Save/Load Buttons
const saveBtn = document.getElementById('saveBtn');
const loadBtn = document.getElementById('loadBtn');

// App State
let currentPasscode = '';
const CORRECT_PASSCODE = '14022025'; // Passcode cố định
let appData = {
    passcode: CORRECT_PASSCODE,
    photos: {
        user1: null,
        user2: null
    },
    names: {
        user1: '',
        user2: ''
    },
    startDate: new Date().toISOString().split('T')[0],
    theme: 'default',
    notifications: false
};

// Initialize App
function initApp() {
    // Kiểm tra nếu đã đăng nhập (dùng localStorage)
    const lastLogin = localStorage.getItem('loveAppLastLogin');
    const isAuthenticated = localStorage.getItem('loveAppAuthenticated');
    
    // Kiểm tra nếu đã đăng nhập trong vòng 30 ngày
    if (isAuthenticated === 'true' && lastLogin) {
        const lastLoginTime = new Date(lastLogin).getTime();
        const currentTime = new Date().getTime();
        const daysSinceLogin = (currentTime - lastLoginTime) / (1000 * 60 * 60 * 24);
        
        if (daysSinceLogin < 30) { // Giữ đăng nhập trong 30 ngày
            showMainScreen();
            return;
        } else {
            // Xóa trạng thái đăng nhập cũ
            localStorage.removeItem('loveAppAuthenticated');
        }
    }
    
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    startDateEl.value = today;
    startDateEl.max = today;
    
    // Setup event listeners
    setupEventListeners();
    
    // Load saved data
    loadSavedData();
    
    // Register service worker for PWA
    registerServiceWorker();
    
    // Listen for install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        installPrompt.style.display = 'block';
    });
}

// Setup Event Listeners
function setupEventListeners() {
    // Passcode keys
    keys.forEach(key => {
        key.addEventListener('click', () => {
            if (currentPasscode.length < 8) {
                currentPasscode += key.dataset.key;
                updatePasscodeDisplay();
                
                // Tự động submit khi đủ 8 số
                if (currentPasscode.length === 8) {
                    setTimeout(checkPasscode, 300);
                }
            }
        });
    });
    
    // Clear button
    clearBtn.addEventListener('click', () => {
        currentPasscode = '';
        updatePasscodeDisplay();
        passcodeError.textContent = '';
    });
    
    // Submit button
    submitBtn.addEventListener('click', checkPasscode);
    
    // Enter key press
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            checkPasscode();
        } else if (e.key >= '0' && e.key <= '9' && currentPasscode.length < 8) {
            currentPasscode += e.key;
            updatePasscodeDisplay();
        } else if (e.key === 'Backspace') {
            currentPasscode = currentPasscode.slice(0, -1);
            updatePasscodeDisplay();
        }
    });
    
    // Main app buttons
    menuBtn.addEventListener('click', () => {
        sideMenu.classList.add('active');
    });
    
    closeMenuBtn.addEventListener('click', () => {
        sideMenu.classList.remove('active');
    });
    
        lockBtn.addEventListener('click', () => {
        if (confirm('Bạn có muốn đăng xuất không?')) {
            // Chỉ xóa trạng thái đăng nhập, KHÔNG xóa dữ liệu
            localStorage.removeItem('loveAppAuthenticated');
            localStorage.removeItem('loveAppLastLogin');
            showPasscodeScreen();
        }
    });
    
    memoryBtn.addEventListener('click', () => {
        memoryModal.classList.add('active');
    });
    
    closeMemoryBtn.addEventListener('click', () => {
        memoryModal.classList.remove('active');
    });
    
    aboutBtn.addEventListener('click', () => {
        aboutModal.classList.add('active');
    });
    
    closeAboutBtn.addEventListener('click', () => {
        aboutModal.classList.remove('active');
    });
    
    // Theme change
    themeSelect.addEventListener('change', (e) => {
        document.body.setAttribute('data-theme', e.target.value);
        appData.theme = e.target.value;
        saveAppData();
    });
    
    // Change passcode button
    changePassBtn.addEventListener('click', () => {
        const newPasscode = prompt('Nhập passcode mới (8 số):');
        if (newPasscode && newPasscode.length === 8 && /^\d+$/.test(newPasscode)) {
            CORRECT_PASSCODE = newPasscode;
            appData.passcode = newPasscode;
            saveAppData();
            alert('Đã đổi passcode thành công!');
        } else {
            alert('Passcode phải có 8 chữ số!');
        }
    });
    
    // Clear data button
    clearDataBtn.addEventListener('click', () => {
        if (confirm('Bạn có chắc muốn xóa tất cả dữ liệu?')) {
            localStorage.removeItem('loveAppData');
            sessionStorage.removeItem('isAuthenticated');
            location.reload();
        }
    });
    
    // Date change
    startDateEl.addEventListener('change', (e) => {
        appData.startDate = e.target.value;
        calculateDays();
        saveAppData();
    });
    
    todayBtn.addEventListener('click', () => {
        const today = new Date().toISOString().split('T')[0];
        startDateEl.value = today;
        appData.startDate = today;
        calculateDays();
        saveAppData();
    });
    
    // Photo uploads
    upload1.addEventListener('change', (e) => handlePhotoUpload(e, 1));
    upload2.addEventListener('change', (e) => handlePhotoUpload(e, 2));
    
    // Name inputs
    name1.addEventListener('input', (e) => {
        appData.names.user1 = e.target.value;
        saveAppData();
    });
    
    name2.addEventListener('input', (e) => {
        appData.names.user2 = e.target.value;
        saveAppData();
    });
    
    // Save/Load buttons
    saveBtn.addEventListener('click', saveAppData);
    loadBtn.addEventListener('click', loadSavedData);
    
    // Install PWA button
    installBtn.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        
        if (outcome === 'accepted') {
            console.log('User accepted the install prompt');
            installPrompt.style.display = 'none';
        }
        
        deferredPrompt = null;
    });
        // ========== AUTO-SAVE FEATURES ==========
    
    // Auto-save khi thay đổi dữ liệu
    let saveTimeout;
    function scheduleAutoSave() {
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(() => {
            saveAppData();
            console.log('🔄 Auto-saved data');
        }, 1000); // Auto-save sau 1 giây không thay đổi
    }

    // Thêm event listeners cho auto-save
    name1.addEventListener('input', scheduleAutoSave);
    name2.addEventListener('input', scheduleAutoSave);
    startDateEl.addEventListener('change', scheduleAutoSave);
    themeSelect.addEventListener('change', scheduleAutoSave);

    // Auto-save khi rời trang
    window.addEventListener('beforeunload', () => {
        saveAppData();
    });

    // Auto-save khi app trở nên không active (trên mobile)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            saveAppData();
            console.log('📱 Auto-saved on app background');
        }
    });
    
    // Auto-save mỗi 5 phút để đề phòng
    setInterval(() => {
        if (mainScreen.classList.contains('active')) {
            saveAppData();
            console.log('⏰ Periodic auto-save');
        }
    }, 5 * 60 * 1000); // 5 phút
    
}

// Check Passcode Function
function checkPasscode() {
    if (currentPasscode === CORRECT_PASSCODE) {
        // Lưu trạng thái đã đăng nhập VÀO LOCALSTORAGE
        localStorage.setItem('loveAppAuthenticated', 'true');
        localStorage.setItem('loveAppLastLogin', new Date().toISOString());
        
        // Hiển thị hiệu ứng thành công
        passcodeError.textContent = '';
        passcodeError.style.color = '#4CAF50';
        passcodeError.innerHTML = '<i class="fas fa-check-circle"></i> Thành công! Đang mở ứng dụng...';
        
        // Chuyển màn hình sau 1 giây
        setTimeout(() => {
            showMainScreen();
        }, 1000);
    } else {
        // Hiển thị thông báo lỗi
        passcodeError.textContent = 'Sai passcode! Vui lòng thử lại.';
        passcodeError.style.color = '#ff4d4d';
        
        // Hiệu ứng rung lỗi
        passcodeScreen.classList.add('shake');
        setTimeout(() => {
            passcodeScreen.classList.remove('shake');
        }, 500);
        
        // Xóa passcode sau 1 giây
        setTimeout(() => {
            currentPasscode = '';
            updatePasscodeDisplay();
        }, 1000);
    }
}

// Update Passcode Display
function updatePasscodeDisplay() {
    // Update dots
    passcodeDots.forEach((dot, index) => {
        if (index < currentPasscode.length) {
            dot.classList.add('filled');
        } else {
            dot.classList.remove('filled');
        }
    });
    
    // Show passcode as text (for debugging)
    passcodeText.textContent = currentPasscode.replace(/./g, '•');
}

// Show Main Screen
function showMainScreen() {
    passcodeScreen.classList.remove('active');
    mainScreen.classList.add('active');
    
    // Load saved data
    loadSavedData();
    
    // Calculate days
    calculateDays();
    
    // Update milestones
    updateMilestones();
}

// Show Passcode Screen
function showPasscodeScreen() {
    currentPasscode = '';
    updatePasscodeDisplay();
    passcodeError.textContent = '';
    mainScreen.classList.remove('active');
    passcodeScreen.classList.add('active');
}

// Calculate Days
function calculateDays() {
    const startDate = new Date(appData.startDate);
    const today = new Date();
    const diffTime = today - startDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    // Update display
    totalDaysEl.textContent = diffDays;
    
    // Calculate years, months, weeks
    const years = Math.floor(diffDays / 365);
    const months = Math.floor((diffDays % 365) / 30);
    const weeks = Math.floor(diffDays / 7);
    
    yearsEl.textContent = years;
    monthsEl.textContent = months;
    weeksEl.textContent = weeks;
    
    // Update love message
    updateLoveMessage(diffDays);
    
    // Add celebration effect for milestones
    if (diffDays === 100 || diffDays === 365 || diffDays === 1000) {
        celebrateMilestone(diffDays);
    }
}

// Update Love Message
function updateLoveMessage(days) {
    const messages = [
        { days: 0, message: "Hãy bắt đầu hành trình tình yêu của bạn!" },
        { days: 7, message: "Tuần đầu tiên thật ngọt ngào!" },
        { days: 30, message: "Một tháng yêu nhau rồi đó!" },
        { days: 100, message: "💯 Ngày yêu - Trọn vẹn yêu thương!" },
        { days: 365, message: "🎉 Chúc mừng 1 năm yêu nhau!" },
        { days: 500, message: "500 ngày - Tình yêu ngày càng sâu đậm!" },
        { days: 1000, message: "🌟 1000 ngày - Một chặng đường đáng nhớ!" }
    ];
    
    let selectedMessage = "Mỗi ngày bên nhau là một ngày hạnh phúc!";
    
    for (let i = messages.length - 1; i >= 0; i--) {
        if (days >= messages[i].days) {
            selectedMessage = messages[i].message;
            break;
        }
    }
    
    loveMessageEl.textContent = selectedMessage;
}

// Update Milestones
function updateMilestones() {
    const startDate = new Date(appData.startDate);
    
    // Calculate milestone dates
    const date100 = new Date(startDate);
    date100.setDate(date100.getDate() + 100);
    
    const date365 = new Date(startDate);
    date365.setDate(date365.getDate() + 365);
    
    const date1000 = new Date(startDate);
    date1000.setDate(date1000.getDate() + 1000);
    
    // Update display
    document.getElementById('date100').textContent = formatDate(date100);
    document.getElementById('date365').textContent = formatDate(date365);
    document.getElementById('date1000').textContent = formatDate(date1000);
}

// Format Date
function formatDate(date) {
    const today = new Date();
    if (date > today) {
        const diffTime = date - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return `Còn ${diffDays} ngày nữa`;
    } else {
        return `Đã đến vào ${date.toLocaleDateString('vi-VN')}`;
    }
}

// Celebrate Milestone
function celebrateMilestone(days) {
    totalDaysEl.classList.add('celebrate');
    setTimeout(() => {
        totalDaysEl.classList.remove('celebrate');
    }, 1500);
    
    // Show congratulations
    alert(`🎉 Chúc mừng ${days} ngày yêu nhau! 🎉`);
}

// Handle Photo Upload
function handlePhotoUpload(event, userNumber) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        const imgData = e.target.result;
        
        if (userNumber === 1) {
            avatar1.src = imgData;
            appData.photos.user1 = imgData;
        } else {
            avatar2.src = imgData;
            appData.photos.user2 = imgData;
        }
        
        saveAppData();
    };
    reader.readAsDataURL(file);
}

// Save App Data
// Save App Data - CẢI THIỆN
function saveAppData() {
    try {
        // Update app data
        appData.names.user1 = name1.value;
        appData.names.user2 = name2.value;
        appData.startDate = startDateEl.value;
        appData.theme = document.body.getAttribute('data-theme') || 'default';
        appData.lastSave = new Date().toISOString();
        
        // Lưu vào localStorage
        localStorage.setItem('loveAppData', JSON.stringify(appData));
        
        // Back up thêm một bản sao
        const backupKey = 'loveAppData_backup_' + Date.now();
        localStorage.setItem(backupKey, JSON.stringify(appData));
        
        // Giữ chỉ 5 bản backup gần nhất
        cleanupBackups();
        
        // Show success message (chỉ khi user nhấn nút save)
        if (event && event.target.id === 'saveBtn') {
            const originalText = saveBtn.innerHTML;
            saveBtn.innerHTML = '<i class="fas fa-check"></i> Đã lưu!';
            saveBtn.style.background = '#4CAF50';
            
            setTimeout(() => {
                saveBtn.innerHTML = originalText;
                saveBtn.style.background = '';
            }, 2000);
        }
        
        console.log('✅ Dữ liệu đã được lưu:', new Date().toLocaleString());
        return true;
        
    } catch (e) {
        console.error('❌ Lỗi khi lưu dữ liệu:', e);
        return false;
    }
}

// Hàm dọn dẹp backup cũ
function cleanupBackups() {
    try {
        const backupKeys = [];
        
        // Lấy tất cả keys trong localStorage
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('loveAppData_backup_')) {
                backupKeys.push(key);
            }
        }
        
        // Sắp xếp theo thời gian (mới nhất trước)
        backupKeys.sort((a, b) => {
            const timeA = parseInt(a.split('_').pop());
            const timeB = parseInt(b.split('_').pop());
            return timeB - timeA;
        });
        
        // Xóa các backup cũ, chỉ giữ 5 cái mới nhất
        if (backupKeys.length > 5) {
            for (let i = 5; i < backupKeys.length; i++) {
                localStorage.removeItem(backupKeys[i]);
                console.log('🗑️ Đã xóa backup cũ:', backupKeys[i]);
            }
        }
    } catch (e) {
        console.error('Lỗi khi dọn dẹp backup:', e);
    }
}

// Load Saved Data
// Load Saved Data - CẢI THIỆN
function loadSavedData() {
    try {
        console.log('🔍 Đang tải dữ liệu đã lưu...');
        
        // Ưu tiên load từ dữ liệu chính
        let savedData = localStorage.getItem('loveAppData');
        
        // Nếu không có, thử tìm từ backup mới nhất
        if (!savedData || savedData === 'null') {
            console.log('⚠️ Không tìm thấy dữ liệu chính, đang tìm backup...');
            
            const backupKeys = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith('loveAppData_backup_')) {
                    backupKeys.push(key);
                }
            }
            
            if (backupKeys.length > 0) {
                // Lấy backup mới nhất
                backupKeys.sort((a, b) => {
                    const timeA = parseInt(a.split('_').pop());
                    const timeB = parseInt(b.split('_').pop());
                    return timeB - timeA;
                });
                
                savedData = localStorage.getItem(backupKeys[0]);
                console.log('✅ Đã khôi phục từ backup:', backupKeys[0]);
                
                // Khôi phục thành dữ liệu chính
                if (savedData) {
                    localStorage.setItem('loveAppData', savedData);
                }
            }
        }
        
        if (savedData && savedData !== 'null') {
            const data = JSON.parse(savedData);
            appData = { ...appData, ...data };
            
            // Update UI với dữ liệu đã lưu
            if (name1) name1.value = appData.names.user1 || '';
            if (name2) name2.value = appData.names.user2 || '';
            if (startDateEl) startDateEl.value = appData.startDate || new Date().toISOString().split('T')[0];
            
            // Load photos
            if (appData.photos.user1 && avatar1) {
                avatar1.src = appData.photos.user1;
            }
            if (appData.photos.user2 && avatar2) {
                avatar2.src = appData.photos.user2;
            }
            
            // Apply theme
            if (appData.theme) {
                document.body.setAttribute('data-theme', appData.theme);
                if (themeSelect) themeSelect.value = appData.theme;
            }
            
            // Tính toán ngày
            calculateDays();
            
            console.log('✅ Dữ liệu đã được tải thành công');
            
            // Thông báo ngày lưu cuối
            if (appData.lastSave) {
                const lastSave = new Date(appData.lastSave);
                console.log('📅 Lần lưu cuối:', lastSave.toLocaleString('vi-VN'));
            }
            
            return true;
            
        } else {
            console.log('ℹ️ Chưa có dữ liệu được lưu, sẽ dùng mặc định');
            // Lưu dữ liệu mặc định
            saveAppData();
            return false;
        }
        
    } catch (e) {
        console.error('❌ Lỗi khi tải dữ liệu:', e);
        alert('Có lỗi khi tải dữ liệu đã lưu. Ứng dụng sẽ bắt đầu với dữ liệu mới.');
        return false;
    }
}
// Load Saved Photos
function loadSavedPhotos() {
    // Photos are already loaded in loadSavedData
}

// Register Service Worker
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(registration => {
                console.log('ServiceWorker registered:', registration);
            })
            .catch(error => {
                console.log('ServiceWorker registration failed:', error);
            });
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);

// Add shake animation to CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
    
    .shake {
        animation: shake 0.5s ease-in-out;
    }
`;
document.head.appendChild(style);