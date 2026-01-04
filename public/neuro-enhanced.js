/* ==========================================
   NEURO ENHANCED - Complete JavaScript
   Part 1: Core System & Data Management
   ========================================== */

// ==========================================
// STATE MANAGEMENT
// ==========================================

const AppState = {
    currentUser: null,
    habits: [],
    routines: [],
    notifications: [],
    currentTab: 'habits',
    settings: {
        theme: 'dark',
        notifications: true,
        aiInsights: true
    }
};

// ==========================================
// HABIT TEMPLATES
// ==========================================

const HabitTemplates = {
    health: [
        {
            name: "Morning Run",
            icon: "🏃",
            category: "health",
            duration: 30,
            time: "06:00",
            difficulty: "medium",
            days: ["Mon", "Wed", "Fri"],
            color: { start: "#3b82f6", end: "#06b6d4" }
        },
        {
            name: "8 Hours Sleep",
            icon: "😴",
            category: "health",
            duration: 480,
            time: "22:00",
            difficulty: "easy",
            days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            color: { start: "#8b5cf6", end: "#ec4899" }
        },
        {
            name: "Drink 8 Glasses Water",
            icon: "💧",
            category: "health",
            duration: 0,
            time: "08:00",
            difficulty: "easy",
            days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            color: { start: "#06b6d4", end: "#0891b2" }
        },
        {
            name: "Workout Session",
            icon: "💪",
            category: "health",
            duration: 45,
            time: "17:00",
            difficulty: "hard",
            days: ["Mon", "Tue", "Thu", "Fri"],
            color: { start: "#f59e0b", end: "#ef4444" }
        }
    ],
    productivity: [
        {
            name: "Deep Work",
            icon: "💻",
            category: "productivity",
            duration: 90,
            time: "09:00",
            difficulty: "hard",
            days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
            color: { start: "#8b5cf6", end: "#6366f1" }
        },
        {
            name: "Read 30 Minutes",
            icon: "📚",
            category: "productivity",
            duration: 30,
            time: "20:00",
            difficulty: "easy",
            days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            color: { start: "#10b981", end: "#059669" }
        },
        {
            name: "Learn New Skill",
            icon: "🎯",
            category: "productivity",
            duration: 60,
            time: "19:00",
            difficulty: "medium",
            days: ["Mon", "Wed", "Fri"],
            color: { start: "#f59e0b", end: "#d97706" }
        }
    ],
    mindfulness: [
        {
            name: "Meditation",
            icon: "🧘",
            category: "mindfulness",
            duration: 15,
            time: "07:00",
            difficulty: "medium",
            days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            color: { start: "#8b5cf6", end: "#a855f7" }
        },
        {
            name: "Gratitude Journal",
            icon: "📝",
            category: "mindfulness",
            duration: 10,
            time: "21:00",
            difficulty: "easy",
            days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            color: { start: "#ec4899", end: "#f472b6" }
        },
        {
            name: "Breathing Exercise",
            icon: "🌬️",
            category: "mindfulness",
            duration: 5,
            time: "12:00",
            difficulty: "easy",
            days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
            color: { start: "#06b6d4", end: "#22d3ee" }
        }
    ]
};

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function getCurrentDate() {
    return new Date().toISOString().split('T')[0];
}

