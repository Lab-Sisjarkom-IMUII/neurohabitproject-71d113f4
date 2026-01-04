// App State
let currentUser = null;
let currentView = 'tracker';
let calendarMode = 'weekly';
let calendarMonth = new Date();
let users = JSON.parse(localStorage.getItem('neuroHabitUsers')) || [];
let habits = [];

// KONFIGURASI GOOGLE
const GOOGLE_CLIENT_ID = '113527070387-jogik1kbo9ri7ncop1jv9pekso5ui6qn.apps.googleusercontent.com';
let googleInitialized = false;

// UX helpers
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return alert(message);
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(8px)';
        setTimeout(() => el.remove(), 200);
    }, 2500);
}

// Notifications helpers
function requestNotificationPermission() {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
        try { Notification.requestPermission(); } catch (e) {}
    }
}

function sendNotification(title, body) {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'granted') {
        try { new Notification(title, { body }); } catch (e) {}
    }
}

// Reminders
function startReminderLoop() {
    function checkReminders() {
        if (!Array.isArray(habits) || habits.length === 0) return;
        const now = new Date();
        const hh = String(now.getHours()).padStart(2,'0');
        const mm = String(now.getMinutes()).padStart(2,'0');
        const cur = `${hh}:${mm}`;
        const dayIdx = now.getDay();
        const dayIds = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
        const today = getLocalDateString(now);
        habits.forEach(h => {
            const m = h.meta || {};
            if (!m.time || !m.days) return;
            if (m.time === cur && m.days.includes(dayIds[dayIdx])) {
                const key = `${today} ${cur}`;
                if (m.lastRemindedKey !== key) {
                    const msg = `Lakukan ${h.name} sekarang`;
                    addNotification(msg);
                    showToast(msg, 'success');
                    sendNotification('Pengingat Kebiasaan', msg);
                    m.lastRemindedKey = key;
                }
            }
        });
    }
    const now = new Date();
    const delay = 60000 - (now.getSeconds()*1000 + now.getMilliseconds());
    setTimeout(() => {
        checkReminders();
        setInterval(checkReminders, 60000);
    }, delay);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            checkReminders();
        }
    });
}

function setError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg || '';
}

function clearAuthErrors() {
    ['signInEmailError','signInPasswordError','signUpNameError','signUpEmailError','signUpPasswordError'].forEach(id => setError(id, ''));
}

function validEmail(email) {
    return /.+@.+\..+/.test(email);
}

function initGoogleIfNeeded() {
    if (googleInitialized) return;
    if (typeof google === 'undefined') return;
    if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID.startsWith('REPLACE_')) return;

    google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true
    });
    googleInitialized = true;

    const signInContainer = document.getElementById('googleSignInContainer');
    const signUpContainer = document.getElementById('googleSignUpContainer');
    if (signInContainer) {
        google.accounts.id.renderButton(signInContainer, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'pill',
            logo_alignment: 'left'
        });
    }
    if (signUpContainer) {
        google.accounts.id.renderButton(signUpContainer, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'pill',
            logo_alignment: 'left'
        });
    }

    document.querySelectorAll('.btn.btn-google[data-legacy="true"]').forEach(btn => btn.classList.add('hidden'));
}

function handleGoogleCredentialResponse(response) {
    try {
        const idToken = response && response.credential;
        if (!idToken) return;
        const payload = JSON.parse(atob(idToken.split('.')[1]));
        const email = payload.email;
        const name = payload.name || payload.given_name || `Google User`;

        let user = users.find(u => u.email === email && u.authMethod === 'google');
        if (!user) {
            user = { name, email, authMethod: 'google', password: null, habits: [] };
            users.push(user);
            localStorage.setItem('neuroHabitUsers', JSON.stringify(users));
        }

        currentUser = user;
        habits = currentUser.habits || [];
        showMainApp();
    } catch (e) {
        showToast('Gagal memproses kredensial Google.', 'error');
    }
}

// Auth Functions
function handleSignIn(event) {
    event.preventDefault();
    const email = document.getElementById('signInEmail').value;
    const password = document.getElementById('signInPassword').value;

    clearAuthErrors();
    let ok = true;
    if (!validEmail(email)) { setError('signInEmailError', 'Email tidak valid'); ok = false; }
    if (!password) { setError('signInPasswordError', 'Password wajib diisi'); ok = false; }
    if (!ok) { showToast('Periksa kembali input Anda.', 'error'); return false; }

    const user = users.find(u => u.email === email);

    if (user && user.password === password) {
        currentUser = user;
        habits = currentUser.habits || [
            { id: 1, name: 'Olahraga Pagi', icon: '🏃', color: 'bg-blue-500', colorHex: '#3b82f6', streak: 5, completions: {} },
            { id: 2, name: 'Membaca 30 menit', icon: '📚', color: 'bg-purple-500', colorHex: '#a855f7', streak: 3, completions: {} }
        ];
        showMainApp();
    } else {
        setError('signInPasswordError', 'Email atau password salah');
        showToast('Email atau password salah.', 'error');
    }
    return false;
}

function handleSignUp(event) {
    event.preventDefault();
    const name = document.getElementById('signUpName').value;
    const email = document.getElementById('signUpEmail').value;
    const password = document.getElementById('signUpPassword').value;

    if (users.find(u => u.email === email)) {
        setError('signUpEmailError', 'Email sudah terdaftar');
        showToast('Email sudah terdaftar. Gunakan email lain atau Sign In.', 'error');
        return false;
    }
    
    const newUser = { name, email, password, authMethod: 'email', habits: [] };
    users.push(newUser);

    localStorage.setItem('neuroHabitUsers', JSON.stringify(users));

    showToast('Akun berhasil dibuat! Silakan Sign In untuk melanjutkan.', 'success');
    goToSignIn();
    return false;
}

function handleGoogleSignIn() {
    try {
        initGoogleIfNeeded();
        if (typeof google === 'undefined' || !google.accounts || !google.accounts.id) return;
        google.accounts.id.prompt();
    } catch (e) {
        showToast('Google Sign In tidak tersedia saat ini.', 'error');
    }
}

function handleGoogleSignUp() {
    try {
        initGoogleIfNeeded();
        if (typeof google === 'undefined' || !google.accounts || !google.accounts.id) return;
        google.accounts.id.prompt();
    } catch (e) {
        showToast('Google Sign Up tidak tersedia saat ini.', 'error');
    }
}

