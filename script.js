document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('/api/data');
        if (response.ok) {
            const data = await response.json();
            if (data.coins !== undefined) localStorage.setItem('focusRoom_coins', data.coins);
            if (data.themes) localStorage.setItem('focusRoom_themes', JSON.stringify(data.themes));
            if (data.activeTheme) localStorage.setItem('focusRoom_active_theme', data.activeTheme);
            if (data.tasks) localStorage.setItem('focusRoom_tasks', JSON.stringify(data.tasks));
            if (data.focus_hours !== undefined)
                localStorage.setItem('focusRoom_focus_hours', data.focus_hours);
            if (data.habits) localStorage.setItem('focusRoom_habits', JSON.stringify(data.habits));
            if (data.notes)
                localStorage.setItem('focusRoom_notes_list', JSON.stringify(data.notes));
        }
    } catch (e) {
        console.error('Failed to fetch from backend', e);
    }

    const originalSetItem = localStorage.setItem;
    localStorage.setItem = function (key, value) {
        originalSetItem.apply(this, arguments);
        if (key === 'focusRoom_coins')
            fetch('/api/coins', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ coins: parseInt(value) }),
            }).catch(console.error);
        if (key === 'focusRoom_themes')
            fetch('/api/themes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ themes: JSON.parse(value) }),
            }).catch(console.error);
        if (key === 'focusRoom_active_theme')
            fetch('/api/themes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ activeTheme: value }),
            }).catch(console.error);
        if (key === 'focusRoom_tasks')
            fetch('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tasks: JSON.parse(value) }),
            }).catch(console.error);
        if (key === 'focusRoom_focus_hours')
            fetch('/api/focus-hours', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ focus_hours: parseFloat(value) }),
            }).catch(console.error);
        if (key === 'focusRoom_habits')
            fetch('/api/habits', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ habits: JSON.parse(value) }),
            }).catch(console.error);
        if (key === 'focusRoom_notes_list')
            fetch('/api/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ notes: JSON.parse(value) }),
            }).catch(console.error);
    };

    let coins = parseInt(localStorage.getItem('focusRoom_coins')) || 120;
    let unlockedThemes = JSON.parse(localStorage.getItem('focusRoom_themes')) || ['theme-default'];
    let activeTheme = localStorage.getItem('focusRoom_active_theme') || 'theme-default';

    document.body.className = activeTheme;
    updateCoinDisplay();

    const themesList = [
        { id: 'theme-default', name: 'Midnight Nebula', price: 0, colorClass: 'default' },
        { id: 'theme-gold', name: 'Golden Monarch', price: 200, colorClass: 'gold' },
        { id: 'theme-cyberpunk', name: 'Cyberpunk Neon', price: 350, colorClass: 'cyberpunk' },
        { id: 'theme-aurora', name: 'Forest Aurora', price: 500, colorClass: 'aurora' },
    ];

    function updateCoinDisplay() {
        const navCoinText = document.getElementById('nav-coin-count');
        if (navCoinText) {
            navCoinText.textContent = coins;
        }
        localStorage.setItem('focusRoom_coins', coins);
    }

    function renderShopItems() {
        const shopContainer = document.getElementById('shop-items-container');
        if (!shopContainer) return;

        shopContainer.innerHTML = '';
        themesList.forEach((theme) => {
            const isUnlocked = unlockedThemes.includes(theme.id);
            const isActive = activeTheme === theme.id;

            const shopItem = document.createElement('div');
            shopItem.className = 'shop-item';

            let btnHTML = '';
            if (isActive) {
                btnHTML = `<button class="shop-btn active">Active</button>`;
            } else if (isUnlocked) {
                btnHTML = `<button class="shop-btn owned" onclick="buyOrActivateTheme('${theme.id}')">Activate</button>`;
            } else {
                const canBuy = coins >= theme.price;
                btnHTML = `
                    <button class="shop-btn" ${!canBuy ? 'style="opacity: 0.5; cursor: not-allowed;"' : ''} onclick="buyOrActivateTheme('${theme.id}')">
                        <i class="fa-solid fa-coins"></i> ${theme.price}
                    </button>
                `;
            }

            shopItem.innerHTML = `
                <div class="shop-item-info">
                    <div class="shop-item-color ${theme.colorClass}"></div>
                    <span class="shop-item-name">${theme.name}</span>
                </div>
                ${btnHTML}
            `;
            shopContainer.appendChild(shopItem);
        });
    }

    // Purchase or activate theme triggers
    window.buyOrActivateTheme = (themeId) => {
        const theme = themesList.find((t) => t.id === themeId);
        if (!theme) return;

        const isUnlocked = unlockedThemes.includes(themeId);

        if (isUnlocked) {
            // Activate theme
            activeTheme = themeId;
            document.body.className = themeId;
            localStorage.setItem('focusRoom_active_theme', themeId);
        } else {
            if (coins >= theme.price) {
                coins -= theme.price;
                unlockedThemes.push(themeId);
                activeTheme = themeId;
                document.body.className = themeId;

                localStorage.setItem('focusRoom_themes', JSON.stringify(unlockedThemes));
                localStorage.setItem('focusRoom_active_theme', themeId);
                updateCoinDisplay();

                const coinBadge = document.getElementById('coin-badge');
                triggerCoinEffect({ clientX: window.innerWidth - 100, clientY: 50 }, -theme.price);
            }
        }
        renderShopItems();
    };

    function triggerCoinEffect(event, amount) {
        const container = document.getElementById('effects-overlay-container');
        if (!container) return;

        const x = event && event.clientX ? event.clientX : window.innerWidth / 2;
        const y = event && event.clientY ? event.clientY : window.innerHeight / 2;

        const text = document.createElement('div');
        text.style.position = 'absolute';
        text.style.left = `${x}px`;
        text.style.top = `${y - 20}px`;
        text.style.color = amount >= 0 ? '#ffb300' : '#ff4757';
        text.style.fontWeight = '800';
        text.style.fontSize = '1.35rem';
        text.style.pointerEvents = 'none';
        text.style.transform = 'translate(-50%, -50%)';
        text.style.transition = 'all 1.2s cubic-bezier(0.25, 1, 0.5, 1)';
        text.style.textShadow =
            amount >= 0 ? '0 0 10px rgba(255, 215, 0, 0.6)' : '0 0 10px rgba(255, 71, 87, 0.6)';
        text.textContent = amount >= 0 ? `+${amount} Coins! 🪙` : `${amount} Coins 🪙`;
        container.appendChild(text);

        setTimeout(() => {
            text.style.top = `${y - 90}px`;
            text.style.opacity = '0';
        }, 50);

        setTimeout(() => text.remove(), 1200);

        const coinsToSpawn = amount >= 0 ? 8 : 4;
        for (let i = 0; i < coinsToSpawn; i++) {
            const coin = document.createElement('div');
            coin.className = 'coin-particle';
            coin.innerHTML = '<i class="fa-solid fa-coins"></i>';
            coin.style.left = `${x}px`;
            coin.style.top = `${y}px`;

            const angle = Math.random() * Math.PI * 2;
            const velocity = amount >= 0 ? 50 + Math.random() * 80 : 30 + Math.random() * 50;
            const targetX = Math.cos(angle) * velocity;
            const targetY = Math.sin(angle) * velocity;

            coin.style.setProperty('--x', `${targetX}px`);
            coin.style.setProperty('--y', `${targetY}px`);

            container.appendChild(coin);
            setTimeout(() => coin.remove(), 1200);
        }
    }

    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebarClose = document.getElementById('sidebar-close');
    const sidebarItems = document.querySelectorAll('.sidebar-item:not(.logout-trigger)');
    const viewContents = document.querySelectorAll('.view-content');
    const viewTitle = document.getElementById('view-title');

    sidebarItems.forEach((item) => {
        item.addEventListener('click', (e) => {
            e.preventDefault();

            sidebarItems.forEach((nav) => nav.classList.remove('active'));
            viewContents.forEach((view) => view.classList.remove('active'));

            item.classList.add('active');
            const targetView = item.getAttribute('data-view');
            const activeViewElement = document.getElementById(`view-${targetView}`);

            if (activeViewElement) {
                activeViewElement.classList.add('active');

                const viewName = item.querySelector('span').textContent;
                viewTitle.textContent = targetView === 'home' ? 'Dashboard' : viewName;

                if (targetView === 'analytics') {
                    animateAnalyticsChart();
                } else if (targetView === 'home') {
                    animateHomeChart();
                }
            }

            sidebar.classList.remove('active');
        });
    });

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.add('active');
        });
    }

    if (sidebarClose) {
        sidebarClose.addEventListener('click', () => {
            sidebar.classList.remove('active');
        });
    }

    const homeTaskInput = document.getElementById('new-task');
    const homeAddTaskBtn = document.getElementById('add-task-btn');
    const homeTaskList = document.getElementById('task-list');

    const expTaskText = document.getElementById('exp-task-text');
    const expTaskPriority = document.getElementById('exp-task-priority');
    const expTaskTime = document.getElementById('exp-task-time');
    const expAddTaskBtn = document.getElementById('exp-add-task-btn');
    const expTaskList = document.getElementById('expanded-task-list');
    const filterTabs = document.querySelectorAll('.filter-tab');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');

    let currentFilter = 'all';

    let tasks = JSON.parse(localStorage.getItem('focusRoom_tasks')) || [
        {
            id: 1,
            text: 'Review Web Design Trends',
            priority: 'medium',
            time: '10:00',
            completed: true,
            locked: false,
        },
        {
            id: 2,
            text: 'Build HTML structure',
            priority: 'high',
            time: '11:30',
            completed: true,
            locked: false,
        },
        {
            id: 3,
            text: 'Implement JavaScript Logic',
            priority: 'high',
            time: '14:00',
            completed: false,
            locked: true,
        },
        {
            id: 4,
            text: 'Prepare presentation',
            priority: 'low',
            time: '17:00',
            completed: false,
            locked: false,
        },
    ];

    function renderTasks() {
        if (homeTaskList) {
            homeTaskList.innerHTML = '';
            tasks.slice(0, 4).forEach((task) => {
                const li = document.createElement('li');
                li.className = `task-item ${task.completed ? 'completed' : ''} ${task.locked ? 'locked' : ''}`;
                li.innerHTML = `
                    <div class="task-content">
                        <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask(${task.id}, event)">
                        <span class="task-text">${task.text}</span>
                    </div>
                    <div class="task-actions" style="display:flex; align-items:center; gap:0.2rem;">
                        ${
                            !task.completed
                                ? `
                        <button class="lock-btn ${task.locked ? 'locked' : ''}" onclick="toggleLockTask(${task.id})" title="${task.locked ? 'Unlock Task' : 'Lock Task under Deep Focus'}">
                            <i class="fa-solid ${task.locked ? 'fa-lock' : 'fa-lock-open'}"></i>
                        </button>`
                                : ''
                        }
                        <button class="delete-btn" onclick="deleteTask(${task.id})" aria-label="Delete Task"><i class="fa-solid fa-trash"></i></button>
                    </div>
                `;
                homeTaskList.appendChild(li);
            });
        }

        if (expTaskList) {
            expTaskList.innerHTML = '';

            // Filter tasks
            const filteredTasks = tasks.filter((task) => {
                if (currentFilter === 'active') return !task.completed;
                if (currentFilter === 'completed') return task.completed;
                return true;
            });

            if (filteredTasks.length === 0) {
                expTaskList.innerHTML = `<li class="task-item-expanded" style="justify-content: center; color: var(--text-secondary);">No tasks found.</li>`;
            } else {
                filteredTasks.forEach((task) => {
                    const li = document.createElement('li');
                    li.className = `task-item-expanded ${task.completed ? 'completed' : ''} ${task.locked ? 'locked' : ''}`;
                    li.innerHTML = `
                        <div class="task-content">
                            <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask(${task.id}, event)">
                            <div class="task-details">
                                <span class="task-text">${task.text}</span>
                                <div class="task-meta-info">
                                    <span class="priority-badge ${task.priority}">${task.priority}</span>
                                    ${task.time ? `<span class="due-time-badge"><i class="fa-solid fa-clock"></i> ${task.time}</span>` : ''}
                                    ${task.locked ? `<span class="priority-badge" style="background:rgba(255,20,147,0.15); color:var(--accent-2); border:1px solid rgba(255,20,147,0.25);"><i class="fa-solid fa-lock"></i> LOCKED</span>` : ''}
                                </div>
                            </div>
                        </div>
                        <div class="task-actions" style="display:flex; align-items:center; gap:0.2rem;">
                            ${
                                !task.completed
                                    ? `
                            <button class="lock-btn ${task.locked ? 'locked' : ''}" onclick="toggleLockTask(${task.id})" title="${task.locked ? 'Unlock Task' : 'Lock Task under Deep Focus'}">
                                <i class="fa-solid ${task.locked ? 'fa-lock' : 'fa-lock-open'}"></i>
                            </button>`
                                    : ''
                            }
                            <button class="delete-btn" onclick="deleteTask(${task.id})" aria-label="Delete Task"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    `;
                    expTaskList.appendChild(li);
                });
            }
        }

        saveTasks();
        updateScoreStats();
        updateExpandedPlannerStats();
        updateAnalyticsKPIs();
        renderShopItems();
    }

    window.toggleTask = (id, event) => {
        tasks = tasks.map((t) => {
            if (t.id === id) {
                const wasCompleted = t.completed;
                const nextCompleted = !t.completed;

                // Case 1: Task is being marked complete (unchecked -> checked)
                if (nextCompleted && !wasCompleted) {
                    let award = 20;
                    if (t.priority === 'low') award = 10;
                    if (t.priority === 'high') award = 40;

                    if (t.locked) {
                        award *= 2;
                    }

                    coins += award;
                    updateCoinDisplay();
                    triggerCoinEffect(event, award);

                    // Remember exactly how many coins were awarded for THIS completion,
                    // so unchecking later refunds the exact same amount (no drift, no
                    // double counting even if priority/locked state changes afterwards).
                    return { ...t, completed: nextCompleted, locked: false, awardedCoins: award };
                }

                // Case 2: Task is being unmarked (checked -> unchecked)
                if (!nextCompleted && wasCompleted) {
                    const refund = t.awardedCoins || 0;

                    if (refund > 0) {
                        coins = Math.max(0, coins - refund);
                        updateCoinDisplay();
                        triggerCoinEffect(event, -refund);
                    }

                    return { ...t, completed: nextCompleted, awardedCoins: 0 };
                }

                return { ...t, completed: nextCompleted };
            }
            return t;
        });
        renderTasks();
    };

    window.toggleLockTask = (id) => {
        tasks = tasks.map((t) => {
            if (t.id === id) {
                if (t.completed) return t;
                return { ...t, locked: !t.locked };
            }
            return t;
        });
        renderTasks();
    };

    window.deleteTask = (id) => {
        const task = tasks.find((t) => t.id === id);
        if (task && task.locked) {
            alert(
                '🔒 Escapeless Mode Active! This task is locked under Deep Focus and cannot be deleted. Focus and complete it to earn Double Coins!',
            );
            return;
        }

        tasks = tasks.filter((t) => t.id !== id);
        renderTasks();
    };

    function saveTasks() {
        localStorage.setItem('focusRoom_tasks', JSON.stringify(tasks));
    }

    function addHomeTask() {
        if (homeTaskInput) {
            const text = homeTaskInput.value.trim();
            if (text) {
                tasks.unshift({
                    id: Date.now(),
                    text,
                    priority: 'medium',
                    time: '',
                    completed: false,
                    locked: false,
                });
                homeTaskInput.value = '';
                renderTasks();
            }
        }
    }

    // Add tasks from Expanded Page
    function addExpandedTask() {
        if (expTaskText) {
            const text = expTaskText.value.trim();
            const priority = expTaskPriority.value;
            const time = expTaskTime.value;

            if (text) {
                tasks.unshift({
                    id: Date.now(),
                    text,
                    priority,
                    time,
                    completed: false,
                    locked: false,
                });
                expTaskText.value = '';
                expTaskTime.value = '';
                renderTasks();
            }
        }
    }

    // Bind event listeners for tasks
    if (homeAddTaskBtn) homeAddTaskBtn.addEventListener('click', addHomeTask);
    if (homeTaskInput) {
        homeTaskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addHomeTask();
        });
    }

    if (expAddTaskBtn) expAddTaskBtn.addEventListener('click', addExpandedTask);
    if (expTaskText) {
        expTaskText.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addExpandedTask();
        });
    }

    filterTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            filterTabs.forEach((t) => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilter = tab.getAttribute('data-filter');
            renderTasks();
        });
    });

    if (clearCompletedBtn) {
        clearCompletedBtn.addEventListener('click', () => {
            tasks = tasks.filter((t) => !t.completed);
            renderTasks();
        });
    }

    function updateExpandedPlannerStats() {
        const totalVal = document.getElementById('exp-total-tasks');
        const completedVal = document.getElementById('exp-completed-tasks');
        const rateVal = document.getElementById('exp-rate-tasks');
        const progressFill = document.getElementById('exp-progress-fill');

        const totalCount = tasks.length;
        const completedCount = tasks.filter((t) => t.completed).length;
        const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

        if (totalVal) totalVal.textContent = totalCount;
        if (completedVal) completedVal.textContent = completedCount;
        if (rateVal) rateVal.textContent = `${completionRate}%`;
        if (progressFill) progressFill.style.width = `${completionRate}%`;
    }

    const timeDisplay = document.getElementById('time');
    const startBtn = document.getElementById('start-timer');
    const resetBtn = document.getElementById('reset-timer');
    const circle = document.querySelector('.progress-ring__circle');

    let radius, circumference;
    if (circle) {
        radius = circle.r.baseVal.value;
        circumference = radius * 2 * Math.PI;
        circle.style.strokeDasharray = `${circumference} ${circumference}`;
        circle.style.strokeDashoffset = 0;
    }

    let totalTime = 25 * 60;
    let timeLeft = totalTime;
    let timerInterval = null;
    let isRunning = false;

    function updateTimerDisplay() {
        if (!timeDisplay) return;
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        if (circle) {
            const offset = circumference - (timeLeft / totalTime) * circumference;
            circle.style.strokeDashoffset = offset;
        }
    }

    function startTimer() {
        if (!startBtn) return;

        // Once running, the button does nothing — no pause/stop is possible.
        // The only way the timer ends is by naturally reaching 00:00.
        if (isRunning) return;

        isRunning = true;
        startBtn.disabled = true;
        startBtn.textContent = 'Focus In Progress…';
        startBtn.classList.add('timer-locked');
        if (resetBtn) {
            resetBtn.disabled = true;
            resetBtn.classList.add('timer-locked');
        }

        timerInterval = setInterval(() => {
            if (timeLeft > 0) {
                timeLeft--;
                updateTimerDisplay();
            } else {
                clearInterval(timerInterval);
                isRunning = false;

                // Session fully completed (25:00 reached zero) — award coins
                // automatically. No button click required from the user.
                logFocusSession();

                if (Notification.permission === 'granted') {
                    new Notification('Focus session complete! Time for a break.');
                } else {
                    alert('Focus session complete! Take a break.');
                }

                resetTimer();
            }
        }, 1000);
    }

    function resetTimer() {
        // Safety: reset is only ever allowed when the timer is NOT running
        // (i.e. after a session completes, or before one has started).
        // While isRunning is true, this function is never reachable from the UI
        // because resetBtn is disabled.
        if (isRunning) return;

        clearInterval(timerInterval);
        isRunning = false;
        timeLeft = totalTime;

        if (startBtn) {
            startBtn.disabled = false;
            startBtn.textContent = 'Start Focus';
            startBtn.classList.remove('timer-locked');
        }
        if (resetBtn) {
            resetBtn.disabled = false;
            resetBtn.classList.remove('timer-locked');
        }

        updateTimerDisplay();
    }

    if (startBtn) startBtn.addEventListener('click', startTimer);
    if (resetBtn) resetBtn.addEventListener('click', resetTimer);

    if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
        Notification.requestPermission();
    }

    let focusMinutesThisWeek = parseFloat(localStorage.getItem('focusRoom_focus_hours')) || 12.5;

    function logFocusSession() {
        focusMinutesThisWeek += 25 / 60;
        localStorage.setItem('focusRoom_focus_hours', focusMinutesThisWeek.toFixed(1));

        coins += 15;
        updateCoinDisplay();
        triggerCoinEffect({ clientX: window.innerWidth / 2, clientY: window.innerHeight / 2 }, 15);

        updateScoreStats();
        updateAnalyticsKPIs();
    }

    const habitNameInput = document.getElementById('habit-name');
    const habitCategoryInput = document.getElementById('habit-category');
    const habitTargetInput = document.getElementById('habit-target');
    const addHabitBtn = document.getElementById('add-habit-btn');
    const habitsList = document.getElementById('habits-list');

    const activeHabitsCount = document.getElementById('active-habits-count');
    const bestStreakCount = document.getElementById('best-streak-count');
    const habitsTodayCount = document.getElementById('habits-today-count');
    const dateTodayLabel = document.getElementById('date-today-label');

    let habits = JSON.parse(localStorage.getItem('focusRoom_habits')) || [
        {
            id: 1,
            name: 'Drink 3L Water',
            category: 'health',
            target: 7,
            history: [true, true, false, true, false, false, false],
        },
        {
            id: 2,
            name: 'Daily Meditation',
            category: 'mind',
            target: 5,
            history: [true, true, true, true, true, false, false],
        },
        {
            id: 3,
            name: 'Study Coding',
            category: 'work',
            target: 5,
            history: [false, true, true, false, true, true, false],
        },
    ];

    if (dateTodayLabel) {
        const options = { weekday: 'short', month: 'short', day: 'numeric' };
        dateTodayLabel.textContent = new Date().toLocaleDateString('en-US', options);
    }

    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    function renderHabits() {
        if (!habitsList) return;
        habitsList.innerHTML = '';

        const todayIdx = (new Date().getDay() + 6) % 7; // Mon index=0, Sun index=6

        habits.forEach((habit) => {
            const card = document.createElement('div');
            card.className = 'habit-item-card';
            card.setAttribute('data-category', habit.category);

            const streak = calculateHabitStreak(habit.history);

            let weekGridHTML = '';
            for (let i = 0; i < 7; i++) {
                const checked = habit.history[i];
                weekGridHTML += `
                    <div class="week-day-col">
                        <span class="day-label">${dayNames[i]}</span>
                        <button class="day-circle ${checked ? 'completed' : ''}" 
                                onclick="toggleHabitDay(${habit.id}, ${i}, event)" 
                                aria-label="Toggle ${dayNames[i]}">
                            <i class="fa-solid fa-check"></i>
                        </button>
                    </div>
                `;
            }

            card.innerHTML = `
                <div class="habit-item-header">
                    <div class="habit-info-group">
                        <div class="habit-icon">
                            ${getHabitIcon(habit.category)}
                        </div>
                        <div class="habit-details">
                            <h4>${habit.name}</h4>
                            <span class="habit-streak-label">
                                <i class="fa-solid fa-fire"></i> ${streak} Day Streak
                            </span>
                        </div>
                    </div>
                    <button class="delete-btn" onclick="deleteHabit(${habit.id})" aria-label="Delete Habit"><i class="fa-solid fa-trash"></i></button>
                </div>
                <div class="week-grid">
                    ${weekGridHTML}
                </div>
            `;
            habitsList.appendChild(card);
        });

        saveHabits();
        updateHabitsSummary();
        updateAnalyticsKPIs();
    }

    // Toggle habit checkbox with credit award (+10 Coins!)
    window.toggleHabitDay = (habitId, dayIndex, event) => {
        habits = habits.map((h) => {
            if (h.id === habitId) {
                const newHistory = [...h.history];
                const wasChecked = newHistory[dayIndex];
                newHistory[dayIndex] = !newHistory[dayIndex];

                if (newHistory[dayIndex] && !wasChecked) {
                    coins += 10;
                    updateCoinDisplay();
                    triggerCoinEffect(event, 10);
                }

                return { ...h, history: newHistory };
            }
            return h;
        });
        renderHabits();
    };

    // Delete habit
    window.deleteHabit = (habitId) => {
        habits = habits.filter((h) => h.id !== habitId);
        renderHabits();
    };

    // Streaks calculation logic
    function calculateHabitStreak(history) {
        const todayIdx = (new Date().getDay() + 6) % 7; // Mon index=0, Sun index=6
        let streak = 0;

        // Loop backward from today
        for (let i = todayIdx; i >= 0; i--) {
            if (history[i]) {
                streak++;
            } else {
                break;
            }
        }
        return streak;
    }

    // Habits Category Icons mapping
    function getHabitIcon(category) {
        switch (category) {
            case 'health':
                return '<i class="fa-solid fa-dumbbell"></i>';
            case 'mind':
                return '<i class="fa-solid fa-spa"></i>';
            case 'work':
                return '<i class="fa-solid fa-briefcase"></i>';
            case 'routine':
                return '<i class="fa-solid fa-clock"></i>';
            default:
                return '<i class="fa-solid fa-circle-check"></i>';
        }
    }

    function saveHabits() {
        localStorage.setItem('focusRoom_habits', JSON.stringify(habits));
    }

    function addHabit() {
        if (!habitNameInput) return;
        const name = habitNameInput.value.trim();
        const category = habitCategoryInput.value;
        const target = parseInt(habitTargetInput.value);

        if (name) {
            habits.push({
                id: Date.now(),
                name,
                category,
                target,
                history: [false, false, false, false, false, false, false],
            });
            habitNameInput.value = '';
            renderHabits();
        }
    }

    if (addHabitBtn) addHabitBtn.addEventListener('click', addHabit);

    function updateHabitsSummary() {
        if (!activeHabitsCount) return;

        const activeCount = habits.length;
        activeHabitsCount.textContent = activeCount;

        let bestStreak = 0;
        habits.forEach((h) => {
            const streak = calculateHabitStreak(h.history);
            if (streak > bestStreak) bestStreak = streak;
        });
        bestStreakCount.textContent = `${bestStreak} Days`;

        const todayIdx = (new Date().getDay() + 6) % 7;
        const completedToday = habits.filter((h) => h.history[todayIdx]).length;
        habitsTodayCount.textContent = `${completedToday}/${activeCount}`;
    }

    const notesSidebarList = document.getElementById('notes-list-sidebar');
    const noteEditorTitle = document.getElementById('note-editor-title');
    const noteEditorCategory = document.getElementById('note-editor-category');
    const noteEditorBody = document.getElementById('note-editor-body');
    const deleteNoteBtn = document.getElementById('delete-note-btn');
    const addNewNoteBtn = document.getElementById('add-new-note-btn');
    const noteEditorStatus = document.getElementById('note-editor-status');

    let notes = JSON.parse(localStorage.getItem('focusRoom_notes_list')) || [
        {
            id: 1,
            title: 'Project Research Notes',
            body: 'Researching visual elements for FocusRoom dashboard. The dashboard will feature custom glassmorphic styling, responsive side nav drawer, and full front-end SPA logic.',
            category: 'work',
            date: '2026-05-18',
        },
        {
            id: 2,
            title: 'Weekly Goals',
            body: '1. Meditate 15m daily\n2. Complete JavaScript capstone project\n3. Walk 10k steps every evening',
            category: 'personal',
            date: '2026-05-17',
        },
        {
            id: 3,
            title: 'App Expansion Ideas',
            body: 'Idea 1: Habit consistency widgets.\nIdea 2: Integrations for Spotify playlists.\nIdea 3: Full background sound generator.',
            category: 'ideas',
            date: '2026-05-15',
        },
    ];

    let activeNoteId = notes[0] ? notes[0].id : null;
    let noteSaveTimeout;

    function renderNotes() {
        if (!notesSidebarList) return;
        notesSidebarList.innerHTML = '';

        notes.forEach((note) => {
            const li = document.createElement('li');
            li.className = `note-sidebar-item ${note.id === activeNoteId ? 'active' : ''}`;
            li.setAttribute('onclick', `selectNote(${note.id})`);

            const snippet = note.body ? note.body : 'Empty note...';

            li.innerHTML = `
                <div class="note-sidebar-item-header">
                    <h4>${note.title ? note.title : 'Untitled Note'}</h4>
                    <span class="note-badge ${note.category}">${note.category}</span>
                </div>
                <p>${snippet}</p>
                <span class="note-date">${note.date}</span>
            `;
            notesSidebarList.appendChild(li);
        });

        saveNotesToLocalStorage();
    }

    window.selectNote = (noteId) => {
        activeNoteId = noteId;
        const note = notes.find((n) => n.id === noteId);
        if (note) {
            if (noteEditorTitle) noteEditorTitle.value = note.title;
            if (noteEditorCategory) noteEditorCategory.value = note.category;
            if (noteEditorBody) noteEditorBody.value = note.body;
        }

        renderNotes();
    };

    function addNewNote() {
        const today = new Date().toISOString().split('T')[0];
        const newNote = {
            id: Date.now(),
            title: 'Untitled Note',
            body: '',
            category: 'personal',
            date: today,
        };
        notes.unshift(newNote);
        activeNoteId = newNote.id;

        selectNote(newNote.id);
    }

    if (addNewNoteBtn) addNewNoteBtn.addEventListener('click', addNewNote);

    function deleteActiveNote() {
        if (!activeNoteId) return;
        notes = notes.filter((n) => n.id !== activeNoteId);
        activeNoteId = notes[0] ? notes[0].id : null;

        if (activeNoteId) {
            selectNote(activeNoteId);
        } else {
            if (noteEditorTitle) noteEditorTitle.value = '';
            if (noteEditorCategory) noteEditorCategory.value = 'personal';
            if (noteEditorBody) noteEditorBody.value = '';
            renderNotes();
        }
    }

    if (deleteNoteBtn) deleteNoteBtn.addEventListener('click', deleteActiveNote);

    function autoSaveActiveNote() {
        if (!activeNoteId) return;

        if (noteEditorStatus) noteEditorStatus.textContent = 'Saving...';
        clearTimeout(noteSaveTimeout);

        noteSaveTimeout = setTimeout(() => {
            notes = notes.map((note) => {
                if (note.id === activeNoteId) {
                    return {
                        ...note,
                        title: noteEditorTitle ? noteEditorTitle.value : note.title,
                        category: noteEditorCategory ? noteEditorCategory.value : note.category,
                        body: noteEditorBody ? noteEditorBody.value : note.body,
                    };
                }
                return note;
            });

            saveNotesToLocalStorage();

            const activeItem = document.querySelector('.note-sidebar-item.active');
            if (activeItem) {
                const titleHeading = activeItem.querySelector('h4');
                const textSnippet = activeItem.querySelector('p');
                const categoryBadge = activeItem.querySelector('.note-badge');

                if (titleHeading)
                    titleHeading.textContent = noteEditorTitle
                        ? noteEditorTitle.value || 'Untitled Note'
                        : '';
                if (textSnippet)
                    textSnippet.textContent = noteEditorBody
                        ? noteEditorBody.value || 'Empty note...'
                        : '';
                if (categoryBadge && noteEditorCategory) {
                    categoryBadge.textContent = noteEditorCategory.value;
                    categoryBadge.className = `note-badge ${noteEditorCategory.value}`;
                }
            }

            if (noteEditorStatus) noteEditorStatus.textContent = 'Saved!';
            setTimeout(() => {
                if (noteEditorStatus)
                    noteEditorStatus.textContent = 'All changes saved automatically';
            }, 1500);
        }, 1000);
    }

    if (noteEditorTitle) noteEditorTitle.addEventListener('input', autoSaveActiveNote);
    if (noteEditorCategory) noteEditorCategory.addEventListener('change', autoSaveActiveNote);
    if (noteEditorBody) noteEditorBody.addEventListener('input', autoSaveActiveNote);

    function saveNotesToLocalStorage() {
        localStorage.setItem('focusRoom_notes_list', JSON.stringify(notes));
    }

    function updateAnalyticsKPIs() {
        const kpiFocusTime = document.getElementById('analytic-focus-time');
        const kpiTasksDone = document.getElementById('analytic-tasks-done');
        const kpiHabitConsistency = document.getElementById('analytic-habit-consistency');

        if (kpiFocusTime) kpiFocusTime.textContent = `${focusMinutesThisWeek.toFixed(1)} hrs`;

        const completedTasksCount = tasks.filter((t) => t.completed).length;
        if (kpiTasksDone) kpiTasksDone.textContent = completedTasksCount;

        if (kpiHabitConsistency) {
            let totalDaysChecked = 0;
            let possibleDaysChecked = habits.length * 7;

            habits.forEach((h) => {
                h.history.forEach((day) => {
                    if (day) totalDaysChecked++;
                });
            });

            const consistencyRatio =
                possibleDaysChecked > 0
                    ? Math.round((totalDaysChecked / possibleDaysChecked) * 100)
                    : 0;
            kpiHabitConsistency.textContent = `${consistencyRatio}%`;
        }
    }

    function animateAnalyticsChart() {
        const bars = document.querySelectorAll('.chart-bar-fill');
        bars.forEach((bar) => {
            setTimeout(() => {
                const percentage =
                    bar.parentElement.getAttribute('data-height') || bar.style.height;
                bar.style.height = percentage;
            }, 100);
        });
    }

    function animateHomeChart() {
        setTimeout(() => {
            const bars = document.querySelectorAll('.bar');
            bars.forEach((bar) => {
                const targetHeight = bar.style.getPropertyValue('--target-height');
                const fill = bar.querySelector('.bar-fill');
                if (fill) fill.style.height = targetHeight;
            });
        }, 100);
    }

    const warningQuotes = [
        '"The difference between ordinary and extraordinary is that little extra." — Unknown',
        '"Don\'t stop when you are tired. Stop when you are done. Lock your active tasks!" — Unknown',
        '"Amateurs sit and wait for inspiration, the rest of us just get up and go to work." — Stephen King',
        '"Your limitation—it\'s only your imagination. Push through the 75% limit!" — Unknown',
        '"It does not matter how slowly you go as long as you do not stop." — Confucius',
    ];

    const bravoQuotes = [
        '"Your talent determines what you can do. Your motivation determines how much you are willing to do. Your attitude determines how well you do it." — Lou Holtz',
        '"Success is walking from failure to failure with no loss of enthusiasm." — Winston Churchill',
        '"Courage is resistance to fear, mastery of fear, not absence of fear." — Mark Twain',
        '"Only those who dare to fail greatly can ever achieve greatly." — Robert F. Kennedy',
        '"Excellent focus! Wisdom is not a product of schooling but of the lifelong attempt to acquire it." — Albert Einstein',
    ];

    function updateScoreStats() {
        const tasksDoneElement = document.querySelector('.score-stats .stat:nth-child(1) strong');
        const focusHoursElement = document.querySelector('.score-stats .stat:nth-child(2) strong');
        const scoreValueElement = document.querySelector('.score-value');
        const homeWeeklyScore = document.getElementById('home-weekly-score');
        const homeScoreEvaluation = document.getElementById('home-score-evaluation');
        const statusPanel = document.getElementById('dashboard-status-panel');

        if (focusHoursElement) focusHoursElement.textContent = focusMinutesThisWeek.toFixed(1);

        const completedTasksCount = tasks.filter((t) => t.completed).length;
        if (tasksDoneElement) tasksDoneElement.textContent = completedTasksCount;

        const taskRatio = tasks.length > 0 ? (completedTasksCount / tasks.length) * 100 : 100;

        let checkedDays = 0;
        let totalDays = habits.length * 7;
        habits.forEach((h) => {
            h.history.forEach((day) => {
                if (day) checkedDays++;
            });
        });
        const habitRatio = totalDays > 0 ? (checkedDays / totalDays) * 100 : 100;

        const score = Math.round((taskRatio + habitRatio) / 2);

        if (scoreValueElement) scoreValueElement.innerHTML = `${score}<span>%</span>`;
        if (homeWeeklyScore) homeWeeklyScore.innerHTML = `${score}<span>%</span>`;

        let evaluation = 'Excellent';
        if (score >= 85) {
            evaluation = 'Excellent';
        } else if (score >= 75) {
            evaluation = 'Target Met';
        } else if (score >= 50) {
            evaluation = 'Warning Mode';
        } else {
            evaluation = 'Critically Low';
        }
        if (homeScoreEvaluation) homeScoreEvaluation.textContent = evaluation;

        handleDailyLoyaltyBonus(score);

        if (statusPanel) {
            statusPanel.innerHTML = '';

            if (score < 75) {
                // RENDER WARNING ACCOUNTABILITY BANNER
                const randomWarningQuote =
                    warningQuotes[Math.floor((score + tasks.length) % warningQuotes.length)];

                const warningDiv = document.createElement('div');
                warningDiv.className = 'warning-banner';
                warningDiv.innerHTML = `
                    <i class="fa-solid fa-triangle-exclamation warning-icon"></i>
                    <div class="banner-content">
                        <h3>⚠️ Accountability Warning! (Below 75%)</h3>
                        <p>Your weekly score is at <strong>${score}%</strong>, which is below your target performance of <strong>75%</strong>! Focus and complete your active planner tasks and habits to unlock normal mode.</p>
                        <div class="quote">${randomWarningQuote}</div>
                    </div>
                `;
                statusPanel.appendChild(warningDiv);
            } else {
                const randomBravoQuote =
                    bravoQuotes[Math.floor((score + habits.length) % bravoQuotes.length)];

                const bravoDiv = document.createElement('div');
                bravoDiv.className = 'bravo-banner';
                bravoDiv.innerHTML = `
                    <i class="fa-solid fa-award bravo-icon"></i>
                    <div class="banner-content">
                        <h3>🏆 Bravo Achiever! Performance Target Met!</h3>
                        <p>Incredible effort! Your weekly score is at <strong>${score}%</strong>. You are successfully maintaining your focus above the <strong>75%</strong> threshold! Daily credit bonus has been unlocked.</p>
                        <div class="quote">${randomBravoQuote}</div>
                    </div>
                `;
                statusPanel.appendChild(bravoDiv);
            }
        }
    }

    function handleDailyLoyaltyBonus(score) {
        if (score < 75) return;

        const todayDate = new Date().toDateString();
        const lastBonusDate = localStorage.getItem('focusRoom_last_bonus_date');

        if (lastBonusDate !== todayDate) {
            coins += 15;
            updateCoinDisplay();
            localStorage.setItem('focusRoom_last_bonus_date', todayDate);

            setTimeout(() => {
                const badge = document.getElementById('coin-badge');
                if (badge) {
                    const rect = badge.getBoundingClientRect();
                    triggerCoinEffect({ clientX: rect.left + 30, clientY: rect.top + 20 }, 15);
                    alert(
                        '🏆 Daily Bravo Bonus Unlocked! You earned +15 gold credits for keeping your weekly focus score above 75%. Keep it up!',
                    );
                }
            }, 1000);
        }
    }

    const logoutTrigger = document.getElementById('nav-logout');
    const logoutModal = document.getElementById('logout-modal');
    const logoutCancelBtn = document.getElementById('logout-cancel-btn');
    const logoutConfirmBtn = document.getElementById('logout-confirm-btn');
    const logoutSpinner = document.getElementById('logout-spinner');

    if (logoutTrigger && logoutModal) {
        logoutTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            logoutModal.classList.add('active');
        });
    }

    if (logoutCancelBtn && logoutModal) {
        logoutCancelBtn.addEventListener('click', () => {
            logoutModal.classList.remove('active');
        });
    }

    if (logoutConfirmBtn && logoutModal) {
        logoutConfirmBtn.addEventListener('click', () => {
            if (logoutSpinner) logoutSpinner.classList.add('active');

            setTimeout(() => {
                localStorage.removeItem('focusRoom_tasks');
                localStorage.removeItem('focusRoom_habits');
                localStorage.removeItem('focusRoom_notes_list');
                localStorage.removeItem('focusRoom_focus_hours');
                localStorage.removeItem('focusRoom_coins');
                localStorage.removeItem('focusRoom_themes');
                localStorage.removeItem('focusRoom_active_theme');
                localStorage.removeItem('focusRoom_last_bonus_date');

                if (logoutSpinner) logoutSpinner.classList.remove('active');
                logoutModal.classList.remove('active');

                window.location.reload();
            }, 1800);
        });
    }

    renderTasks();
    renderHabits();
    renderShopItems();

    if (notes.length > 0) {
        selectNote(notes[0].id);
    } else {
        renderNotes();
    }

    updateTimerDisplay();
    updateScoreStats();

    animateHomeChart();

    const aiToggle = document.getElementById('ai-chat-toggle');
    const aiWidget = document.getElementById('ai-chat-widget');
    const aiClose = document.getElementById('ai-chat-close');
    const aiForm = document.getElementById('ai-chat-form');
    const aiInput = document.getElementById('ai-chat-input');
    const aiMessages = document.getElementById('ai-chat-messages');
    const aiPdfUpload = document.getElementById('ai-pdf-upload');

    function appendMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `ai-message ${sender}`;
        msgDiv.textContent = text;
        aiMessages.appendChild(msgDiv);
        aiMessages.scrollTop = aiMessages.scrollHeight;
    }

    if (aiToggle && aiWidget && aiClose) {
        aiToggle.addEventListener('click', () => {
            aiWidget.classList.remove('hidden');
        });
        aiClose.addEventListener('click', () => {
            aiWidget.classList.add('hidden');
        });
    }

    if (aiForm) {
        aiForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const text = aiInput.value.trim();
            if (!text) return;

            appendMessage(text, 'user');
            aiInput.value = '';

            try {
                const response = await fetch('/api/ai/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        message: text,
                        context: 'User is using FocusRoom Study Dashboard.',
                    }),
                });
                const data = await response.json();
                if (data.success) {
                    appendMessage(data.reply, 'bot');
                } else {
                    appendMessage('Error: Could not get AI response.', 'system');
                }
            } catch (err) {
                appendMessage('Network error.', 'system');
            }
        });
    }

    if (aiPdfUpload) {
        aiPdfUpload.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            appendMessage(`Uploading & Scanning PDF: ${file.name}...`, 'system');
            const formData = new FormData();
            formData.append('document', file);
            formData.append('taskType', 'summarize');

            try {
                const response = await fetch('/api/ai/upload', {
                    method: 'POST',
                    body: formData,
                });
                const data = await response.json();
                if (data.success) {
                    appendMessage('PDF Scan Complete! Summary:', 'system');
                    appendMessage(data.reply, 'bot');
                } else {
                    appendMessage('Error scanning PDF.', 'system');
                }
            } catch (err) {
                appendMessage('Upload error.', 'system');
            }
            aiPdfUpload.value = '';
        });
    }
});