function getLast7Days() {
    const days = [];
    const today = new Date();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        days.push({
            date: date.toISOString().split('T')[0],
            dayName: dayNames[date.getDay()],
            dayNum: date.getDate(),
            isToday: i === 0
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
        const dateStr = date.toISOString().split('T')[0];
        
        if (completions[dateStr]) {
            streak++;
        } else {
            if (i === 0) {
                // Check yesterday
                const yesterday = new Date(today);
                yesterday.setDate(yesterday.getDate() - 1);
                if (!completions[yesterday.toISOString().split('T')[0]]) {
                    break;
                }
            } else {
                break;
            }
        }
    }
    return streak;
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(20px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==========================================
// AUTHENTICATION
// ==========================================

function showLogin() {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
}

function showRegister() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
}

function handleLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    // Demo login - replace with real API call
    AppState.currentUser = {
        name: 'John Doe',
        email: email,
        avatar: 'JD'
    };
    
    // Load demo data
    loadDemoData();
    
    document.getElementById('authScreen').classList.add('hidden');
    document.getElementById('mainApp').classList.remove('hidden');
    
    initializeApp();
    showToast('Welcome back!', 'success');
}

function handleRegister() {
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    
    if (!name || !email || !password) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    // Demo register - replace with real API call
    showToast('Account created successfully!', 'success');
    showLogin();
}

function handleLogout() {
    AppState.currentUser = null;
    AppState.habits = [];
    
    document.getElementById('mainApp').classList.add('hidden');
    document.getElementById('authScreen').classList.remove('hidden');
    
    showToast('Logged out successfully', 'success');
}

// ==========================================
// DEMO DATA LOADER
// ==========================================

function loadDemoData() {
    const demoHabits = [
        {
            id: 1,
            name: "Morning Run",
            icon: "🏃",
            category: "health",
            duration: 30,
            time: "06:00",
            difficulty: "medium",
            days: ["Mon", "Wed", "Fri"],
            color: { start: "#3b82f6", end: "#06b6d4" },
            completions: generateDemoCompletions(0.8),
            streak: 0
        },
        {
            id: 2,
            name: "Read 30 Minutes",
            icon: "📚",
            category: "productivity",
            duration: 30,
            time: "20:00",
            difficulty: "easy",
            days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            color: { start: "#10b981", end: "#059669" },
            completions: generateDemoCompletions(0.6),
            streak: 0
        },
        {
            id: 3,
            name: "Meditation",
            icon: "🧘",
            category: "mindfulness",
            duration: 15,
            time: "07:00",
            difficulty: "medium",
            days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            color: { start: "#8b5cf6", end: "#a855f7" },
            completions: generateDemoCompletions(0.9),
            streak: 0
        },
        {
            id: 4,
            name: "Deep Work",
            icon: "💻",
            category: "productivity",
            duration: 90,
            time: "09:00",
            difficulty: "hard",
            days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
            color: { start: "#8b5cf6", end: "#6366f1" },
            completions: generateDemoCompletions(0.7),
            streak: 0
        }
    ];
    
    // Calculate streaks
    demoHabits.forEach(habit => {
        habit.streak = calculateStreak(habit.completions);
    });
    
    AppState.habits = demoHabits;
}

function generateDemoCompletions(rate) {
    const completions = {};
    const today = new Date();
    
    for (let i = 0; i < 90; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        if (Math.random() < rate) {
            completions[dateStr] = true;
        }
    }
    
    return completions;
}

// ==========================================
// APP INITIALIZATION
// ==========================================

function initializeApp() {
    // Update profile info
    document.getElementById('profileName').textContent = AppState.currentUser.name;
    document.getElementById('profileAvatar').textContent = AppState.currentUser.avatar;
    
    // Initialize lucide icons
    lucide.createIcons();
    
    // Render initial view
    updateStats();
    renderHabits();
    
    // Setup day selector listeners
    setupDaySelectors();
}

// ==========================================
// STATS UPDATE
// ==========================================

function updateStats() {
    const totalStreaks = AppState.habits.reduce((sum, h) => sum + h.streak, 0);
    const activeHabits = AppState.habits.length;
    const today = getCurrentDate();
    const completedToday = AppState.habits.filter(h => h.completions[today]).length;
    const successRate = activeHabits > 0 ? Math.round((completedToday / activeHabits) * 100) : 0;
    
    // Update DOM
    document.getElementById('totalStreaks').textContent = totalStreaks;
    document.getElementById('activeHabits').textContent = activeHabits;
    document.getElementById('todayCompleted').textContent = `${completedToday}/${activeHabits}`;
    document.getElementById('successRate').textContent = successRate + '%';
    document.getElementById('headerStreak').textContent = Math.max(...AppState.habits.map(h => h.streak), 0);
    
    // Update progress ring
    const circumference = 2 * Math.PI * 35;
    const offset = circumference - (successRate / 100) * circumference;
    const circle = document.getElementById('progressCircle');
    if (circle) {
        circle.style.strokeDasharray = circumference;
        circle.style.strokeDashoffset = offset;
    }
    
    // Calculate changes (mock data for demo)
    document.getElementById('streakChange').textContent = '+12%';
    document.getElementById('habitChange').textContent = '+2';
}

// ==========================================
// RENDER HABITS
// ==========================================

function renderHabits() {
    const container = document.getElementById('habitsList');
    const last7Days = getLast7Days();
    
    if (AppState.habits.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-slate-400">
                <i data-lucide="inbox" class="w-16 h-16 mx-auto mb-4 opacity-50"></i>
                <p class="text-lg mb-2">No habits yet</p>
                <p class="text-sm">Create your first habit to get started!</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }
    
    container.innerHTML = AppState.habits.map(habit => `
        <div class="habit-card" style="--color-start: ${habit.color.start}; --color-end: ${habit.color.end};">
            <div class="habit-header">
                <div class="flex items-center gap-4">
                    <div class="habit-icon-badge" style="background: linear-gradient(135deg, ${habit.color.start}, ${habit.color.end});">
                        ${habit.icon}
                    </div>
                    <div class="habit-info">
                        <h3>${habit.name}</h3>
                        <div class="habit-meta">
                            <div class="habit-streak">
                                <i data-lucide="award" class="w-4 h-4 text-yellow-400"></i>
                                <span class="font-semibold text-yellow-400">${habit.streak} hari</span>
                            </div>
                            <span class="text-slate-500">•</span>
                            <span>${habit.duration} min</span>
                            <span class="text-slate-500">•</span>
                            <span>${habit.time}</span>
                        </div>
                    </div>
                </div>
                <button onclick="editHabit(${habit.id})" class="icon-button">
                    <i data-lucide="more-vertical" class="w-5 h-5"></i>
                </button>
            </div>
            
            <div class="days-grid">
                ${last7Days.map(day => {
                    const completed = habit.completions[day.date];
                    return `
                        <div class="day-item">
                            <span class="day-label">${day.dayName}</span>
                            <div class="day-box ${completed ? 'completed' : 'empty'} ${day.isToday ? 'today' : ''}" 
                                 onclick="toggleHabit(${habit.id}, '${day.date}')">
                                ${completed ? '<i data-lucide="check" class="w-6 h-6"></i>' : ''}
                            </div>
                            <span class="day-number">${day.dayNum}</span>
                        </div>
                    `;
                }).join('')}
            </div>
            
            <div class="progress-bar-container">
                <div class="progress-bar-header">
                    <span class="text-slate-400">Weekly progress</span>
                    <span class="font-semibold" style="color: ${habit.color.end};">
                        ${last7Days.filter(d => habit.completions[d.date]).length}/7 days
                    </span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: ${(last7Days.filter(d => habit.completions[d.date]).length / 7 * 100)}%; --color-start: ${habit.color.start}; --color-end: ${habit.color.end};"></div>
                </div>
            </div>
        </div>
    `).join('');
    
    lucide.createIcons();
}

// ==========================================
// TOGGLE HABIT COMPLETION
// ==========================================

function toggleHabit(habitId, date) {
    const habit = AppState.habits.find(h => h.id === habitId);
    if (!habit) return;
    
    habit.completions[date] = !habit.completions[date];
    habit.streak = calculateStreak(habit.completions);
    
    // Save to storage
    saveHabits();
    
    // Update UI
    updateStats();
    renderHabits();
    
    // Show toast
    const action = habit.completions[date] ? 'completed' : 'uncompleted';
    showToast(`${habit.name} ${action}!`, 'success');
}

// ==========================================
// TAB SWITCHING
// ==========================================

function switchTab(tabName) {
    // Update state
    AppState.currentTab = tabName;
    
    // Update active tab
    document.querySelectorAll('.nav-tab').forEach(tab => tab.classList.remove('active'));
    event.target.closest('.nav-tab').classList.add('active');
    
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.add('hidden'));
    
    // Show selected tab
    document.getElementById(tabName + 'Tab').classList.remove('hidden');
    
    // Load tab content
    switch(tabName) {
        case 'analytics':
            renderAnalytics();
            break;
        case 'routines':
            renderRoutines();
            break;
        case 'insights':
            renderInsights();
            break;
    }
    
    lucide.createIcons();
}