function handleLogout() {
    const userIndex = users.findIndex(u => u.email === currentUser.email);
    if (userIndex !== -1) {
        users[userIndex].habits = habits;
        localStorage.setItem('neuroHabitUsers', JSON.stringify(users));
    }

    currentUser = null;
    habits = [];
    document.getElementById('mainApp').classList.add('hidden');
    document.getElementById('signInScreen').classList.remove('hidden');
    setTimeout(() => lucide.createIcons(), 0);
    showToast('Berhasil keluar.', 'success');
}

function goToSignUp() {
    document.getElementById('signInScreen').classList.add('hidden');
    document.getElementById('signUpScreen').classList.remove('hidden');
    setTimeout(() => lucide.createIcons(), 0);
}

function goToSignIn() {
    document.getElementById('signUpScreen').classList.add('hidden');
    document.getElementById('signInScreen').classList.remove('hidden');
    setTimeout(() => lucide.createIcons(), 0);
}

document.addEventListener('DOMContentLoaded', () => {
    const siToggle = document.getElementById('signInShowPassword');
    const siPass = document.getElementById('signInPassword');
    if (siToggle && siPass) {
        siToggle.addEventListener('change', () => {
            siPass.type = siToggle.checked ? 'text' : 'password';
        });
    }
    const suToggle = document.getElementById('signUpShowPassword');
    const suPass = document.getElementById('signUpPassword');
    if (suToggle && suPass) {
        suToggle.addEventListener('change', () => {
            suPass.type = suToggle.checked ? 'text' : 'password';
        });
    }
});

function showMainApp() {
    document.getElementById('signInScreen').classList.add('hidden');
    document.getElementById('signUpScreen').classList.add('hidden');
    document.getElementById('mainApp').classList.remove('hidden');
    renderHabits();
    updateStats();
    updateProfileDisplay();
    setTimeout(() => lucide.createIcons(), 0);
}

// Profile Management Functions
function updateProfileDisplay() {
    if (!currentUser) return;
    
    const profileUsername = document.getElementById('profileUsername');
    const profileDropdownName = document.getElementById('profileDropdownName');
    const profileDropdownUsername = document.getElementById('profileDropdownUsername');
    const profileDropdownEmail = document.getElementById('profileDropdownEmail');
    const profileDropdownPassword = document.getElementById('profileDropdownPassword');
    
    if (profileUsername) profileUsername.textContent = currentUser.name;
    if (profileDropdownName) profileDropdownName.textContent = currentUser.name;
    if (profileDropdownUsername) profileDropdownUsername.textContent = currentUser.name;
    if (profileDropdownEmail) profileDropdownEmail.textContent = currentUser.email;
    if (profileDropdownPassword) {
        profileDropdownPassword.textContent = '••••••••';
        profileDropdownPassword.setAttribute('data-password', currentUser.password);
        profileDropdownPassword.classList.add('password-hidden');
    }
}

function toggleProfileDropdown() {
    const dropdown = document.getElementById('profileDropdown');
    if (dropdown) {
        dropdown.classList.toggle('hidden');
        // Close dropdown when clicking outside
        if (!dropdown.classList.contains('hidden')) {
            setTimeout(() => {
                document.addEventListener('click', closeProfileDropdownOnClickOutside);
            }, 0);
        }
    }
}

function closeProfileDropdownOnClickOutside(event) {
    const dropdown = document.getElementById('profileDropdown');
    const profileContainer = document.querySelector('.profile-container');
    
    if (dropdown && profileContainer && !profileContainer.contains(event.target)) {
        dropdown.classList.add('hidden');
        document.removeEventListener('click', closeProfileDropdownOnClickOutside);
    }
}

let passwordVisible = false;

function togglePasswordVisibility() {
    const passwordEl = document.getElementById('profileDropdownPassword');
    const toggleIcon = document.getElementById('passwordToggleIcon');
    
    if (!passwordEl) return;
    
    passwordVisible = !passwordVisible;
    
    if (passwordVisible) {
        const actualPassword = passwordEl.getAttribute('data-password');
        passwordEl.textContent = actualPassword;
        passwordEl.classList.remove('password-hidden');
        if (toggleIcon) toggleIcon.setAttribute('data-lucide', 'eye-off');
    } else {
        passwordEl.textContent = '••••••••';
        passwordEl.classList.add('password-hidden');
        if (toggleIcon) toggleIcon.setAttribute('data-lucide', 'eye');
    }
    
    setTimeout(() => lucide.createIcons(), 0);
}

// Save Habits to localStorage for persistence
function saveHabits() {
    if (!currentUser) return;
    const userIndex = users.findIndex(u => u.email === currentUser.email && u.authMethod === currentUser.authMethod);
    if (userIndex !== -1) {
        users[userIndex].habits = habits;
        localStorage.setItem('neuroHabitUsers', JSON.stringify(users));
    }
}

// Utility Functions
// Helper function to get date string in local timezone (YYYY-MM-DD)
function getLocalDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Helper function to parse YYYY-MM-DD string into local Date object
function parseLocalDateString(dateStr) {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    date.setHours(0, 0, 0, 0);
    return date;
}

function getCurrentDate() {
    return getLocalDateString(new Date());
}

function getLast7Days() {
    const today = new Date();
    const dayIdx = today.getDay();
    const sunday = new Date(today);
    sunday.setHours(0,0,0,0);
    sunday.setDate(today.getDate() - dayIdx);
    const days = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date(sunday);
        date.setDate(sunday.getDate() + i);
        days.push({
            date: getLocalDateString(date),
            day: date.toLocaleDateString('id-ID', { weekday: 'short' }),
            dayNum: date.getDate()
        });
    }
    return days;
}

function calculateStreak(completions) {
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < 365; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = getLocalDateString(date);
        
        if (completions[dateStr]) {
            streak++;
        } else {
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            if (i === 0 && !completions[getLocalDateString(yesterday)]) {
                break;
            }
            if (i > 0) break;
        }
    }
    return streak;
}

// Navigation
function switchView(view) {
    currentView = view;
    
    document.querySelectorAll('.nav-tab').forEach(tab => tab.classList.remove('active'));
    event.target.closest('.nav-tab').classList.add('active');
    
    document.querySelectorAll('.view-content').forEach(v => v.classList.add('hidden'));
    document.getElementById(view + 'View').classList.remove('hidden');
    
    if (view === 'analytics') renderAnalytics();
    if (view === 'calendar') switchCalendarMode('weekly');
    
    setTimeout(() => lucide.createIcons(), 0);
}

