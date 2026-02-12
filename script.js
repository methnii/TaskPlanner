// ==========================================
// PROFESSIONAL SEMESTER PLANNER - JAVASCRIPT
// Mobile-First with Enhanced Performance
// ==========================================

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyCPDkoQUDe60eUlBNxTM-ZX54GVfoCx8O4",
  authDomain: "ourplanner-7602d.firebaseapp.com",
  projectId: "ourplanner-7602d",
  storageBucket: "ourplanner-7602d.firebasestorage.app",
  messagingSenderId: "69351509417",
  appId: "1:69351509417:web:7356d5cd5a5923e8ee08b8"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// ==========================================
// DOM ELEMENTS
// ==========================================
const elements = {
  form: document.getElementById("taskForm"),
  taskList: document.getElementById("taskList"),
  weeklyTasksList: document.getElementById("weeklyTasks"),
  calendarTasksList: document.getElementById("calendarTasks"),
  title: document.getElementById("title"),
  date: document.getElementById("date"),
  person: document.getElementById("person"),
  currentDateDisplay: document.getElementById("currentDateDisplay"),
  calendarDaysEl: document.getElementById("calendarDays"),
  monthDisplay: document.getElementById("monthDisplay"),
  prevMonthBtn: document.getElementById("prevMonthBtn"),
  nextMonthBtn: document.getElementById("nextMonthBtn"),
  prevWeekBtn: document.getElementById("prevWeekBtn"),
  nextWeekBtn: document.getElementById("nextWeekBtn"),
  weekTitle: document.getElementById("weekTitle"),
  weekRangeDisplay: document.getElementById("weekRangeDisplay"),
  weekDateRow: document.getElementById("weekDateRow"),
  weekTasksRow: document.getElementById("weekTasksRow"),
  tasksScheduledDates: document.getElementById("tasksScheduledDates"),
  toastContainer: document.getElementById("toastContainer"),
  liveNotification: document.getElementById("liveNotification"),
  liveNotificationText: document.getElementById("liveNotificationText"),
  loadingOverlay: document.getElementById("loadingOverlay")
};

// ==========================================
// STATE MANAGEMENT
// ==========================================
const state = {
  currentMonth: 1, // 0 = Jan, 1 = Feb (default February)
  currentYear: 2026,
  tasksByDate: {},
  currentWeekOffset: 0, // 0 = Week 1 (Feb 9-15)
  weekStartDate: new Date(2026, 1, 9), // Feb 9, 2026
  isMobile: window.innerWidth < 768,
  isTouch: ('ontouchstart' in window) || (navigator.maxTouchPoints > 0)
};

// ==========================================
// UTILITY FUNCTIONS
// ==========================================
const utils = {
  // Format date for display
  formatDate: (date) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  },
  
  // Get today's date string (YYYY-MM-DD)
  getTodayString: () => {
    return new Date().toISOString().split('T')[0];
  },
  
  // Debounce function for performance
  debounce: (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },
  
  // Check if device is mobile
  updateDeviceType: () => {
    state.isMobile = window.innerWidth < 768;
  }
};

// ==========================================
// INITIALIZATION
// ==========================================
const init = {
  // Set current date in header
  setCurrentDate: () => {
    const today = new Date();
    elements.currentDateDisplay.textContent = utils.formatDate(today);
    elements.currentDateDisplay.setAttribute('datetime', today.toISOString());
  },
  
  // Set default form date
  setDefaultFormDate: () => {
    if (elements.date) {
      elements.date.value = utils.getTodayString();
    }
  },
  
  // Hide loading overlay
  hideLoading: () => {
    setTimeout(() => {
      if (elements.loadingOverlay) {
        elements.loadingOverlay.classList.add('hidden');
      }
    }, 500);
  },
  
  // Initialize on page load
  onLoad: () => {
    init.setCurrentDate();
    init.setDefaultFormDate();
    calendar.render(state.currentMonth, state.currentYear);
    week.renderTable(state.currentWeekOffset);
    
    // Hide loading after slight delay for smooth experience
    init.hideLoading();
  }
};