/* ==========================================
   NEURO ENHANCED - Complete JavaScript
   Part 2: Analytics, Modals & Features
   ========================================== */

// ==========================================
// ANALYTICS CLASS
// ==========================================

class HabitAnalytics {
    constructor(habits) {
        this.habits = habits;
    }
    
    getCompletionByTimeOfDay() {
        const timeSlots = {
            morning: { label: 'Morning (6-11)', hours: [6, 7, 8, 9, 10, 11], completed: 0, total: 0 },
            afternoon: { label: 'Afternoon (12-17)', hours: [12, 13, 14, 15, 16, 17], completed: 0, total: 0 },
            evening: { label: 'Evening (18-21)', hours: [18, 19, 20, 21], completed: 0, total: 0 },
            night: { label: 'Night (22-5)', hours: [22, 23, 0, 1, 2, 3, 4, 5], completed: 0, total: 0 }
        };
        
        const today = getCurrentDate();
        
        this.habits.forEach(habit => {
            if (!habit.time) return;
            const hour = parseInt(habit.time.split(':')[0]);
            
            for (const slot of Object.values(timeSlots)) {
                if (slot.hours.includes(hour)) {
                    slot.total++;
                    if (habit.completions[today]) {
                        slot.completed++;
                    }
                }
            }
        });
        
        return timeSlots;
    }
    
    getWeeklyProgress() {
        const weeks = [];
        const today = new Date();
        
        for (let w = 6; w >= 0; w--) {
            let totalCompleted = 0;
            let totalPossible = 0;
            
            for (let d = 0; d < 7; d++) {
                const date = new Date(today);
                date.setDate(today.getDate() - (w * 7 + d));
                const dateStr = date.toISOString().split('T')[0];
                
                this.habits.forEach(habit => {
                    totalPossible++;
                    if (habit.completions[dateStr]) {
                        totalCompleted++;
                    }
                });
            }
            
            weeks.push({
                week: `W${7-w}`,
                rate: totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0
            });
        }
        
        return weeks;
    }
    
    getHeatmapData() {
        const weeks = [];
        const today = new Date();
        
        for (let w = 11; w >= 0; w--) {
            const days = [];
            
            for (let d = 0; d < 7; d++) {
                const date = new Date(today);
                date.setDate(today.getDate() - (w * 7 + d));
                const dateStr = date.toISOString().split('T')[0];
                
                const completedCount = this.habits.filter(h => h.completions[dateStr]).length;
                const intensity = this.habits.length > 0 ? completedCount / this.habits.length : 0;
                
                days.push({
                    date: dateStr,
                    intensity: intensity,
                    count: completedCount
                });
            }
            
            weeks.push({ days });
        }
        
        return weeks;
    }
    