// Render Functions
function renderHabits() {
    const habitsList = document.getElementById('habitsList');
    const last7Days = getLast7Days();
    
    if (habits.length === 0) {
        habitsList.innerHTML = `<p style="text-align:center; color: #9ca3af; padding: 2rem 0;">Anda belum memiliki habit. Tambahkan satu untuk memulai!</p>`;
        return;
    }

    const todayStr = getCurrentDate();

    habitsList.innerHTML = habits.map(habit => {
        const completions = habit.completions || {};

        // Hitung target hari dari tanggal mulai-akhir jika tersedia
        let targetDaysText = '';
        if (habit.meta && habit.meta.start && habit.meta.end) {
            const start = parseLocalDateString(habit.meta.start);
            const end = parseLocalDateString(habit.meta.end);
            if (!isNaN(start) && !isNaN(end) && end >= start) {
                const diffMs = end.getTime() - start.getTime();
                const days = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
                if (days > 0) {
                    targetDaysText = ` • Target: ${days} hari`;
                }
            }
        }

        const weeklyCompleted = last7Days.filter(d => completions[d.date]).length;
        const weeklyPct = (weeklyCompleted / 7) * 100;

        const daysHtml = last7Days.map(day => {
            const isToday = day.date === todayStr;
            const dayDate = parseLocalDateString(day.date);
            const todayDate = parseLocalDateString(todayStr);
            const isPast = dayDate < todayDate;
            const done = !!completions[day.date];

            let boxClass = 'day-box';
            let innerHtml = '';

            if (done) {
                boxClass += ' completed';
                innerHtml = '<i data-lucide="check" style="width: 20px; height: 20px;"></i>';
            } else if (isPast) {
                boxClass += ' missed';
                innerHtml = '<span class="day-missed">×</span>';
            } else {
                boxClass += ' empty';
            }

            if (isToday) {
                boxClass += ' today';
                innerHtml = '<span class="day-today">Hari ini</span>';
            }

            const isClickable = isToday;
            const clickAttr = isClickable ? `onclick="toggleHabit(${habit.id}, '${day.date}')"` : '';

            return `
                <div class="day-item" ${clickAttr}>
                    <span class="day-label">${day.day}</span>
                    <div class="${boxClass}">
                        ${innerHtml}
                    </div>
                    <span class="day-num">${day.dayNum}</span>
                </div>
            `;
        }).join('');

        return `
        <div class="habit-card">
            <div class="habit-header">
                <div class="habit-info">
                    <div class="habit-icon" style="background-color: ${habit.colorHex}">
                        ${habit.icon}
                    </div>
                    <div>
                        <div class="habit-name" style="cursor:pointer;" onclick="openHabitDetail(${habit.id})">${habit.name}</div>
                        <div class="habit-meta-line">
                            <span class="habit-streak-pill">
                                <i data-lucide="award" style="width: 16px; height: 16px;"></i>
                                <span>${habit.streak} hari beruntun</span>
                            </span>
                            ${targetDaysText ? `<span class="habit-target">${targetDaysText}</span>` : ''}
                        </div>
                    </div>
                </div>
                <div>
                    <button class="btn-edit-emoji" title="Edit" onclick="editHabit(${habit.id})">✏️</button>
                </div>
            </div>
            <div class="days-tracker">
                ${daysHtml}
            </div>
            <div class="habit-weekly-progress">
                <div class="habit-weekly-label">Progress mingguan</div>
                <div class="habit-weekly-bar">
                    <div class="habit-weekly-fill" style="width: ${weeklyPct}%; background-color: ${habit.colorHex};"></div>
                </div>
                <div class="habit-weekly-count">${weeklyCompleted}/7 hari</div>
            </div>
        </div>`;
    }).join('');
    
    setTimeout(() => lucide.createIcons(), 0);
}

function toggleHabit(habitId, date) {
    const habit = habits.find(h => h.id === habitId);
    if (habit) {
        if (!habit.completions) {
            habit.completions = {};
        }
        habit.completions[date] = !habit.completions[date];
        habit.streak = calculateStreak(habit.completions);
        saveHabits();
        renderHabits();
        updateStats();
    }
}

function updateStats() {
    if (!habits) return;
    const totalStreaks = habits.reduce((sum, h) => sum + h.streak, 0);
    const activeHabits = habits.length;
    const todayCompletions = habits.filter(h => h.completions && h.completions[getCurrentDate()]).length;
    const todayProgress = activeHabits > 0 ? Math.round((todayCompletions / activeHabits) * 100) : 0;
    
    document.getElementById('totalStreaks').textContent = totalStreaks;
    document.getElementById('activeHabits').textContent = activeHabits;
    document.getElementById('todayProgress').textContent = todayProgress + '%';
}