// ==========================================
// NOTIFICATION SYSTEM
// ==========================================
const notifications = {
  // Show toast notification (center screen)
  showToast: (message, icon = 'fa-info-circle', duration = 3500) => {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <i class="fas ${icon}" aria-hidden="true"></i>
      <span>${message}</span>
    `;
    
    elements.toastContainer.appendChild(toast);
    
    // Auto-remove after duration
    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  },
  
  // Show live notification (hover - desktop only)
  showLive: (element, message, icon = 'fa-info-circle', color = '#ffb6c1') => {
    // Only show on desktop with mouse
    if (state.isMobile || state.isTouch) return;
    
    const rect = element.getBoundingClientRect();
    const notification = elements.liveNotification;
    
    notification.removeAttribute('hidden');
    notification.style.display = 'block';
    notification.style.left = `${rect.left + (rect.width / 2) - 160}px`;
    notification.style.top = `${rect.top - 100}px`;
    notification.style.borderLeft = `5px solid ${color}`;
    
    const iconEl = notification.querySelector('i');
    iconEl.style.color = color;
    iconEl.className = `fas ${icon}`;
    
    elements.liveNotificationText.innerHTML = message;
  },
  
  // Hide live notification
  hideLive: () => {
    if (elements.liveNotification) {
      elements.liveNotification.style.display = 'none';
      elements.liveNotification.setAttribute('hidden', '');
    }
  }
};

// ==========================================
// TASK MANAGEMENT
// ==========================================
const tasks = {
  // Add new task
  add: async (e) => {
    e.preventDefault();
    
    let selectedPerson = elements.person.value.trim();
    const taskTitle = elements.title.value.trim();
    const taskDate = elements.date.value;
    
    // Normalize person name
    if (selectedPerson.toLowerCase() === "methni") {
      selectedPerson = "Methni";
    } else if (selectedPerson.toLowerCase() === "pawara") {
      selectedPerson = "Pawara";
    }
    
    try {
      await db.collection("tasks").add({
        title: taskTitle,
        date: taskDate,
        person: selectedPerson,
        completed: false,
        createdAt: new Date()
      });
      
      // Reset form
      elements.form.reset();
      elements.date.value = utils.getTodayString();
      elements.person.value = "Methni";
      
      notifications.showToast('✅ Task added successfully!', 'fa-check-circle');
    } catch (error) {
      console.error("Error adding task:", error);
      notifications.showToast('❌ Error adding task', 'fa-exclamation-circle');
    }
  },
  
  // Toggle task completion
  toggleCompletion: (id, completedStatus) => {
    db.collection("tasks").doc(id).update({
      completed: completedStatus
    }).then(() => {
      notifications.showToast(
        completedStatus ? '✅ Task completed!' : '🔄 Task reopened',
        completedStatus ? 'fa-check-circle' : 'fa-undo-alt',
        2500
      );
    }).catch(err => {
      console.error("Error updating task:", err);
      notifications.showToast('❌ Error updating task', 'fa-exclamation-circle');
    });
  },
  
  // Delete task
  delete: (id) => {
    if (confirm("Delete this task?")) {
      db.collection("tasks").doc(id).delete()
        .then(() => {
          notifications.showToast('🗑️ Task deleted', 'fa-trash-alt', 2500);
        })
        .catch(err => {
          console.error("Delete error:", err);
          notifications.showToast('❌ Error deleting task', 'fa-exclamation-circle');
        });
    }
  },
  
  // Render single task in "All Tasks" list
  renderSingle: (id, task) => {
    const li = document.createElement("li");
    li.setAttribute('role', 'listitem');
    
    const taskContent = document.createElement("div");
    taskContent.className = "task-content";
    
    // Checkbox
    const checkbox = document.createElement("div");
    checkbox.className = `task-checkbox ${task.completed ? 'checked' : ''}`;
    checkbox.innerHTML = task.completed ? '<i class="fas fa-check"></i>' : '';
    checkbox.setAttribute('data-id', id);
    checkbox.setAttribute('role', 'checkbox');
    checkbox.setAttribute('aria-checked', task.completed);
    checkbox.setAttribute('tabindex', '0');
    checkbox.addEventListener('click', (e) => {
      e.stopPropagation();
      tasks.toggleCompletion(id, !task.completed);
    });
    // Keyboard support
    checkbox.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        tasks.toggleCompletion(id, !task.completed);
      }
    });
    
    // Task info
    const infoDiv = document.createElement("div");
    infoDiv.className = "task-info";
    
    const titleSpan = document.createElement("span");
    titleSpan.className = `task-title ${task.completed ? 'completed' : ''}`;
    titleSpan.textContent = task.title;
    
    const metaSpan = document.createElement("span");
    metaSpan.className = "task-meta";
    metaSpan.innerHTML = `<i class="far fa-calendar-alt" aria-hidden="true"></i> ${task.date}`;
    
    const personBadge = document.createElement("span");
    personBadge.className = "task-person-badge";
    
    // Set person badge color
    if (task.person && task.person.toLowerCase() === "pawara") {
      personBadge.classList.add('pawara');
      personBadge.innerHTML = '<i class="fas fa-heart" aria-hidden="true"></i> Pawara';
    } else {
      personBadge.classList.add('methni');
      personBadge.innerHTML = '<i class="fas fa-user" aria-hidden="true"></i> Methni';
    }
    
    infoDiv.appendChild(titleSpan);
    infoDiv.appendChild(metaSpan);
    infoDiv.appendChild(personBadge);
    
    taskContent.appendChild(checkbox);
    taskContent.appendChild(infoDiv);
    
    // Delete button
    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.innerHTML = '<i class="fas fa-trash-alt"></i>';
    delBtn.setAttribute('aria-label', 'Delete task');
    delBtn.onclick = (e) => {
      e.stopPropagation();
      tasks.delete(id);
    };
    
    li.appendChild(taskContent);
    li.appendChild(delBtn);
    elements.taskList.appendChild(li);
  },
  
  // Render Methni tasks (next 7 days)
  renderMethni: (tasksArray) => {
    elements.weeklyTasksList.innerHTML = "";
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Filter Methni tasks for next 7 days
    const next7Days = tasksArray
      .filter(task => {
        if (!task.date || task.completed || task.person !== "Methni") return false;
        const taskDate = new Date(task.date + 'T00:00:00');
        return taskDate >= today;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .filter(task => {
        const taskDate = new Date(task.date + 'T00:00:00');
        const diffDays = (taskDate - today) / (1000 * 60 * 60 * 24);
        return diffDays >= 0 && diffDays <= 6;
      })
      .slice(0, 8);
    
    if (next7Days.length === 0) {
      const li = document.createElement("li");
      li.textContent = "✨ No Methni tasks in the next 7 days";
      li.classList.add("empty-message");
      elements.weeklyTasksList.appendChild(li);
      return;
    }
    
    next7Days.forEach(task => {
      const li = document.createElement("li");
      li.setAttribute('role', 'listitem');
      
      li.innerHTML = `
        <span style="display: flex; gap: 0.7rem; align-items: baseline; flex-wrap: wrap; width: 100%;">
          <span style="font-weight: 600; background: rgba(255,215,215,0.5); padding: 0.25rem 0.7rem; border-radius: 30px; font-size: var(--font-size-xs); color: #b34747;">${task.date}</span>
          <span style="font-weight: 700; font-size: var(--font-size-sm); color: #4a5568; flex: 1; min-width: 0; word-break: break-word;">${task.title}</span>
          <span style="font-size: var(--font-size-xs); background: rgba(255, 220, 225, 0.9); color: #b34747; padding: 0.25rem 0.7rem; border-radius: 30px; font-weight: 600; white-space: nowrap;">
            <i class="fas fa-user" style="color: #b34747;" aria-hidden="true"></i> Methni
          </span>
        </span>
      `;
      elements.weeklyTasksList.appendChild(li);
    });
  },
  
  // Render all Pawara tasks
  renderPawara: (tasksArray) => {
    elements.calendarTasksList.innerHTML = "";
    
    // Filter Pawara tasks
    const pawaraTasks = tasksArray
      .filter(task => task.person === "Pawara" && !task.completed)
      .sort((a, b) => new Date(a.date) - new Date(b.date));
    
    const completedPawaraTasks = tasksArray
      .filter(task => task.person === "Pawara" && task.completed)
      .sort((a, b) => new Date(a.date) - new Date(b.date));
    
    if (pawaraTasks.length === 0 && completedPawaraTasks.length === 0) {
      const li = document.createElement("li");
      li.textContent = "💙 No Pawara tasks";
      li.classList.add("empty-message");
      elements.calendarTasksList.appendChild(li);
      return;
    }
    
    // Group by date
    const tasksByDate = {};
    pawaraTasks.forEach(task => {
      if (!tasksByDate[task.date]) tasksByDate[task.date] = [];
      tasksByDate[task.date].push(task);
    });
    
    // Render incomplete tasks
    Object.keys(tasksByDate).sort().forEach(date => {
      // Date header
      const dateHeader = document.createElement("li");
      dateHeader.setAttribute('role', 'listitem');
      dateHeader.style.cssText = `
        background: rgba(200, 235, 240, 0.5);
        border: 1px solid rgba(200, 235, 240, 0.8);
        border-radius: 30px;
        padding: 0.4rem 1rem;
        margin-top: 0.5rem;
        margin-bottom: 0.25rem;
        font-weight: 700;
        color: #2c7a7b;
        justify-content: center;
        font-size: var(--font-size-xs);
      `;
      dateHeader.innerHTML = `<i class="far fa-calendar-alt" aria-hidden="true"></i> ${date}`;
      elements.calendarTasksList.appendChild(dateHeader);
      
      // Tasks
      tasksByDate[date].forEach(task => {
        const li = document.createElement("li");
        li.setAttribute('role', 'listitem');
        li.innerHTML = `
          <span style="display: flex; gap: 0.7rem; align-items: baseline; width: 100%;">
            <span style="font-weight: 700; color: #2c7a7b; font-size: var(--font-size-sm); flex: 1; min-width: 0; word-break: break-word;">💙 ${task.title}</span>
            <span style="font-size: var(--font-size-xs); background: rgba(200,235,240,0.9); color: #2c7a7b; padding: 0.25rem 0.7rem; border-radius: 30px; font-weight: 600; white-space: nowrap;">
              Pawara
            </span>
          </span>
        `;
        elements.calendarTasksList.appendChild(li);
      });
    });
    
    // Render completed tasks
    if (completedPawaraTasks.length > 0) {
      const divider = document.createElement("li");
      divider.setAttribute('role', 'listitem');
      divider.style.cssText = `
        background: transparent;
        border: none;
        padding: 0.6rem 0 0.3rem 0;
        font-size: var(--font-size-xs);
        color: #718096;
        justify-content: center;
        margin-top: 0.6rem;
      `;
      divider.innerHTML = `<i class="fas fa-check-circle" style="color: #68d391;" aria-hidden="true"></i> Completed (${completedPawaraTasks.length})`;
      elements.calendarTasksList.appendChild(divider);
      
      // Group completed by date
      const completedByDate = {};
      completedPawaraTasks.forEach(task => {
        if (!completedByDate[task.date]) completedByDate[task.date] = [];
        completedByDate[task.date].push(task);
      });
      
      Object.keys(completedByDate).sort().slice(0, 5).forEach(date => {
        completedByDate[date].forEach(task => {
          const li = document.createElement("li");
          li.setAttribute('role', 'listitem');
          li.style.opacity = "0.65";
          li.innerHTML = `
            <span style="display: flex; gap: 0.7rem; align-items: baseline; width: 100%;">
              <span style="font-weight: 600; text-decoration: line-through; color: #a0aec0; font-size: var(--font-size-sm); flex: 1; min-width: 0; word-break: break-word;">💙 ${task.title}</span>
              <span style="font-size: var(--font-size-xs); background: rgba(200,235,240,0.5); color: #2c7a7b; padding: 0.25rem 0.7rem; border-radius: 30px; font-weight: 600; white-space: nowrap;">
                ${task.date}
              </span>
            </span>
          `;
          elements.calendarTasksList.appendChild(li);
        });
      });
    }
  }
};

// ==========================================
// CALENDAR RENDERING
// ==========================================
const calendar = {
  monthNames: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  
  // Render calendar
  render: (month, year) => {
    state.currentMonth = month;
    state.currentYear = year;
    
    elements.calendarDaysEl.innerHTML = "";
    
    elements.monthDisplay.innerHTML = `
      <i class="fas fa-calendar-alt" aria-hidden="true"></i>
      <span>${calendar.monthNames[month]} ${year}</span>
    `;
    
    const firstDay = new Date(year, month, 1).getDay();
    const startOffset = firstDay === 0 ? 6 : firstDay - 1;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const today = new Date();
    const todayYear = today.getFullYear();
    const todayMonth = today.getMonth();
    const todayDate = today.getDate();
    
    // Empty cells
    for (let i = 0; i < startOffset; i++) {
      const emptyDay = document.createElement("div");
      emptyDay.className = "calendar-day empty";
      emptyDay.setAttribute('aria-hidden', 'true');
      elements.calendarDaysEl.appendChild(emptyDay);
    }
    
    // Days
    for (let d = 1; d <= daysInMonth; d++) {
      const dayDiv = document.createElement("div");
      dayDiv.className = "calendar-day";
      dayDiv.setAttribute('role', 'button');
      dayDiv.setAttribute('tabindex', '0');
      dayDiv.setAttribute('aria-label', `${calendar.monthNames[month]} ${d}, ${year}`);
      
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      
      const tasksForDate = state.tasksByDate[dateStr] || [];
      const incompleteTasks = tasksForDate.filter(t => !t.completed);
      
      // Apply task status colors
      if (incompleteTasks.length > 0) {
        const methniCount = incompleteTasks.filter(t => t.person === "Methni").length;
        const pawaraCount = incompleteTasks.filter(t => t.person === "Pawara").length;
        
        if (methniCount > 0 && pawaraCount > 0) {
          dayDiv.classList.add("has-task-both");
        } else if (methniCount > 0) {
          dayDiv.classList.add("has-task-methni");
        } else if (pawaraCount > 0) {
          dayDiv.classList.add("has-task-pawara");
        }
      }
      
      // Highlight today
      if (year === todayYear && month === todayMonth && d === todayDate) {
        dayDiv.classList.add("today");
      }
      
      dayDiv.textContent = d;
      
      // Event listeners
      calendar.addDayListeners(dayDiv, dateStr, d, month, year, incompleteTasks);
      
      elements.calendarDaysEl.appendChild(dayDiv);
    }
    
    calendar.updateScheduledDates();
  },
  
  // Add event listeners to calendar day
  addDayListeners: (dayDiv, dateStr, day, month, year, incompleteTasks) => {
    // Mouse hover (desktop)
    if (!state.isTouch) {
      dayDiv.addEventListener('mouseenter', (e) => {
        calendar.showDayTooltip(e.target, dateStr, day, month, year, incompleteTasks);
      });
      
      dayDiv.addEventListener('mouseleave', () => {
        notifications.hideLive();
      });
    }
    
    // Click/tap
    dayDiv.addEventListener('click', () => {
      calendar.handleDayClick(dateStr, day, month, year);
    });
    
    // Keyboard support
    dayDiv.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        calendar.handleDayClick(dateStr, day, month, year);
      }
    });
  },
  
  // Show tooltip for calendar day
  showDayTooltip: (element, dateStr, day, month, year, incompleteTasks) => {
    const tasksForDate = state.tasksByDate[dateStr] || [];
    const completedTasks = tasksForDate.filter(t => t.completed);
    
    let message = '';
    let icon = 'fa-calendar';
    let color = '#e2e8f0';
    
    const methniTasks = incompleteTasks.filter(t => t.person === "Methni");
    const pawaraTasks = incompleteTasks.filter(t => t.person === "Pawara");
    
    if (incompleteTasks.length > 0) {
      message = `<strong style="font-size: 1rem; color: #4a5568;">📅 ${calendar.monthNames[month]} ${day}, ${year}</strong><br>`;
      message += `<span style="color: #b34747; font-weight: 600;">📋 ${incompleteTasks.length} incomplete task${incompleteTasks.length !== 1 ? 's' : ''}</span><br><br>`;
      
      if (methniTasks.length > 0) {
        message += `<span style="color: #b34747; font-weight: 600;">👤 Methni: ${methniTasks.length}</span><br>`;
        methniTasks.slice(0, 3).forEach(task => {
          message += `<span style="margin-left: 1rem; color: #b34747; font-size: 0.85rem;">• ${task.title}</span><br>`;
        });
        if (methniTasks.length > 3) message += `<span style="margin-left: 1rem; color: #b34747; font-size: 0.85rem;">...and ${methniTasks.length - 3} more</span><br>`;
        message += `<br>`;
      }
      
      if (pawaraTasks.length > 0) {
        message += `<span style="color: #2c7a7b; font-weight: 600;">💙 Pawara: ${pawaraTasks.length}</span><br>`;
        pawaraTasks.slice(0, 3).forEach(task => {
          message += `<span style="margin-left: 1rem; color: #2c7a7b; font-size: 0.85rem;">• ${task.title}</span><br>`;
        });
        if (pawaraTasks.length > 3) message += `<span style="margin-left: 1rem; color: #2c7a7b; font-size: 0.85rem;">...and ${pawaraTasks.length - 3} more</span><br>`;
      }
      
      icon = 'fa-calendar-check';
      color = (methniTasks.length > 0 && pawaraTasks.length > 0) ? '#e0b3c5' : (methniTasks.length > 0 ? '#ffccd5' : '#b3e0e0');
    } else if (completedTasks.length > 0) {
      message = `<strong style="font-size: 1rem; color: #4a5568;">📅 ${calendar.monthNames[month]} ${day}, ${year}</strong><br>`;
      message += `<span style="color: #2f855a; font-weight: 600;">✅ ${completedTasks.length} completed task${completedTasks.length !== 1 ? 's' : ''}</span>`;
      icon = 'fa-check-circle';
      color = '#c6f6d5';
    } else {
      message = `<strong style="font-size: 1rem; color: #4a5568;">📅 ${calendar.monthNames[month]} ${day}, ${year}</strong><br>`;
      message += `<span style="color: #718096;">No tasks scheduled</span>`;
    }
    
    notifications.showLive(element, message, icon, color);
  },
  
  // Handle day click
  handleDayClick: (dateStr, day, month, year) => {
    const tasksForDate = state.tasksByDate[dateStr] || [];
    const incompleteTasks = tasksForDate.filter(t => !t.completed);
    const completedTasks = tasksForDate.filter(t => t.completed);
    
    let message = '';
    let icon = 'fa-calendar-check';
    
    if (incompleteTasks.length > 0) {
      message = `📅 ${calendar.monthNames[month]} ${day}, ${year} • ${incompleteTasks.length} task${incompleteTasks.length !== 1 ? 's' : ''}`;
      
      if (incompleteTasks.length <= 2) {
        const titles = incompleteTasks.map(t => t.title).join(', ');
        message += `: ${titles}`;
      }
      
      const hasPawara = incompleteTasks.some(t => t.person === 'Pawara');
      const hasMethni = incompleteTasks.some(t => t.person === 'Methni');
      icon = (hasPawara && hasMethni) ? 'fa-heart' : (hasPawara ? 'fa-heart' : 'fa-user');
      
    } else if (completedTasks.length > 0) {
      message = `✅ ${calendar.monthNames[month]} ${day}, ${year} • ${completedTasks.length} completed`;
      icon = 'fa-check-circle';
    } else {
      message = `📅 ${calendar.monthNames[month]} ${day}, ${year} • No tasks`;
      icon = 'fa-calendar';
    }
    
    notifications.showToast(message, icon, 3000);
  },
  
  // Update scheduled dates display
  updateScheduledDates: () => {
    if (!elements.tasksScheduledDates) return;
    
    const datesWithTasks = [];
    const daysInMonth = new Date(state.currentYear, state.currentMonth + 1, 0).getDate();
    
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${state.currentYear}-${String(state.currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const tasksForDate = state.tasksByDate[dateStr] || [];
      const incompleteTasks = tasksForDate.filter(t => !t.completed);
      
      if (incompleteTasks.length > 0) {
        datesWithTasks.push(d);
      }
    }
    
    elements.tasksScheduledDates.textContent = datesWithTasks.length > 0 ? datesWithTasks.join(', ') : 'None';
  }
};

// ==========================================
// WEEK VIEW RENDERING
// ==========================================
const week = {
  monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  
  // Render week table
  renderTable: (weekOffset) => {
    const weekNumber = weekOffset + 1;
    elements.weekTitle.textContent = `Week ${weekNumber} Days`;
    
    const startDate = new Date(state.weekStartDate);
    startDate.setDate(state.weekStartDate.getDate() + (weekOffset * 7));
    
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      weekDates.push(date);
    }
    
    // Update range display
    const firstDate = weekDates[0];
    const lastDate = weekDates[6];
    elements.weekRangeDisplay.textContent = `${week.monthNamesShort[firstDate.getMonth()]} ${firstDate.getDate()} - ${week.monthNamesShort[lastDate.getMonth()]} ${lastDate.getDate()}`;
    
    // Render date row
    elements.weekDateRow.innerHTML = '';
    weekDates.forEach(date => {
      const td = document.createElement('td');
      td.className = 'week-date-cell';
      td.textContent = `${week.monthNamesShort[date.getMonth()]} ${date.getDate()}`;
      elements.weekDateRow.appendChild(td);
    });
    
    // Render tasks row
    elements.weekTasksRow.innerHTML = '';
    weekDates.forEach(date => {
      const td = document.createElement('td');
      td.style.cssText = 'text-align: center; vertical-align: middle; padding: 0.8rem 0.3rem;';
      
      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const tasksForDate = state.tasksByDate[dateStr] || [];
      const incompleteTasks = tasksForDate.filter(t => !t.completed);
      
      const container = document.createElement('div');
      container.style.cssText = 'display: flex; flex-direction: column; align-items: center; gap: 0.5rem;';
      
      // Task count
      const statusSpan = document.createElement('span');
      statusSpan.className = 'week-task-status';
      
      if (incompleteTasks.length === 0) {
        statusSpan.textContent = 'O tasks';
      } else {
        statusSpan.textContent = `${incompleteTasks.length} task${incompleteTasks.length > 1 ? 's' : ''}`;
        statusSpan.classList.add('has-tasks');
        if (incompleteTasks.length === 1) statusSpan.textContent = 'I task';
      }
      
      container.appendChild(statusSpan);
      
      // Task descriptions (first 3)
      if (incompleteTasks.length > 0) {
        const descriptionsContainer = document.createElement('div');
        descriptionsContainer.style.cssText = 'display: flex; flex-direction: column; align-items: center; gap: 0.3rem; margin-top: 0.3rem; width: 100%;';
        
        const methniTasks = incompleteTasks.filter(t => t.person === "Methni");
        const pawaraTasks = incompleteTasks.filter(t => t.person === "Pawara");
        const allTasksSorted = [...methniTasks, ...pawaraTasks].slice(0, 3);
        
        allTasksSorted.forEach(task => {
          const taskDesc = document.createElement('span');
          const isPawara = task.person === "Pawara";
          
          taskDesc.style.cssText = `
            background: ${isPawara ? 'rgba(200, 235, 240, 0.9)' : 'rgba(255, 220, 225, 0.9)'};
            color: ${isPawara ? '#2c7a7b' : '#b34747'};
            padding: 0.25rem 0.6rem;
            border-radius: 30px;
            font-size: var(--font-size-xs);
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            gap: 0.3rem;
            margin: 0.1rem 0;
            box-shadow: 0 1px 3px rgba(0,0,0,0.05);
            cursor: pointer;
            transition: transform 0.15s ease;
            max-width: 100%;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          `;
          
          taskDesc.innerHTML = `${isPawara ? '💙' : '👤'} ${task.title}`;
          taskDesc.title = task.title; // Full title on hover
          
          taskDesc.addEventListener('click', () => {
            calendar.handleDayClick(dateStr, date.getDate(), date.getMonth(), date.getFullYear());
          });
          
          descriptionsContainer.appendChild(taskDesc);
        });
        
        // Show "and X more" if needed
        if (incompleteTasks.length > 3) {
          const moreSpan = document.createElement('span');
          moreSpan.style.cssText = 'font-size: var(--font-size-xs); color: #718096; font-style: italic; margin-top: 0.2rem;';
          moreSpan.textContent = `+${incompleteTasks.length - 3} more`;
          descriptionsContainer.appendChild(moreSpan);
        }
        
        container.appendChild(descriptionsContainer);
      }
      
      td.appendChild(container);
      elements.weekTasksRow.appendChild(td);
    });
  }
};

// ==========================================
// FIREBASE REALTIME LISTENER
// ==========================================
const setupFirebaseListener = () => {
  db.collection("tasks")
    .orderBy("createdAt", "desc")
    .onSnapshot((snapshot) => {
      // Clear lists
      elements.taskList.innerHTML = "";
      elements.weeklyTasksList.innerHTML = "";
      elements.calendarTasksList.innerHTML = "";
      
      const allTasks = [];
      state.tasksByDate = {};
      
      snapshot.forEach((doc) => {
        const taskData = { id: doc.id, ...doc.data() };
        allTasks.push(taskData);
        
        if (taskData.date) {
          if (!state.tasksByDate[taskData.date]) {
            state.tasksByDate[taskData.date] = [];
          }
          state.tasksByDate[taskData.date].push(taskData);
        }
        
        tasks.renderSingle(doc.id, taskData);
      });
      
      // Update all views
      calendar.render(state.currentMonth, state.currentYear);
      week.renderTable(state.currentWeekOffset);
      tasks.renderMethni(allTasks);
      tasks.renderPawara(allTasks);
      calendar.updateScheduledDates();
    }, (error) => {
      console.error("Error listening to tasks:", error);
      notifications.showToast('❌ Error loading tasks', 'fa-exclamation-circle');
    });
};

// ==========================================
// EVENT LISTENERS
// ==========================================
const setupEventListeners = () => {
  // Form submission
  elements.form.addEventListener("submit", tasks.add);
  
  // Month navigation
  elements.prevMonthBtn.addEventListener("click", () => {
    if (state.currentMonth === 0) {
      state.currentMonth = 11;
      state.currentYear--;
    } else {
      state.currentMonth--;
    }
    calendar.render(state.currentMonth, state.currentYear);
  });
  
  elements.nextMonthBtn.addEventListener("click", () => {
    if (state.currentMonth === 11) {
      state.currentMonth = 0;
      state.currentYear++;
    } else {
      state.currentMonth++;
    }
    calendar.render(state.currentMonth, state.currentYear);
  });
  
  // Week navigation
  elements.prevWeekBtn.addEventListener("click", () => {
    if (state.currentWeekOffset > 0) {
      state.currentWeekOffset--;
      week.renderTable(state.currentWeekOffset);
      notifications.showToast(`◀️ ${elements.weekTitle.textContent}`, 'fa-calendar-week', 2000);
    }
  });
  
  elements.nextWeekBtn.addEventListener("click", () => {
    state.currentWeekOffset++;
    week.renderTable(state.currentWeekOffset);
    notifications.showToast(`▶️ ${elements.weekTitle.textContent}`, 'fa-calendar-week', 2000);
  });
  
  // Window resize handler
  window.addEventListener('resize', utils.debounce(() => {
    utils.updateDeviceType();
  }, 250));
};

// ==========================================
// GLOBAL FUNCTIONS (for inline event handlers)
// ==========================================
window.toggleTaskCompletion = tasks.toggleCompletion;
window.deleteTask = tasks.delete;

// ==========================================
// INITIALIZE APP
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  init.onLoad();
  setupEventListeners();
  setupFirebaseListener();
});