    findHabitPatterns() {
        const patterns = [];
        const habitPairs = {};
        
        // Analyze last 30 days
        const today = new Date();
        for (let i = 0; i < 30; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            const completedToday = this.habits.filter(h => h.completions[dateStr]);
            
            for (let j = 0; j < completedToday.length; j++) {
                for (let k = j + 1; k < completedToday.length; k++) {
                    const key = `${completedToday[j].id}-${completedToday[k].id}`;
                    habitPairs[key] = (habitPairs[key] || 0) + 1;
                }
            }
        }
        
        // Find strong patterns
        Object.entries(habitPairs).forEach(([pair, count]) => {
            if (count >= 5) {
                const [id1, id2] = pair.split('-').map(Number);
                const h1 = this.habits.find(h => h.id === id1);
                const h2 = this.habits.find(h => h.id === id2);
                
                if (h1 && h2) {
                    patterns.push({
                        habits: [h1.name, h2.name],
                        icons: [h1.icon, h2.icon],
                        count: count,
                        strength: count >= 15 ? 'strong' : count >= 10 ? 'medium' : 'weak'
                    });
                }
            }
        });
        
        return patterns;
    }
}

// ==========================================
// RENDER ANALYTICS
// ==========================================

function renderAnalytics() {
    const analytics = new HabitAnalytics(AppState.habits);
    
    // Render time of day chart
    renderTimeOfDayChart(analytics.getCompletionByTimeOfDay());
    
    // Render weekly chart
    renderWeeklyChart(analytics.getWeeklyProgress());
    
    // Render heatmap
    renderHeatmap(analytics.getHeatmapData());
    
    // Render patterns
    renderPatterns(analytics.findHabitPatterns());
}

function renderTimeOfDayChart(data) {
    const ctx = document.getElementById('timeOfDayChart');
    if (!ctx) return;
    
    const slots = Object.values(data);
    const labels = slots.map(s => s.label);
    const rates = slots.map(s => s.total > 0 ? Math.round((s.completed / s.total) * 100) : 0);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Completion Rate (%)',
                data: rates,
                backgroundColor: [
                    'rgba(59, 130, 246, 0.6)',
                    'rgba(168, 85, 247, 0.6)',
                    'rgba(236, 72, 153, 0.6)',
                    'rgba(139, 92, 246, 0.6)'
                ],
                borderColor: [
                    'rgba(59, 130, 246, 1)',
                    'rgba(168, 85, 247, 1)',
                    'rgba(236, 72, 153, 1)',
                    'rgba(139, 92, 246, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: { color: '#94a3b8' },
                    grid: { color: 'rgba(71, 85, 105, 0.3)' }
                },
                x: {
                    ticks: { color: '#94a3b8' },
                    grid: { display: false }
                }
            }
        }
    });
}

function renderWeeklyChart(data) {
    const ctx = document.getElementById('weeklyChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(w => w.week),
            datasets: [{
                label: 'Weekly Success Rate (%)',
                data: data.map(w => w.rate),
                borderColor: 'rgba(168, 85, 247, 1)',
                backgroundColor: 'rgba(168, 85, 247, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: 'rgba(168, 85, 247, 1)',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: { color: '#94a3b8' },
                    grid: { color: 'rgba(71, 85, 105, 0.3)' }
                },
                x: {
                    ticks: { color: '#94a3b8' },
                    grid: { display: false }
                }
            }
        }
    });
}

function renderHeatmap(data) {
    const container = document.getElementById('heatmapContainer');
    if (!container) return;
    
    const getColor = (intensity) => {
        if (intensity === 0) return 'rgba(71, 85, 105, 0.3)';
        if (intensity < 0.25) return 'rgba(34, 197, 94, 0.3)';
        if (intensity < 0.5) return 'rgba(34, 197, 94, 0.5)';
        if (intensity < 0.75) return 'rgba(34, 197, 94, 0.7)';
        return 'rgba(34, 197, 94, 0.9)';
    };
    
    let html = '<div style="display: inline-flex; gap: 4px;">';
    
    data.forEach(week => {
        html += '<div style="display: flex; flex-direction: column; gap: 4px;">';
        week.days.forEach(day => {
            html += `
                <div style="width: 16px; height: 16px; background: ${getColor(day.intensity)}; border-radius: 4px;" 
                     title="${day.date}: ${day.count} habits completed"></div>
            `;
        });
        html += '</div>';
    });
    
    html += '</div>';
    
    html += `
        <div style="display: flex; align-items: center; gap: 8px; margin-top: 16px; color: #94a3b8; font-size: 0.875rem;">
            <span>Less</span>
            <div style="width: 16px; height: 16px; background: rgba(71, 85, 105, 0.3); border-radius: 4px;"></div>
            <div style="width: 16px; height: 16px; background: rgba(34, 197, 94, 0.3); border-radius: 4px;"></div>
            <div style="width: 16px; height: 16px; background: rgba(34, 197, 94, 0.5); border-radius: 4px;"></div>
            <div style="width: 16px; height: 16px; background: rgba(34, 197, 94, 0.7); border-radius: 4px;"></div>
            <div style="width: 16px; height: 16px; background: rgba(34, 197, 94, 0.9); border-radius: 4px;"></div>
            <span>More</span>
        </div>
    `;
    
    container.innerHTML = html;
}