// Analytics Rendering
function renderPerformanceTrendChart() {
    const canvas = document.getElementById('performanceTrendChart');
    if (!canvas || !habits || habits.length === 0) return;

    const daysBack = 14;
    const now = new Date();
    const labels = [];
    const data = [];

    for (let i = daysBack - 1; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        d.setHours(0, 0, 0, 0);
        const key = getLocalDateString(d);
        
        let count = 0;
        for (const h of habits) {
            if (h.completions && h.completions[key]) count++;
        }
        
        const percentage = Math.round((count / (habits.length || 1)) * 100);
        labels.push(`Hari ${14 - i}`);
        data.push(percentage);
    }

    // Destroy existing chart if it exists
    if (window.performanceTrendChartInstance) {
        window.performanceTrendChartInstance.destroy();
    }

    // Create new chart
    const ctx = canvas.getContext('2d');
    window.performanceTrendChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Performa (%)',
                data: data,
                borderColor: '#a855f7',
                backgroundColor: 'rgba(168, 85, 247, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: '#ef4444',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointHoverRadius: 7,
                pointHoverBackgroundColor: '#ec4899'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(30, 41, 59, 0.9)',
                    titleColor: '#c084fc',
                    bodyColor: '#f1f5f9',
                    borderColor: 'rgba(168, 85, 247, 0.5)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return 'Rata-rata: ' + context.parsed.y + '%';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        color: '#94a3b8',
                        stepSize: 25,
                        callback: function(value) {
                            return value + '%';
                        }
                    },
                    grid: {
                        color: 'rgba(148, 163, 184, 0.2)',
                        drawBorder: false
                    }
                },
                x: {
                    ticks: {
                        color: '#94a3b8',
                        font: { size: 12 }
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function renderDailyLineChart() {
    const container = document.getElementById('dailyLineChart');
    if (!container) return;
    if (!habits || habits.length === 0) { container.innerHTML = ''; return; }
    const daysBack = 14;
    const now = new Date();
    const points = [];
    for (let i = daysBack - 1; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        d.setHours(0,0,0,0);
        const key = getLocalDateString(d);
        let count = 0;
        for (const h of habits) if (h.completions && h.completions[key]) count++;
        const denom = habits.length || 1;
        const pct = Math.round((count / denom) * 100);
        points.push({ x: (daysBack-1-i), y: pct, label: `${d.getDate()}/${String(d.getMonth()+1).padStart(2,'0')}` });
    }
    const W = 240, H = 120, pad = 12;
    const maxY = 100;
    const minY = 0;
    const dx = (W - pad*2) / Math.max(1, (points.length - 1));
    const toX = (i) => pad + i*dx;
    const toY = (v) => pad + (H - pad*2) * (1 - (v - minY)/(maxY - minY));
    const path = points.map((p, i) => `${i===0?'M':'L'}${toX(i)},${toY(p.y)}`).join(' ');
    const circles = points.map((p,i)=>`<circle cx="${toX(i)}" cy="${toY(p.y)}" r="2" fill="#60a5fa" />`).join('');
    const grid = [0,50,100].map(v=>`<line x1="${pad}" y1="${toY(v)}" x2="${W-pad}" y2="${toY(v)}" stroke="rgba(148,163,184,0.35)" stroke-width="1" />`).join('');
    const svg = `
        <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block">
            <rect x="0" y="0" width="${W}" height="${H}" fill="transparent" />
            ${grid}
            <path d="${path}" fill="none" stroke="#60a5fa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            ${circles}
        </svg>`;
    container.innerHTML = svg;
}

function renderAnalytics() {
    const performanceList = document.getElementById('performanceList');
    const last7Days = getLast7Days();

    // Render performance trend chart
    renderPerformanceTrendChart();

    if (habits.length === 0) {
        performanceList.innerHTML = `<p style="text-align:center; color: #9ca3af;">Tidak ada data untuk dianalisis.</p>`;
        document.getElementById('bestStreak').textContent = '0 hari';
        document.getElementById('avgCompletion').textContent = '0%';
        const overallEl = document.getElementById('overallRateValue');
        if (overallEl) overallEl.textContent = '0%';
        return;
    }
    
    performanceList.innerHTML = habits.map(habit => {
        const completionRate = (last7Days.filter(day => habit.completions && habit.completions[day.date]).length / 7) * 100;
        return `
            <div class="habit-performance">
                <div class="performance-header">
                    <div class="performance-info">
                        <span style="font-size: 1.25rem;">${habit.icon}</span>
                        <span style="font-weight: 600;">${habit.name}</span>
                    </div>
                    <span class="performance-rate">${completionRate.toFixed(0)}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${completionRate}%; background-color: ${habit.colorHex}"></div>
                </div>
            </div>
        `;
    }).join('');
    
    const bestStreak = Math.max(0, ...habits.map(h => h.streak));
    const avgCompletion = habits.length > 0 ? Math.round(habits.reduce((sum, h) => {
        const rate = last7Days.filter(day => h.completions && h.completions[day.date]).length / 7;
        return sum + rate;
    }, 0) / habits.length * 100) : 0;
    
    document.getElementById('bestStreak').textContent = bestStreak + ' hari';
    document.getElementById('avgCompletion').textContent = avgCompletion + '%';

    const totalCompletions = habits.reduce((sum, h) => {
        return sum + last7Days.filter(d => h.completions && h.completions[d.date]).length;
    }, 0);
    const denominator = habits.length * 7;
    const overallRate = denominator > 0 ? Math.round((totalCompletions / denominator) * 100) : 0;
    const overallEl = document.getElementById('overallRateValue');
    if (overallEl) overallEl.textContent = overallRate + '%';

    renderDailyLineChart();
}

// Calendar Functions
function switchCalendarMode(mode) {
    calendarMode = mode;
    document.querySelectorAll('#calendarModeTabs .nav-tab').forEach(t => t.classList.remove('active'));
    const btn = mode === 'weekly' ? document.getElementById('tabWeekly') : document.getElementById('tabMonthly');
    if (btn) btn.classList.add('active');
    document.getElementById('calendarWeekly').classList.toggle('hidden', mode !== 'weekly');
    document.getElementById('calendarMonthly').classList.toggle('hidden', mode !== 'monthly');
    renderCalendar();
    setTimeout(() => lucide.createIcons(), 0);
}

function renderCalendar() {
    if (calendarMode === 'weekly') renderCalendarWeekly();
    else renderCalendarMonthly();
}

function renderCalendarWeekly() {
    const container = document.getElementById('calendarWeekly');
    if (!container) return;
    const days = getLast7Days();
    let html = '';
    html += `<div class="habit-performance">
        <div class="performance-header" style="justify-content:space-between;">
            <div style="font-weight:600">Mingguan (${days[0].dayNum}/${new Date(days[0].date).toLocaleDateString('id-ID',{month:'2-digit'})} - ${days[6].dayNum}/${new Date(days[6].date).toLocaleDateString('id-ID',{month:'2-digit'})})</div>
            <div style="display:flex; gap:12px;">${days.map(d=>`<div style='width:32px;text-align:center;color:#94a3b8;'>${d.day}<br><span style='font-weight:600;color:#e2e8f0;'>${d.dayNum}</span></div>`).join('')}</div>
        </div>
    </div>`;
    html += habits.map(h => {
        const row = days.map(d => {
            const done = h.completions && h.completions[d.date];
            const fill = done ? `background:${h.colorHex}` : 'background:transparent;border:2px solid rgba(148,163,184,0.3)';
            return `<div style='width:32px;height:32px;border-radius:8px;${fill};cursor:pointer' onclick="toggleHabit(${h.id}, '${d.date}'); renderCalendarWeekly();"></div>`;
        }).join('');
        return `<div class='habit-performance'>
            <div class='performance-header' style='justify-content:space-between;'>
                <div class='performance-info'>
                    <span style='font-size:1.1rem;'>${h.icon}</span>
                    <span style='font-weight:600;'>${h.name}</span>
                </div>
                <div style='display:flex; gap:12px;'>${row}</div>
            </div>
        </div>`;
    }).join('');
    container.innerHTML = html;
}

function changeCalendarMonth(delta) {
    calendarMonth.setMonth(calendarMonth.getMonth() + delta);
    renderCalendarMonthly();
}

function renderCalendarMonthly() {
    const container = document.getElementById('calendarMonthly');
    if (!container) return;
    const now = new Date();
    calendarMonth.setDate(1);
    const title = calendarMonth.toLocaleDateString('id-ID', { year: 'numeric', month: 'long' });
    let html = `<div style='display:flex;align-items:center;justify-content:center;gap:12px;color:#94a3b8;margin-bottom:8px;'>
        <button class="nav-tab" style="padding:4px 8px;" onclick="changeCalendarMonth(-1)">◀</button>
        <div style='min-width:160px;text-align:center;'>${title}</div>
        <button class="nav-tab" style="padding:4px 8px;" onclick="changeCalendarMonth(1)">▶</button>
    </div>`;

    const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth()+1, 0).getDate();
    const firstDay = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).getDay();
    html += '<div class="calendar-grid">' + ['Min','Sen','Sel','Rab','Kam','Jum','Sab'].map(d=>`<div class="calendar-header">${d}</div>`).join('') + '</div>';
    html += '<div class="calendar-grid">';
    for (let i=0;i<firstDay;i++) html += '<div class="calendar-day"></div>';
    for (let day=1; day<=daysInMonth; day++) {
        const date = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day);
        const dateStr = getLocalDateString(date);
        const icons = habits.filter(h => h.completions && h.completions[dateStr]).map(h => ({ icon: h.icon, color: h.colorHex })).slice(0,4);
        const iconsHtml = icons.map(i => `<span title="${i.icon}" style="display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:6px;background:${i.color};margin:1px;font-size:0.8rem;">${i.icon}</span>`).join('');
        html += `<div class="calendar-day" style="display:flex;flex-direction:column;align-items:center;gap:4px;">
            <div>${day}</div>
            <div style="display:flex;flex-wrap:wrap;justify-content:center;row-gap:2px;column-gap:2px;">${iconsHtml}</div>
        </div>`;
    }
    html += '</div>';

    if (habits.length) {
        html += `<div style='display:flex;flex-wrap:wrap;gap:12px;margin-top:8px;'>` +
            habits.map(h => `<div style='display:flex;align-items:center;gap:6px;color:#94a3b8;'>
                <span style='display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:6px;background:${h.colorHex};font-size:0.8rem;'>${h.icon}</span>
                <span>${h.name}</span>
            </div>`).join('') + `</div>`;
    }

    container.innerHTML = html;
}

// Add Habit Functions
function showAddHabitForm() {
    document.getElementById('addHabitModal').classList.remove('hidden');
    renderAddHabitModal('popular');
    setTimeout(() => lucide.createIcons(), 0);
}

function cancelAddHabit() {
    document.getElementById('addHabitForm').classList.add('hidden');
    document.getElementById('newHabitInput').value = '';
}

const predefinedHabits = {
    popular: [
        { name: 'Jalan', icon: '🚶' },
        { name: 'Tidur', icon: '🛏️' },
        { name: 'Minum air', icon: '💧' },
        { name: 'Meditasi', icon: '🧘' },
        { name: 'Lari', icon: '🏃' },
        { name: 'Berdiri', icon: '🧍' },
        { name: 'Bersepeda', icon: '🚴' },
        { name: 'Workout', icon: '💪' }
    ],
    health: [
        { name: 'Jalan', icon: '🚶' },
        { name: 'Tidur', icon: '🛏️' },
        { name: 'Berdiri', icon: '🧍' },
        { name: 'Bersepeda', icon: '🚴' },
        { name: 'Bakar Kalori', icon: '🔥' },
        { name: 'Olahraga', icon: '🏃' },
        { name: 'Meditasi', icon: '🧘' },
        { name: 'Minum air', icon: '💧' }
    ],
    lifestyle: [
        { name: 'Catat pengeluaran', icon: '🧾' },
        { name: 'Menabung', icon: '💰' },
        { name: 'Kurangi gula', icon: '🍭' },
        { name: 'Bernapas', icon: '😮‍💨' },
        { name: 'Meditasi', icon: '🧘' },
        { name: 'Baca buku', icon: '📚' },
        { name: 'Belajar', icon: '🎓' },
        { name: 'Review hari ini', icon: '📝' }
    ],
    quit: [
        { name: 'Kurangi karbohidrat', icon: '🍞' },
        { name: 'Kurangi gula', icon: '🍭' },
        { name: 'Kurangi kafein', icon: '☕' },
        { name: 'Kurangi minuman manis', icon: '🥤' },
        { name: 'Kurangi alkohol', icon: '🍺' },
        { name: 'Kurangi merokok', icon: '🚭' },
        { name: 'Kurangi main game', icon: '🎮' },
        { name: 'Kurangi mengeluh', icon: '😤' }
    ]
};

let currentAddCategory = 'popular';

function renderAddHabitModal(category = 'popular') {
    currentAddCategory = category;
    const list = document.getElementById('addHabitList');
    if (!list) return;
    const items = predefinedHabits[category] || [];
    list.innerHTML = items.map(h => `
        <div class="habit-performance">
            <div class="performance-header">
                <div class="performance-info">
                    <span style="font-size: 1.25rem;">${h.icon}</span>
                    <span style="font-weight: 600;">${h.name}</span>
                </div>
                <button class="btn-add" onclick="addPredefinedHabit('${h.name.replace(/'/g, "\\'")}', '${h.icon}', '${category}')">+</button>
            </div>
        </div>
    `).join('');
}

function switchAddHabitCategory(category, event) {
    document.querySelectorAll('#addHabitModal .nav-tab').forEach(tab => tab.classList.remove('active'));
    if (event && event.target) event.target.closest('.nav-tab').classList.add('active');
    renderAddHabitModal(category);
}

function addPredefinedHabit(name, icon, category) {
    closeAddHabitModal();
    document.getElementById('customHabitModal').classList.remove('hidden');
    initCustomHabitForm();
    document.getElementById('customHabitName').value = name;
    document.getElementById('customHabitIcon').value = icon;
    setTimeout(() => lucide.createIcons(), 0);
}