function renderPatterns(patterns) {
    const container = document.getElementById('patternsList');
    if (!container) return;
    
    if (patterns.length === 0) {
        container.innerHTML = `
            <div class="text-center text-slate-400 py-6">
                <p>Need more data to detect patterns</p>
                <p class="text-sm mt-2">Keep tracking your habits!</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = patterns.map(p => `
        <div class="glass-card" style="padding: 1rem;">
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <span class="text-2xl">${p.icons[0]}</span>
                    <i data-lucide="arrow-right" class="w-4 h-4 text-slate-500"></i>
                    <span class="text-2xl">${p.icons[1]}</span>
                    <div>
                        <div class="font-semibold">${p.habits[0]} → ${p.habits[1]}</div>
                        <div class="text-sm text-slate-400">Completed together ${p.count} times</div>
                    </div>
                </div>
                <span class="px-3 py-1 rounded-full text-xs font-semibold ${
                    p.strength === 'strong' ? 'bg-green-500/20 text-green-400' :
                    p.strength === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-blue-500/20 text-blue-400'
                }">${p.strength}</span>
            </div>
        </div>
    `).join('');
    
    lucide.createIcons();
}

// ==========================================
// ROUTINES
// ==========================================

function renderRoutines() {
    const container = document.getElementById('routinesList');
    
    if (AppState.routines.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-slate-400">
                <i data-lucide="layers" class="w-16 h-16 mx-auto mb-4 opacity-50"></i>
                <p class="text-lg mb-2">No routines yet</p>
                <p class="text-sm">Create a routine to stack habits together!</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }
    
    // Render routines when implemented
}

function createRoutine() {
    showToast('Routine builder coming soon!', 'info');
}

// ==========================================
// AI INSIGHTS
// ==========================================

function renderInsights() {
    renderPredictions();
    renderOptimalTimes();
}

function renderPredictions() {
    const container = document.getElementById('predictionsList');
    if (!container) return;
    
    if (AppState.habits.length === 0) {
        container.innerHTML = '<p class="text-slate-400 text-sm">No habits to analyze</p>';
        return;
    }
    
    container.innerHTML = AppState.habits.slice(0, 3).map(habit => {
        const last30 = [];
        const today = new Date();
        
        for (let i = 0; i < 30; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            last30.push(habit.completions[dateStr] ? 1 : 0);
        }
        
        const consistency = last30.reduce((a, b) => a + b, 0) / 30;
        const probability = Math.round(consistency * 100);
        
        return `
            <div style="padding: 1rem; background: rgba(71, 85, 105, 0.3); border-radius: 0.75rem;">
                <div class="flex items-center gap-3 mb-2">
                    <span class="text-2xl">${habit.icon}</span>
                    <span class="font-semibold">${habit.name}</span>
                </div>
                <div class="text-sm text-slate-400 mb-2">
                    ${probability}% chance of maintaining streak
                </div>
                <div style="height: 6px; background: rgba(71, 85, 105, 0.3); border-radius: 9999px; overflow: hidden;">
                    <div style="height: 100%; width: ${probability}%; background: linear-gradient(90deg, #22c55e, #10b981); border-radius: 9999px;"></div>
                </div>
            </div>
        `;
    }).join('');
}

function renderOptimalTimes() {
    const container = document.getElementById('optimalTimesList');
    if (!container) return;
    
    container.innerHTML = AppState.habits.slice(0, 3).map(habit => `
        <div style="padding: 1rem; background: rgba(71, 85, 105, 0.3); border-radius: 0.75rem;">
            <div class="flex items-center justify-between mb-2">
                <div class="flex items-center gap-3">
                    <span class="text-2xl">${habit.icon}</span>
                    <span class="font-semibold">${habit.name}</span>
                </div>
                <i data-lucide="clock" class="w-4 h-4 text-purple-400"></i>
            </div>
            <div class="text-sm text-slate-400">
                Best time: <span class="text-white font-semibold">${habit.time}</span>
            </div>
        </div>
    `).join('');
    
    lucide.createIcons();
}

async function generateAIInsights() {
    const btn = document.getElementById('generateBtn');
    const content = document.getElementById('aiInsightsContent');
    
    btn.disabled = true;
    btn.innerHTML = '<i data-lucide="loader" class="w-5 h-5 animate-spin"></i> Generating...';
    lucide.createIcons();
    
    // Simulate AI generation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const analytics = new HabitAnalytics(AppState.habits);
    const timeData = analytics.getCompletionByTimeOfDay();
    const patterns = analytics.findHabitPatterns();
    
    content.innerHTML = `
        <div class="space-y-4">
            <div class="text-left">
                <h4 class="font-bold text-lg mb-2">📊 Your Habit Profile</h4>
                <p class="text-slate-300 mb-4">Based on your ${AppState.habits.length} active habits and completion history:</p>
                
                <div class="space-y-3">
                    <div class="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                        <strong class="text-blue-400">Peak Performance:</strong> 
                        <span class="text-slate-300">You're most consistent with morning habits (${Object.values(timeData).find(t => t.label.includes('Morning'))?.completed || 0} completed today)</span>
                    </div>
                    
                    <div class="p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                        <strong class="text-green-400">Streak Master:</strong> 
                        <span class="text-slate-300">Your longest streak is ${Math.max(...AppState.habits.map(h => h.streak))} days! Keep the momentum going.</span>
                    </div>
                    
                    <div class="p-3 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                        <strong class="text-purple-400">Pattern Detected:</strong> 
                        <span class="text-slate-300">${patterns.length > 0 ? `${patterns[0].habits[0]} and ${patterns[0].habits[1]} are often completed together` : 'Building consistency across all habits'}</span>
                    </div>
                </div>
            </div>
            
            <div class="text-left">
                <h4 class="font-bold text-lg mb-2">💡 Personalized Recommendations</h4>
                <ol class="space-y-2 text-slate-300">
                    <li>1. Consider creating a morning routine stack with your most consistent habits</li>
                    <li>2. Set reminders 15 minutes before your usual completion time</li>
                    <li>3. Try reducing difficulty on habits below 50% completion rate</li>
                </ol>
            </div>
        </div>
    `;
    
    btn.disabled = false;
    btn.innerHTML = '<i data-lucide="sparkles" class="w-5 h-5"></i> Regenerate';
    lucide.createIcons();
}

/* ==========================================
   NEURO ENHANCED - Complete JavaScript
   Part 3: Modals, Templates & Utilities
   ========================================== */

// ==========================================
// MODAL FUNCTIONS
// ==========================================

function closeModal(event, modalId) {
    if (event && event.target.id !== modalId) return;
    document.getElementById(modalId).classList.add('hidden');
}

function showAddHabit() {
    document.getElementById('addHabitModal').classList.remove('hidden');
    resetHabitForm();
    lucide.createIcons();
}

function resetHabitForm() {
    document.getElementById('habitIcon').value = '🎯';
    document.getElementById('habitName').value = '';
    document.getElementById('habitCategory').value = 'health';
    document.getElementById('habitDuration').value = '30';
    document.getElementById('habitDifficulty').value = 'medium';
    document.getElementById('habitTime').value = '08:00';
    
    // Reset all day selectors to active
    document.querySelectorAll('.day-selector').forEach(btn => {
        btn.classList.add('active');
    });
}

function setupDaySelectors() {
    document.querySelectorAll('.day-selector').forEach(btn => {
        btn.addEventListener('click', function() {
            this.classList.toggle('active');
        });
    });
}

function saveHabit() {
    const icon = document.getElementById('habitIcon').value || '🎯';
    const name = document.getElementById('habitName').value.trim();
    const category = document.getElementById('habitCategory').value;
    const duration = parseInt(document.getElementById('habitDuration').value);
    const difficulty = document.getElementById('habitDifficulty').value;
    const time = document.getElementById('habitTime').value;
    
    if (!name) {
        showToast('Please enter a habit name', 'error');
        return;
    }
    
    const selectedDays = Array.from(document.querySelectorAll('.day-selector.active'))
        .map(btn => btn.dataset.day);
    
    const colors = [
        { start: "#3b82f6", end: "#06b6d4" },
        { start: "#8b5cf6", end: "#a855f7" },
        { start: "#ec4899", end: "#f472b6" },
        { start: "#10b981", end: "#059669" },
        { start: "#f59e0b", end: "#d97706" },
        { start: "#6366f1", end: "#8b5cf6" }
    ];
    
    const newHabit = {
        id: Date.now(),
        name,
        icon,
        category,
        duration,
        difficulty,
        time,
        days: selectedDays,
        color: colors[Math.floor(Math.random() * colors.length)],
        completions: {},
        streak: 0
    };
    
    AppState.habits.push(newHabit);
    saveHabits();
    
    closeModal(null, 'addHabitModal');
    renderHabits();
    updateStats();
    
    showToast(`${name} added successfully!`, 'success');
}

function editHabit(habitId) {
    const habit = AppState.habits.find(h => h.id === habitId);
    if (!habit) return;
    
    // Show options menu
    const menu = `
        <div style="position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 9999; display: flex; align-items: center; justify-content: center;" onclick="this.remove()">
            <div style="background: rgba(30, 41, 59, 0.95); backdrop-filter: blur(20px); border: 1px solid rgba(139, 92, 246, 0.3); border-radius: 1rem; padding: 1rem; min-width: 200px;" onclick="event.stopPropagation()">
                <button onclick="viewHabitDetails(${habitId}); this.closest('[style]').remove();" style="width: 100%; padding: 0.75rem; background: transparent; border: none; color: white; text-align: left; border-radius: 0.5rem; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; transition: background 0.2s;">
                    <i data-lucide="eye" style="width: 1rem; height: 1rem;"></i>
                    View Details
                </button>
                <button onclick="confirmDeleteHabit(${habitId}); this.closest('[style]').remove();" style="width: 100%; padding: 0.75rem; background: transparent; border: none; color: #ef4444; text-align: left; border-radius: 0.5rem; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; transition: background 0.2s;">
                    <i data-lucide="trash-2" style="width: 1rem; height: 1rem;"></i>
                    Delete
                </button>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', menu);
    lucide.createIcons();
}