function openCustomHabit() {
    closeAddHabitModal();
    document.getElementById('customHabitModal').classList.remove('hidden');
    initCustomHabitForm();
    setTimeout(() => lucide.createIcons(), 0);
}

function closeAddHabitModal() {
    const modal = document.getElementById('addHabitModal');
    if (modal) modal.classList.add('hidden');
}

function closeAddHabitOnBackdrop(event) {
    if (event.target.id === 'addHabitModal') {
        closeAddHabitModal();
    }
}

// Custom Habit Modal Logic
let customHabitState = {
    color: { class: 'bg-purple-500', hex: '#a855f7' },
    type: 'build',
    days: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    timeRange: 'any',
    editingHabitId: null
};

function initCustomHabitForm() {
    const days = [
        { id: 'Mon', label: 'Sen' },
        { id: 'Tue', label: 'Sel' },
        { id: 'Wed', label: 'Rab' },
        { id: 'Thu', label: 'Kam' },
        { id: 'Fri', label: 'Jum' },
        { id: 'Sat', label: 'Sab' },
        { id: 'Sun', label: 'Min' }
    ];
    const daysWrap = document.getElementById('customHabitDays');
    daysWrap.innerHTML = days.map(d => `
        <label style="display:flex;align-items:center;gap:6px;">
            <input type="checkbox" checked value="${d.id}" onchange="toggleCustomHabitDay(this)">
            ${d.label}
        </label>
    `).join('');
    document.getElementById('customHabitIcon').value = '🎯';
    document.getElementById('customHabitName').value = '';
    const timeEl = document.getElementById('customHabitTime');
    if (timeEl) timeEl.value = '08:00';
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('customHabitStart').value = today;
    document.getElementById('customHabitEnd').value = '';
    const delBtn = document.getElementById('customHabitDeleteBtn');
    if (delBtn) delBtn.classList.add('hidden');
    customHabitState.editingHabitId = null;
    customHabitState.type = 'build';
    customHabitState.timeRange = 'any';
}

function toggleCustomHabitDay(el) {
    const id = el.value;
    if (el.checked) {
        if (!customHabitState.days.includes(id)) customHabitState.days.push(id);
    } else {
        customHabitState.days = customHabitState.days.filter(d => d !== id);
    }
}

function saveCustomHabit() {
    const name = document.getElementById('customHabitName').value.trim();
    if (!name) {
        alert('Nama kebiasaan wajib diisi');
        return;
    }
    const icon = (document.getElementById('customHabitIcon').value || '🎯').trim();
    const colors = [
        { class: 'bg-red-500', hex: '#ef4444' },
        { class: 'bg-orange-500', hex: '#f97316' },
        { class: 'bg-yellow-500', hex: '#eab308' },
        { class: 'bg-green-500', hex: '#22c55e' },
        { class: 'bg-teal-500', hex: '#14b8a6' },
        { class: 'bg-blue-500', hex: '#3b82f6' },
        { class: 'bg-indigo-500', hex: '#6366f1' },
        { class: 'bg-purple-500', hex: '#a855f7' },
        { class: 'bg-pink-500', hex: '#ec4899' }
    ];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const timeEl = document.getElementById('customHabitTime');
    const remindTime = timeEl && timeEl.value ? timeEl.value : '08:00';

    const newHabit = {
        id: Date.now(),
        name,
        icon,
        color: color.class,
        colorHex: color.hex,
        streak: 0,
        completions: {},
        meta: {
            days: [...customHabitState.days],
            time: remindTime,
            start: document.getElementById('customHabitStart').value,
            end: document.getElementById('customHabitEnd').value,
            lastRemindedKey: null
        }
    };
    
    if (customHabitState.editingHabitId) {
        const idx = habits.findIndex(h => h.id === customHabitState.editingHabitId);
        if (idx !== -1) {
            newHabit.id = habits[idx].id;
            newHabit.completions = habits[idx].completions || {};
            newHabit.streak = calculateStreak(newHabit.completions);
            newHabit.color = habits[idx].color;
            newHabit.colorHex = habits[idx].colorHex;
            habits[idx] = newHabit;
        }
        customHabitState.editingHabitId = null;
    } else {
        habits.push(newHabit);
    }
    saveHabits();
    closeCustomHabitModal();
    renderHabits();
    updateStats();
}

function closeCustomHabitModal() {
    const modal = document.getElementById('customHabitModal');
    if (modal) modal.classList.add('hidden');
}

function closeCustomHabitOnBackdrop(event) {
    if (event.target.id === 'customHabitModal') closeCustomHabitModal();
}

// Habit Detail Logic
let currentDetailHabitId = null;

function openHabitDetail(habitId) {
    currentDetailHabitId = habitId;
    document.getElementById('habitDetailModal').classList.remove('hidden');
    renderHabitDetail();
    setTimeout(() => lucide.createIcons(), 0);
}

function closeHabitDetail() {
    document.getElementById('habitDetailModal').classList.add('hidden');
    currentDetailHabitId = null;
}

function closeHabitDetailOnBackdrop(event) {
    if (event.target.id === 'habitDetailModal') closeHabitDetail();
}

function calculateBestStreak(completions) {
    const dates = Object.keys(completions || {}).filter(d => completions[d]).sort();
    let best = 0, cur = 0, prev = null;
    for (const d of dates) {
        if (prev) {
            const prevDate = new Date(prev);
            const curDate = new Date(d);
            const diff = (curDate - prevDate) / (1000*60*60*24);
            if (diff === 1) cur += 1; else cur = 1;
        } else {
            cur = 1;
        }
        best = Math.max(best, cur);
        prev = d;
    }
    return best;
}

function renderHabitDetail() {
    const container = document.getElementById('habitDetailContent');
    const habit = habits.find(h => h.id === currentDetailHabitId);
    if (!habit || !container) return;

    const now = new Date();
    const monthLabel = now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    const daysInMonth = new Date(now.getFullYear(), now.getMonth()+1, 0).getDate();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).getDay();

    const weekHeaders = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
    let calHtml = '<div class="calendar-grid">' + weekHeaders.map(d=>`<div class="calendar-header">${d}</div>`).join('') + '</div>';
    let grid = '<div class="calendar-grid">';
    const pad = (firstDay + 6) % 7 === 6 ? 0 : (firstDay);
    for (let i=0;i<pad;i++) grid += '<div class="calendar-day"></div>';
    let doneInMonth = 0;
    for (let day=1; day<=daysInMonth; day++) {
        const date = new Date(now.getFullYear(), now.getMonth(), day);
        const dateStr = date.toISOString().split('T')[0];
        const done = habit.completions && habit.completions[dateStr];
        if (done) doneInMonth++;
        const bg = done ? habit.colorHex : 'rgba(71,85,105,0.15)';
        grid += `<div class="calendar-day" style="background-color:${bg}">${day}</div>`;
    }
    grid += '</div>';

    const totalDone = Object.keys(habit.completions || {}).filter(k => habit.completions[k]).length;
    const currentStreak = calculateStreak(habit.completions || {});
    const bestStreak = calculateBestStreak(habit.completions || {});

    container.innerHTML = `
        <div class="analytics-section" style="margin-top:4px;">
            <h2 class="section-header">
                <span style="font-size:1.2rem; margin-right:8px;">${habit.icon}</span>
                ${habit.name}
            </h2>
            <div style="color:#94a3b8; margin-top:-6px;">Kalender ${monthLabel}</div>
            ${calHtml}
            ${grid}
        </div>
        <div class="stats-grid">
            <div class="stat-card"><h3 class="insight-label">Selesai di ${now.toLocaleDateString('id-ID', { month: 'long' })}</h3><div class="insight-value">${doneInMonth}</div></div>
            <div class="stat-card"><h3 class="insight-label">Total Selesai</h3><div class="insight-value">${totalDone}</div></div>
            <div class="stat-card"><h3 class="insight-label">Streak Saat Ini</h3><div class="insight-value">${currentStreak}</div></div>
            <div class="stat-card"><h3 class="insight-label">Streak Terbaik</h3><div class="insight-value">${bestStreak}</div></div>
        </div>
    `;
}

function editHabit(habitId) {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;
    closeHabitDetail();
    document.getElementById('customHabitModal').classList.remove('hidden');
    initCustomHabitForm();
    customHabitState.editingHabitId = habit.id;
    document.getElementById('customHabitName').value = habit.name;
    document.getElementById('customHabitIcon').value = habit.icon;
    document.getElementById('customHabitStart').value = (habit.meta && habit.meta.start) || getLocalDateString(new Date());
    document.getElementById('customHabitEnd').value = (habit.meta && habit.meta.end) || '';
    const delBtn = document.getElementById('customHabitDeleteBtn');
    if (delBtn) delBtn.classList.remove('hidden');
    const timeEl = document.getElementById('customHabitTime');
    if (timeEl) timeEl.value = (habit.meta && habit.meta.time) || '08:00';
    if (habit.meta && Array.isArray(habit.meta.days)) {
        customHabitState.days = [...habit.meta.days];
        const wrap = document.getElementById('customHabitDays');
        if (wrap) {
            wrap.querySelectorAll('input[type="checkbox"]').forEach(cb => {
                cb.checked = customHabitState.days.includes(cb.value);
            });
        }
    }
    setTimeout(() => lucide.createIcons(), 0);
}

function deleteHabit(habitId) {
    if (!confirm('Hapus kebiasaan ini?')) return;
    habits = habits.filter(h => h.id !== habitId);
    saveHabits();
    closeHabitDetail();
    closeCustomHabitModal();
    renderHabits();
    updateStats();
}

// Notifications
let notificationsList = [];

function addNotification(msg) {
    notificationsList.push({ msg, time: new Date().toLocaleTimeString('id-ID') });
}

function showNotifications() {
    document.getElementById('notificationsModal').classList.remove('hidden');
    renderNotifications();
    setTimeout(() => lucide.createIcons(), 0);
}

function closeNotifications() {
    document.getElementById('notificationsModal').classList.add('hidden');
}

function renderNotifications() {
    const list = document.getElementById('notificationsList');
    if (!list) return;
    if (notificationsList.length === 0) {
        list.innerHTML = `<p style="text-align:center; color: #9ca3af; padding: 1rem;">Belum ada notifikasi</p>`;
        return;
    }
    list.innerHTML = notificationsList.map(n => `
        <div class="habit-performance">
            <div class="performance-info">
                <span style="font-size: 0.875rem; color: #64748b;">${n.time}</span>
                <span style="font-weight: 600;">${n.msg}</span>
            </div>
        </div>
    `).join('');
}

function hideNotificationBar() {
    document.getElementById('notificationBar').classList.add('hidden');
}

// AI Insights (menggunakan backend OpenAI)
function showInsights() {
    document.getElementById('insightsModal').classList.remove('hidden');
    generateAIInsights();
    setTimeout(() => lucide.createIcons(), 0);
}

function closeInsights() {
    document.getElementById('insightsModal').classList.add('hidden');
}

function closeInsightsOnBackdrop(event) {
    if (event.target.id === 'insightsModal') {
        closeInsights();
    }
}