function viewHabitDetails(habitId) {
    const habit = AppState.habits.find(h => h.id === habitId);
    if (!habit) return;
    
    const last30Days = [];
    const today = new Date();
    
    for (let i = 29; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        last30Days.push({
            date: date.toISOString().split('T')[0],
            completed: habit.completions[date.toISOString().split('T')[0]] || false
        });
    }
    
    const completedCount = last30Days.filter(d => d.completed).length;
    const completionRate = Math.round((completedCount / 30) * 100);
    
    const modal = `
        <div style="position: fixed; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(8px); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 1rem;" onclick="this.remove()">
            <div style="background: rgba(30, 41, 59, 0.95); backdrop-filter: blur(20px); border: 1px solid rgba(139, 92, 246, 0.3); border-radius: 1.5rem; max-width: 600px; width: 100%; max-height: 90vh; overflow-y: auto;" onclick="event.stopPropagation()">
                <div style="display: flex; align-items: center; justify-content: space-between; padding: 1.5rem; border-bottom: 1px solid rgba(71, 85, 105, 0.5);">
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <span style="font-size: 2rem;">${habit.icon}</span>
                        <h2 style="font-size: 1.5rem; font-weight: 700;">${habit.name}</h2>
                    </div>
                    <button onclick="this.closest('[style*=fixed]').remove()" style="padding: 0.5rem; background: transparent; border: none; color: #94a3b8; cursor: pointer; border-radius: 0.5rem;">
                        <i data-lucide="x" style="width: 1.5rem; height: 1.5rem;"></i>
                    </button>
                </div>
                
                <div style="padding: 1.5rem;">
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
                        <div style="background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.3); border-radius: 0.75rem; padding: 1rem;">
                            <div style="font-size: 0.875rem; color: #94a3b8; margin-bottom: 0.25rem;">Current Streak</div>
                            <div style="font-size: 2rem; font-weight: 700;">${habit.streak}</div>
                            <div style="font-size: 0.875rem; color: #94a3b8;">days</div>
                        </div>
                        <div style="background: rgba(34, 197, 94, 0.1); border: 1px solid rgba(34, 197, 94, 0.3); border-radius: 0.75rem; padding: 1rem;">
                            <div style="font-size: 0.875rem; color: #94a3b8; margin-bottom: 0.25rem;">30-Day Rate</div>
                            <div style="font-size: 2rem; font-weight: 700;">${completionRate}%</div>
                            <div style="font-size: 0.875rem; color: #94a3b8;">${completedCount}/30 completed</div>
                        </div>
                    </div>
                    
                    <h3 style="font-weight: 700; margin-bottom: 1rem;">Last 30 Days</h3>
                    <div style="display: grid; grid-template-columns: repeat(10, 1fr); gap: 0.5rem;">
                        ${last30Days.map(day => `
                            <div style="aspect-ratio: 1; border-radius: 0.5rem; background: ${day.completed ? `linear-gradient(135deg, ${habit.color.start}, ${habit.color.end})` : 'rgba(71, 85, 105, 0.3)'};" title="${day.date}"></div>
                        `).join('')}
                    </div>
                    
                    <div style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid rgba(71, 85, 105, 0.5);">
                        <h3 style="font-weight: 700; margin-bottom: 0.75rem;">Details</h3>
                        <div style="display: grid; gap: 0.5rem; color: #94a3b8; font-size: 0.875rem;">
                            <div>⏱️ Duration: <span style="color: white;">${habit.duration} minutes</span></div>
                            <div>🕐 Best time: <span style="color: white;">${habit.time}</span></div>
                            <div>📅 Days: <span style="color: white;">${habit.days.join(', ')}</span></div>
                            <div>🎯 Difficulty: <span style="color: white;">${habit.difficulty}</span></div>
                            <div>📂 Category: <span style="color: white;">${habit.category}</span></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modal);
    lucide.createIcons();
}

function confirmDeleteHabit(habitId) {
    const habit = AppState.habits.find(h => h.id === habitId);
    if (!habit) return;
    
    if (confirm(`Are you sure you want to delete "${habit.name}"? This action cannot be undone.`)) {
        AppState.habits = AppState.habits.filter(h => h.id !== habitId);
        saveHabits();
        renderHabits();
        updateStats();
        showToast(`${habit.name} deleted`, 'success');
    }
}

// ==========================================
// TEMPLATES
// ==========================================

function showTemplates() {
    document.getElementById('templatesModal').classList.remove('hidden');
    renderTemplates('all');
    lucide.createIcons();
}

function filterTemplates(category) {
    // Update active category
    document.querySelectorAll('.template-category').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTemplates(category);
}

function renderTemplates(category) {
    const container = document.getElementById('templatesList');
    
    let templates = [];
    if (category === 'all') {
        templates = [...HabitTemplates.health, ...HabitTemplates.productivity, ...HabitTemplates.mindfulness];
    } else {
        templates = HabitTemplates[category] || [];
    }
    
    container.innerHTML = templates.map(template => `
        <div class="template-card" onclick="addTemplateHabit(${JSON.stringify(template).replace(/"/g, '&quot;')})">
            <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-3">
                    <span style="font-size: 2rem;">${template.icon}</span>
                    <div>
                        <div style="font-weight: 700; font-size: 1.125rem;">${template.name}</div>
                        <div style="font-size: 0.875rem; color: #94a3b8;">${template.duration} min • ${template.difficulty}</div>
                    </div>
                </div>
                <i data-lucide="plus-circle" style="width: 1.5rem; height: 1.5rem; color: #a855f7;"></i>
            </div>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                ${template.days.map(day => `
                    <span style="padding: 0.25rem 0.5rem; background: rgba(168, 85, 247, 0.2); border-radius: 0.375rem; font-size: 0.75rem;">${day}</span>
                `).join('')}
            </div>
        </div>
    `).join('');
    
    lucide.createIcons();
}

function addTemplateHabit(template) {
    const newHabit = {
        id: Date.now(),
        name: template.name,
        icon: template.icon,
        category: template.category,
        duration: template.duration,
        difficulty: template.difficulty,
        time: template.time,
        days: template.days,
        color: template.color,
        completions: {},
        streak: 0
    };
    
    AppState.habits.push(newHabit);
    saveHabits();
    
    closeModal(null, 'templatesModal');
    renderHabits();
    updateStats();
    
    showToast(`${template.name} added!`, 'success');
}

// ==========================================
// NOTIFICATIONS
// ==========================================

function showNotifications() {
    document.getElementById('notificationModal').classList.remove('hidden');
    renderNotifications();
    lucide.createIcons();
}

function renderNotifications() {
    const container = document.getElementById('notificationsList');
    
    if (AppState.notifications.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-slate-400">
                <i data-lucide="bell-off" class="w-12 h-12 mx-auto mb-2 opacity-50"></i>
                <p>No notifications</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }
    
    container.innerHTML = AppState.notifications.map(notif => `
        <div style="padding: 1rem; background: rgba(71, 85, 105, 0.3); border-radius: 0.75rem;">
            <div style="display: flex; align-items: center; gap: 0.75rem;">
                <span style="font-size: 1.5rem;">${notif.icon}</span>
                <div style="flex: 1;">
                    <div style="font-weight: 600;">${notif.title}</div>
                    <div style="font-size: 0.875rem; color: #94a3b8; margin-top: 0.25rem;">${notif.message}</div>
                </div>
                <div style="font-size: 0.75rem; color: #64748b;">${notif.time}</div>
            </div>
        </div>
    `).join('');
}

// ==========================================
// PROFILE MENU
// ==========================================

function toggleProfileMenu() {
    const dropdown = document.getElementById('profileDropdown');
    dropdown.classList.toggle('hidden');
}

function showSettings() {
    showToast('Settings coming soon!', 'info');
    document.getElementById('profileDropdown').classList.add('hidden');
}

function exportData() {
    const data = {
        user: AppState.currentUser,
        habits: AppState.habits,
        exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neurohabit-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    showToast('Data exported successfully!', 'success');
    document.getElementById('profileDropdown').classList.add('hidden');
}

// ==========================================
// STORAGE
// ==========================================

function saveHabits() {
    try {
        localStorage.setItem('neurohabit_habits', JSON.stringify(AppState.habits));
        localStorage.setItem('neurohabit_user', JSON.stringify(AppState.currentUser));
    } catch (e) {
        console.error('Failed to save to localStorage:', e);
    }
}

function loadHabits() {
    try {
        const habits = localStorage.getItem('neurohabit_habits');
        const user = localStorage.getItem('neurohabit_user');
        
        if (habits) AppState.habits = JSON.parse(habits);
        if (user) AppState.currentUser = JSON.parse(user);
        
        return !!user;
    } catch (e) {
        console.error('Failed to load from localStorage:', e);
        return false;
    }
}

// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize lucide icons
    lucide.createIcons();
    
    // Check if user is logged in
    const hasUser = loadHabits();
    
    if (hasUser && AppState.currentUser) {
        document.getElementById('authScreen').classList.add('hidden');
        document.getElementById('mainApp').classList.remove('hidden');
        initializeApp();
    }
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.profile-menu')) {
            document.getElementById('profileDropdown').classList.add('hidden');
        }
    });
});

// ==========================================
// REMINDERS & NOTIFICATIONS
// ==========================================

function startReminderSystem() {
    // Check for habits due now
    function checkReminders() {
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const today = getCurrentDate();
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const currentDay = dayNames[now.getDay()];
        
        AppState.habits.forEach(habit => {
            if (habit.time === currentTime && habit.days.includes(currentDay) && !habit.completions[today]) {
                // Add notification
                AppState.notifications.unshift({
                    icon: habit.icon,
                    title: `Time for ${habit.name}!`,
                    message: `Complete your ${habit.duration} minute session`,
                    time: 'Just now'
                });
                
                // Update notification badge
                const badge = document.getElementById('notifBadge');
                badge.textContent = AppState.notifications.length;
                badge.classList.remove('hidden');
                
                // Show toast
                showToast(`⏰ Time for ${habit.name}!`, 'info');
            }
        });
    }
    
    // Check every minute
    setInterval(checkReminders, 60000);
}

// Start reminder system
setTimeout(startReminderSystem, 1000);

console.log('🧠 NeuroHabit Enhanced - Loaded Successfully!');