async function generateAIInsights() {
    if (habits.length === 0) {
        document.getElementById('insightCompletionRate').textContent = '0%';
        document.getElementById('insightDetail').textContent = `0 dari 0 dalam 7 hari terakhir`;
        document.getElementById('insightAvgStreak').textContent = '0';
        document.getElementById('insightBestHabit').textContent = `Belum ada kebiasaan`;
        document.getElementById('correlationsList').innerHTML = `<p class="correlation-item">Data belum cukup untuk korelasi.</p>`;
        document.getElementById('recommendationsList').innerHTML = `<p class="recommendation-item">Tambahkan kebiasaan untuk mendapatkan rekomendasi AI.</p>`;
        return;
    }

    const days = getLast7Days();
    let totalCompletions = 0;
    habits.forEach(habit => {
        days.forEach(day => { if (habit.completions && habit.completions[day.date]) totalCompletions++; });
    });

    const completionRate = ((totalCompletions / (habits.length * 7)) * 100).toFixed(1);
    const bestHabit = habits.reduce((best, h) => (h.streak > best.streak ? h : best), habits[0]);
    const avgStreak = (habits.reduce((sum, h) => sum + h.streak, 0) / habits.length).toFixed(1);

    document.getElementById('insightCompletionRate').textContent = completionRate + '%';
    document.getElementById('insightDetail').textContent = `${totalCompletions} dari ${habits.length * 7} dalam 7 hari terakhir`;
    document.getElementById('insightAvgStreak').textContent = avgStreak;
    document.getElementById('insightBestHabit').textContent = `Terbaik: ${bestHabit.name} (${bestHabit.streak} hari)`;

    // Dapatkan insights dari backend OpenAI
    try {
        const response = await fetch('/api/ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                messages: [
                    { 
                        role: 'system', 
                        content: 'Anda adalah analis kebiasaan yang berpengalaman. Berikan insights singkat dan actionable dalam bahasa Indonesia.' 
                    },
                    { 
                        role: 'user', 
                        content: `Analisis data kebiasaan saya:
- Tingkat penyelesaian: ${completionRate}%
- Kebiasaan terbaik: ${bestHabit.name} (streak: ${bestHabit.streak} hari)
- Rata-rata streak: ${avgStreak}
- Total kebiasaan: ${habits.length}

Kebiasaan saya: ${habits.map(h => `${h.name} (${h.streak} hari)`).join(', ')}

Berikan 3 rekomendasi spesifik untuk meningkatkan konsistensi kebiasaan saya.` 
                    }
                ]
            })
        });

        if (response.ok) {
            const data = await response.json();
            const insights = data.text || '';
            
            // Parse insights menjadi recommendations
            const recItems = insights.split('\n').filter(line => line.trim()).slice(0, 3);
            const html = recItems.map((rec, idx) => `
                <div class="recommendation-item">
                    <div class="recommendation-number">${idx + 1}</div>
                    <p class="recommendation-text">${rec.replace(/^[-•\d.\s]+/, '').trim()}</p>
                </div>
            `).join('');
            
            document.getElementById('recommendationsList').innerHTML = html || '<p class="recommendation-item">Tidak ada rekomendasi tersedia</p>';
        }
    } catch (err) {
        console.error('AI Error:', err);
        document.getElementById('recommendationsList').innerHTML = `<p class="recommendation-item">Error mengambil AI insights</p>`;
    }

    // Baseli correlations (Jaccard)
    const pairs = [];
    for (let i=0;i<habits.length;i++) {
        for (let j=i+1;j<habits.length;j++) {
            const a = habits[i], b = habits[j];
            let inter=0, uni=0;
            for (const d of days) {
                const av = Boolean(a.completions && a.completions[d.date]);
                const bv = Boolean(b.completions && b.completions[d.date]);
                if (av && bv) inter++;
                if (av || bv) uni++;
            }
            const score = uni ? inter/uni : 0;
            pairs.push({ a: a.name, b: b.name, score });
        }
    }
    pairs.sort((x,y) => y.score - x.score);
    const corrHtml = pairs.slice(0, Math.min(3, pairs.length)).map(c => `
        <div class="correlation-item">
            <div class="correlation-header">
                <span class="correlation-text">${c.a} ↔ ${c.b}</span>
                <span class="correlation-value">${Math.round(c.score * 100)}% korelasi</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${c.score * 100}%"></div>
            </div>
        </div>`).join('');
    document.getElementById('correlationsList').innerHTML = corrHtml || `<p class="correlation-item">Data belum cukup untuk korelasi.</p>`;
}

// AI Habit Coach
function openAICoach() {
    const modal = document.getElementById('aiCoachModal');
    if (!modal) return;
    modal.classList.remove('hidden');
    const messages = document.getElementById('aiCoachMessages');
    if (messages && !messages.dataset.initialized) {
        const intro = document.createElement('div');
        intro.className = 'ai-message ai-message-ai';
        intro.innerHTML = `<div class="ai-bubble ai-bubble-ai">Halo, saya AI Habit Coach. Ceritakan kebiasaan yang ingin kamu bentuk atau masalah konsistensi yang sedang kamu alami.</div>`;
        messages.appendChild(intro);
        messages.dataset.initialized = '1';
    }
    setTimeout(() => lucide.createIcons(), 0);
}

function closeAICoach() {
    const modal = document.getElementById('aiCoachModal');
    if (modal) modal.classList.add('hidden');
}

function closeAICoachOnBackdrop(event) {
    if (event.target.id === 'aiCoachModal') closeAICoach();
}

async function sendAICoachMessage() {
    const input = document.getElementById('aiCoachInput');
    const list = document.getElementById('aiCoachMessages');
    const btn = document.getElementById('aiCoachSendBtn');
    if (!input || !list || !btn) return;
    const text = input.value.trim();
    if (!text) return;

    const userEl = document.createElement('div');
    userEl.className = 'ai-message ai-message-user';
    userEl.innerHTML = `<div class="ai-bubble ai-bubble-user">${text.replace(/</g, '&lt;')}</div>`;
    list.appendChild(userEl);
    list.scrollTop = list.scrollHeight;
    input.value = '';

    btn.disabled = true;
    const oldLabel = btn.innerHTML;
    btn.innerHTML = 'Mengirim...';

    try {
        let answer = '';
        if (window.AI && typeof window.AI.ask === 'function') {
            answer = await window.AI.ask(text, { context: 'habit-coach' });
        } else {
            const res = await fetch('/api/ai', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: text })
            });
            if (!res.ok) throw new Error('AI tidak tersedia');
            const data = await res.json();
            answer = data.text || '';
        }

        const aiEl = document.createElement('div');
        aiEl.className = 'ai-message ai-message-ai';
        aiEl.innerHTML = `<div class="ai-bubble ai-bubble-ai">${(answer || 'Tidak ada respons.').replace(/</g, '&lt;')}</div>`;
        list.appendChild(aiEl);
        list.scrollTop = list.scrollHeight;
    } catch (e) {
        showToast('Gagal menghubungi AI Coach.', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = oldLabel;
    }
}

// Initialize
window.addEventListener('DOMContentLoaded', function() {
    lucide.createIcons();
    initGoogleIfNeeded();
    scheduleMidnightRefresh();
    requestNotificationPermission();
    startReminderLoop();
});

function scheduleMidnightRefresh() {
    const now = new Date();
    const next = new Date(now);
    next.setHours(24,0,0,0);
    const ms = next - now;
    setTimeout(() => {
        renderHabits();
        updateStats();
        if (currentView === 'analytics') renderAnalytics();
        if (currentView === 'calendar') renderCalendar();
        if (typeof currentDetailHabitId === 'number') renderHabitDetail();
        scheduleMidnightRefresh();
    }, ms);
}