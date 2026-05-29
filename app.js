/* ==========================================================================
   Payal's Cute Career Planner & DSA Hub Application Script (Apple Animations)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================================================
  // STATE MANAGEMENT & LOCAL STORAGE
  // ==========================================================================
  
  const formatDateString = (dateObj) => {
    const yyyy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const dd = String(dateObj.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  let selectedDateStr = formatDateString(new Date());
  let currentCalendarMonth = new Date().getMonth();
  let currentCalendarYear = new Date().getFullYear();
  let userName = 'Payal';
  let soundEnabled = true;
  
  const STORAGE_KEYS = {
    PLANNER: 'payal_planner_data_v2',
    DSA: 'payal_dsa_data_v2',
    JOBS: 'payal_jobs_data_v2',
    INTERN: 'payal_intern_goals_v2',
    LIT: 'payal_lit_reviews_v2',
    MANUSCRIPT: 'payal_manuscript_pipeline_v2',
    USERNAME: 'payal_app_username',
    SOUND: 'payal_sound_enabled'
  };

  let plannerData = {};
  let dsaData = {};
  let jobsData = [];
  let internGoals = [];
  let litReviews = [];
  let manuscriptPipeline = {
    abstract: false,
    introduction: false,
    literature: false,
    methodology: false,
    experiments: false,
    writing: false,
    submission: false
  };

  const createEmptyDay = () => {
    const schedule = {};
    for (let h = 6; h <= 21; h++) {
      const timeStr = `${h.toString().padStart(2, '0')}.00`;
      schedule[timeStr] = { text: '', color: 'default' };
    }
    return {
      schedule: schedule,
      scribbles: '',
      todos: []
    };
  };

  const loadAppState = () => {
    try {
      userName = localStorage.getItem(STORAGE_KEYS.USERNAME) || 'Payal';
      soundEnabled = (localStorage.getItem(STORAGE_KEYS.SOUND) !== 'false');
      
      plannerData = JSON.parse(localStorage.getItem(STORAGE_KEYS.PLANNER)) || {};
      dsaData = JSON.parse(localStorage.getItem(STORAGE_KEYS.DSA)) || {};
      jobsData = JSON.parse(localStorage.getItem(STORAGE_KEYS.JOBS)) || [];
      internGoals = JSON.parse(localStorage.getItem(STORAGE_KEYS.INTERN)) || [];
      litReviews = JSON.parse(localStorage.getItem(STORAGE_KEYS.LIT)) || [];
      manuscriptPipeline = JSON.parse(localStorage.getItem(STORAGE_KEYS.MANUSCRIPT)) || {
        abstract: false,
        introduction: false,
        literature: false,
        methodology: false,
        experiments: false,
        writing: false,
        submission: false
      };
    } catch(e) {
      console.error("Failed to load local storage state", e);
    }
  };

  const savePlanner = () => localStorage.setItem(STORAGE_KEYS.PLANNER, JSON.stringify(plannerData));
  const saveDSA = () => localStorage.setItem(STORAGE_KEYS.DSA, JSON.stringify(dsaData));
  const saveJobs = () => localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(jobsData));
  const saveIntern = () => localStorage.setItem(STORAGE_KEYS.INTERN, JSON.stringify(internGoals));
  const saveLit = () => localStorage.setItem(STORAGE_KEYS.LIT, JSON.stringify(litReviews));
  const saveManuscript = () => localStorage.setItem(STORAGE_KEYS.MANUSCRIPT, JSON.stringify(manuscriptPipeline));
  const saveUserConfig = () => {
    localStorage.setItem(STORAGE_KEYS.USERNAME, userName);
    localStorage.setItem(STORAGE_KEYS.SOUND, soundEnabled.toString());
  };

  const ensureDayExists = (dateStr) => {
    if (!plannerData[dateStr]) {
      plannerData[dateStr] = createEmptyDay();
      savePlanner();
    }
  };

  // ==========================================================================
  // WEB AUDIO SYNTHESIZED SOUND EFFECTS
  // ==========================================================================
  
  let audioCtx = null;
  const initAudio = () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  };

  const playSynthSound = (type) => {
    if (!soundEnabled) return;
    try {
      initAudio();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      const now = audioCtx.currentTime;
      
      if (type === 'bubble-pop') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(750, now + 0.12);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
        
      } else if (type === 'page-switch') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.setValueAtTime(220, now + 0.04);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
        
      } else if (type === 'chime-add') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(1040, now + 0.15);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        
      } else if (type === 'dust-delete') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.22);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
      }
    } catch (e) {
      console.warn("Audio Context blocked", e);
    }
  };

  // ==========================================================================
  // CONFETTI CANVAS EFFECT
  // ==========================================================================
  
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animFrameId = null;

  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class ConfettiParticle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.size = Math.random() * 8 + 8;
      const r = Math.random();
      this.type = r < 0.5 ? 'heart' : (r < 0.85 ? 'star' : 'circle');
      const colors = ['#e57c82', '#8cb892', '#8cabc8', '#dfba7c', '#9e1c2e', '#f3cfcf'];
      this.color = colors[Math.floor(Math.random() * colors.length)];
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4 + 3;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed - 2;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotationSpeed = (Math.random() - 0.5) * 0.2;
      this.opacity = 1;
      this.gravity = 0.14;
      this.friction = 0.98;
    }

    update() {
      this.vy += this.gravity;
      this.vx *= this.friction;
      this.vy *= this.friction;
      this.x += this.vx;
      this.y += this.vy;
      this.rotation += this.rotationSpeed;
      this.opacity -= 0.015;
    }

    draw(ctx) {
      if (this.opacity <= 0) return;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = this.color;
      
      if (this.type === 'heart') {
        ctx.beginPath();
        const size = this.size;
        ctx.moveTo(0, -size / 4);
        ctx.bezierCurveTo(-size / 2, -size * 0.7, -size, -size * 0.3, -size, size / 4);
        ctx.bezierCurveTo(-size, size * 0.7, -size / 4, size, 0, size);
        ctx.bezierCurveTo(size / 4, size, size, size * 0.7, size, size / 4);
        ctx.bezierCurveTo(size, -size * 0.3, size / 2, -size * 0.7, 0, -size / 4);
        ctx.closePath();
        ctx.fill();
      } else if (this.type === 'star') {
        ctx.beginPath();
        const spikes = 5;
        const outerRadius = this.size;
        const innerRadius = this.size / 2;
        let rot = Math.PI / 2 * 3;
        let step = Math.PI / spikes;
        ctx.moveTo(0, -outerRadius);
        for (let i = 0; i < spikes; i++) {
          ctx.lineTo(Math.cos(rot) * outerRadius, Math.sin(rot) * outerRadius);
          rot += step;
          ctx.lineTo(Math.cos(rot) * innerRadius, Math.sin(rot) * innerRadius);
          rot += step;
        }
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  const triggerConfetti = (x, y) => {
    for (let i = 0; i < 30; i++) {
      particles.push(new ConfettiParticle(x, y));
    }
    if (!animFrameId) {
      animateConfetti();
    }
  };

  const animateConfetti = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter(p => p.opacity > 0);
    particles.forEach(p => {
      p.update();
      p.draw(ctx);
    });
    if (particles.length > 0) {
      animFrameId = requestAnimationFrame(animateConfetti);
    } else {
      animFrameId = null;
    }
  };

  // Helper to construct custom SVG checkmark inside checkbox
  const getSVGCheckmarkHTML = () => `
    <svg class="checkmark-svg" viewBox="0 0 24 24">
      <path class="checkmark-path" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" d="M20 6L9 17l-5-5" />
    </svg>
  `;

  // ==========================================================================
  // VIEW ROUTER (Tabs switcher)
  // ==========================================================================
  
  const navItems = document.querySelectorAll('.nav-item');
  const tabViews = document.querySelectorAll('.tab-view');

  const switchTab = (targetViewId) => {
    navItems.forEach(btn => {
      if (btn.getAttribute('data-tab') === targetViewId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    tabViews.forEach(view => {
      if (view.id === targetViewId) {
        view.classList.add('active');
      } else {
        view.classList.remove('active');
      }
    });

    playSynthSound('page-switch');
    renderActiveView(targetViewId);
  };

  const renderActiveView = (viewId) => {
    if (viewId === 'planner-view') {
      renderPlanner();
    } else if (viewId === 'calendar-view') {
      renderCalendar();
    } else if (viewId === 'dsa-view') {
      renderDSA();
    } else if (viewId === 'jobs-view') {
      renderKanban();
    } else if (viewId === 'research-view') {
      renderResearch();
    }
  };

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      switchTab(item.getAttribute('data-tab'));
    });
  });

  // ==========================================================================
  // VIEW 1: DAILY PLANNER RENDERING
  // ==========================================================================
  
  const scheduleList = document.getElementById('schedule-list');
  const notesTextarea = document.getElementById('notes-textarea');
  const todoItemsList = document.getElementById('todo-items-list');
  const todoForm = document.getElementById('todo-input-form');
  const todoInput = document.getElementById('new-todo-input');
  const currentDateDisplay = document.getElementById('current-date-display');
  const greetingTitle = document.getElementById('greeting-title');

  const renderPlanner = () => {
    ensureDayExists(selectedDateStr);
    const dayData = plannerData[selectedDateStr];

    const dateObj = new Date(selectedDateStr);
    const options = { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' };
    currentDateDisplay.textContent = dateObj.toLocaleDateString(undefined, options);

    greetingTitle.textContent = `Hello, ${userName}! 🌸`;

    // Render Schedule
    scheduleList.innerHTML = '';
    Object.keys(dayData.schedule).sort().forEach(timeStr => {
      const entry = dayData.schedule[timeStr];
      const row = document.createElement('div');
      row.className = 'schedule-row';
      row.addEventListener('click', () => openEditModal(timeStr, entry));
      
      const timeSpan = document.createElement('span');
      timeSpan.className = 'schedule-time';
      timeSpan.textContent = timeStr;
      
      const taskBox = document.createElement('div');
      taskBox.className = 'schedule-task-box';
      if (entry.text.trim()) {
        taskBox.classList.add('task-filled', `task-color-${entry.color}`);
        taskBox.textContent = entry.text;
      }
      
      row.appendChild(timeSpan);
      row.appendChild(taskBox);
      scheduleList.appendChild(row);
    });

    // Render Scribbles Textarea
    notesTextarea.value = dayData.scribbles || '';

    // Render Todo items
    todoItemsList.innerHTML = '';
    const dayTodos = dayData.todos || [];
    const minLines = Math.max(dayTodos.length, 5);

    for (let i = 0; i < minLines; i++) {
      const todo = dayTodos[i];
      const li = document.createElement('li');
      li.className = 'todo-item';

      if (todo) {
        const wrap = document.createElement('div');
        wrap.className = 'todo-checkbox-wrapper';
        
        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.className = 'todo-checkbox-input';
        chk.checked = todo.completed;
        chk.setAttribute('aria-label', `Complete ${todo.text}`);
        
        const customChk = document.createElement('div');
        customChk.className = 'todo-custom-checkbox';
        customChk.innerHTML = getSVGCheckmarkHTML();
        
        wrap.appendChild(chk);
        wrap.appendChild(customChk);

        const txt = document.createElement('span');
        txt.className = `todo-text ${todo.completed ? 'checked' : ''}`;
        txt.textContent = todo.text;

        const del = document.createElement('button');
        del.className = 'todo-delete-btn';
        del.innerHTML = '✕';
        del.setAttribute('aria-label', `Delete ${todo.text}`);

        li.appendChild(wrap);
        li.appendChild(txt);
        li.appendChild(del);

        chk.addEventListener('change', (e) => {
          todo.completed = e.target.checked;
          if (todo.completed) {
            txt.classList.add('checked');
            playSynthSound('bubble-pop');
            const rect = wrap.getBoundingClientRect();
            triggerConfetti(rect.left + rect.width/2, rect.top + rect.height/2);
          } else {
            txt.classList.remove('checked');
          }
          savePlanner();
        });

        del.addEventListener('click', () => {
          dayData.todos = dayData.todos.filter(t => t.id !== todo.id);
          savePlanner();
          playSynthSound('dust-delete');
          renderPlanner();
        });
      } else {
        li.style.visibility = 'hidden';
      }
      todoItemsList.appendChild(li);
    }
  };

  notesTextarea.addEventListener('input', (e) => {
    ensureDayExists(selectedDateStr);
    plannerData[selectedDateStr].scribbles = e.target.value;
    savePlanner();
  });

  todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const taskVal = todoInput.value.trim();
    if (!taskVal) return;

    ensureDayExists(selectedDateStr);
    if (!plannerData[selectedDateStr].todos) {
      plannerData[selectedDateStr].todos = [];
    }

    plannerData[selectedDateStr].todos.push({
      id: Date.now(),
      text: taskVal,
      completed: false
    });

    savePlanner();
    renderPlanner();
    todoInput.value = '';
    playSynthSound('chime-add');
  });

  // Modal 1 Schedule Handler
  const editModal = document.getElementById('edit-modal');
  const modalTimeDisplay = document.getElementById('modal-time-display');
  const modalTaskInput = document.getElementById('modal-task-input');
  const modalSaveBtn = document.getElementById('modal-save-btn');
  const modalCancelBtn = document.getElementById('modal-cancel-btn');
  const colorDots = document.querySelectorAll('.color-dot');
  
  let activeEditTime = null;
  let activeEditColor = 'default';

  const openEditModal = (timeStr, entry) => {
    activeEditTime = timeStr;
    activeEditColor = entry.color || 'default';
    modalTimeDisplay.textContent = timeStr;
    modalTaskInput.value = entry.text;

    colorDots.forEach(dot => {
      if (dot.getAttribute('data-color') === activeEditColor) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    editModal.classList.add('active');
    setTimeout(() => modalTaskInput.focus(), 100);
  };

  colorDots.forEach(dot => {
    dot.addEventListener('click', () => {
      colorDots.forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
      activeEditColor = dot.getAttribute('data-color');
    });
  });

  modalSaveBtn.addEventListener('click', () => {
    if (activeEditTime) {
      ensureDayExists(selectedDateStr);
      plannerData[selectedDateStr].schedule[activeEditTime] = {
        text: modalTaskInput.value.trim(),
        color: activeEditColor
      };
      savePlanner();
      renderPlanner();
      playSynthSound('chime-add');
      editModal.classList.remove('active');
    }
  });

  modalCancelBtn.addEventListener('click', () => editModal.classList.remove('active'));
  editModal.addEventListener('click', (e) => {
    if (e.target === editModal) editModal.classList.remove('active');
  });

  document.getElementById('active-date-trigger').addEventListener('click', () => {
    const activeDateObj = new Date(selectedDateStr);
    currentCalendarMonth = activeDateObj.getMonth();
    currentCalendarYear = activeDateObj.getFullYear();
    switchTab('calendar-view');
  });

  // ==========================================================================
  // VIEW 2: CALENDAR RENDERING
  // ==========================================================================
  
  const prevMonthBtn = document.getElementById('prev-month-btn');
  const nextMonthBtn = document.getElementById('next-month-btn');
  const calendarMonthYear = document.getElementById('calendar-month-year');
  const calendarDaysGrid = document.getElementById('calendar-days-grid');

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const renderCalendar = () => {
    calendarMonthYear.textContent = `${monthNames[currentCalendarMonth]} ${currentCalendarYear}`;
    calendarDaysGrid.innerHTML = '';

    const firstDay = new Date(currentCalendarYear, currentCalendarMonth, 1).getDay();
    const totalDays = new Date(currentCalendarYear, currentCalendarMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      const cell = document.createElement('div');
      cell.className = 'calendar-day-cell empty-cell';
      calendarDaysGrid.appendChild(cell);
    }

    for (let day = 1; day <= totalDays; day++) {
      const cellDateStr = `${currentCalendarYear}-${String(currentCalendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      
      const cell = document.createElement('div');
      cell.className = 'calendar-day-cell';
      if (cellDateStr === selectedDateStr) {
        cell.classList.add('active-date');
      }

      const numSpan = document.createElement('span');
      numSpan.className = 'calendar-day-num';
      numSpan.textContent = day;
      cell.appendChild(numSpan);

      const hasPlan = plannerData[cellDateStr] && (
        (plannerData[cellDateStr].todos && plannerData[cellDateStr].todos.length > 0) ||
        Object.values(plannerData[cellDateStr].schedule).some(val => val.text.trim().length > 0)
      );

      if (hasPlan) {
        const badgeDiv = document.createElement('div');
        badgeDiv.className = 'cell-badge-container';
        badgeDiv.innerHTML = '<span class="cell-heart-badge">♥</span>';
        cell.appendChild(badgeDiv);
      }

      cell.addEventListener('click', () => {
        selectedDateStr = cellDateStr;
        switchTab('planner-view');
      });

      calendarDaysGrid.appendChild(cell);
    }
  };

  prevMonthBtn.addEventListener('click', () => {
    currentCalendarMonth--;
    if (currentCalendarMonth < 0) {
      currentCalendarMonth = 11;
      currentCalendarYear--;
    }
    renderCalendar();
    playSynthSound('page-switch');
  });

  nextMonthBtn.addEventListener('click', () => {
    currentCalendarMonth++;
    if (currentCalendarMonth > 11) {
      currentCalendarMonth = 0;
      currentCalendarYear++;
    }
    renderCalendar();
    playSynthSound('page-switch');
  });

  // ==========================================================================
  // VIEW 3: DSA SHEET LOADER & ACTIONS
  // ==========================================================================
  
  const dsaAccordionList = document.getElementById('dsa-accordion-list');
  const dsaPercentLabel = document.getElementById('dsa-percent-label');
  const dsaBarFill = document.getElementById('dsa-bar-fill');
  const dsaRatioLabel = document.getElementById('dsa-ratio-label');

  const dsaQuestionSheet = [
    {
      topic: "1. Arrays & Key Hashing",
      problems: [
        { id: "arr_1", name: "Two Sum", difficulty: "easy", link: "https://leetcode.com/problems/two-sum/" },
        { id: "arr_2", name: "Group Anagrams", difficulty: "medium", link: "https://leetcode.com/problems/group-anagrams/" },
        { id: "arr_3", name: "Kadane's Algorithm (Max Subarray)", difficulty: "medium", link: "https://leetcode.com/problems/maximum-subarray/" },
        { id: "arr_4", name: "Next Permutation", difficulty: "medium", link: "https://leetcode.com/problems/next-permutation/" },
        { id: "arr_5", name: "3Sum", difficulty: "medium", link: "https://leetcode.com/problems/3sum/" }
      ]
    },
    {
      topic: "2. Linked Lists & Strings",
      problems: [
        { id: "ll_1", name: "Reverse Linked List", difficulty: "easy", link: "https://leetcode.com/problems/reverse-linked-list/" },
        { id: "ll_2", name: "Detect Loop in Linked List", difficulty: "easy", link: "https://leetcode.com/problems/linked-list-cycle/" },
        { id: "ll_3", name: "Merge Two Sorted Lists", difficulty: "easy", link: "https://leetcode.com/problems/merge-two-sorted-lists/" },
        { id: "str_1", name: "Longest Substring Without Repeating Chars", difficulty: "medium", link: "https://leetcode.com/problems/longest-substring-without-repeating-characters/" }
      ]
    },
    {
      topic: "3. Stack, Queue & Sliding Window",
      problems: [
        { id: "sq_1", name: "Valid Parentheses", difficulty: "easy", link: "https://leetcode.com/problems/valid-parentheses/" },
        { id: "sq_2", name: "Min Stack", difficulty: "medium", link: "https://leetcode.com/problems/min-stack/" },
        { id: "sw_1", name: "Sliding Window Maximum", difficulty: "hard", link: "https://leetcode.com/problems/sliding-window-maximum/" }
      ]
    },
    {
      topic: "4. Binary Trees & BSTs",
      problems: [
        { id: "tree_1", name: "Maximum Depth of Binary Tree", difficulty: "easy", link: "https://leetcode.com/problems/maximum-depth-of-binary-tree/" },
        { id: "tree_2", name: "Invert Binary Tree", difficulty: "easy", link: "https://leetcode.com/problems/invert-binary-tree/" },
        { id: "tree_3", name: "Lowest Common Ancestor (LCA)", difficulty: "medium", link: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/" },
        { id: "tree_4", name: "Validate Binary Search Tree", difficulty: "medium", link: "https://leetcode.com/problems/validate-binary-search-tree/" }
      ]
    },
    {
      topic: "5. Graphs & Dynamic Programming",
      problems: [
        { id: "graph_1", name: "Number of Islands", difficulty: "medium", link: "https://leetcode.com/problems/number-of-islands/" },
        { id: "graph_2", name: "Clone Graph", difficulty: "medium", link: "https://leetcode.com/problems/clone-graph/" },
        { id: "dp_1", name: "Climbing Stairs (Fibonacci)", difficulty: "easy", link: "https://leetcode.com/problems/climbing-stairs/" },
        { id: "dp_2", name: "Longest Common Subsequence", difficulty: "medium", link: "https://leetcode.com/problems/longest-common-subsequence/" },
        { id: "dp_3", name: "0/1 Knapsack Problem", difficulty: "medium", link: "https://practice.geeksforgeeks.org/problems/0-1-knapsack-problem0927/1" }
      ]
    }
  ];

  const renderDSA = () => {
    dsaAccordionList.innerHTML = '';
    
    let totalQuestions = 0;
    let solvedCount = 0;
    
    dsaQuestionSheet.forEach(group => {
      const groupCard = document.createElement('div');
      groupCard.className = 'dsa-group-card';
      
      const header = document.createElement('div');
      header.className = 'dsa-group-header';
      
      let groupTotal = group.problems.length;
      let groupSolved = 0;
      group.problems.forEach(p => {
        totalQuestions++;
        if (dsaData[p.id]) {
          solvedCount++;
          groupSolved++;
        }
      });
      
      const titleSpan = document.createElement('div');
      titleSpan.className = 'dsa-group-title';
      titleSpan.innerHTML = `${group.topic} <span class="dsa-group-progress-badge">${groupSolved}/${groupTotal}</span>`;
      
      const arrowSpan = document.createElement('span');
      arrowSpan.className = 'dsa-group-arrow';
      arrowSpan.textContent = '▼';
      
      header.appendChild(titleSpan);
      header.appendChild(arrowSpan);
      groupCard.appendChild(header);

      // Wrapper required for Apple CSS Grid transition morphing height
      const listWrapper = document.createElement('div');
      listWrapper.className = 'dsa-problems-list-wrapper';

      const listDiv = document.createElement('div');
      listDiv.className = 'dsa-problems-list';

      group.problems.forEach(p => {
        const row = document.createElement('div');
        row.className = 'dsa-problem-row';

        const wrapper = document.createElement('div');
        wrapper.className = 'todo-checkbox-wrapper';
        
        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.className = 'todo-checkbox-input';
        chk.checked = !!dsaData[p.id];
        chk.setAttribute('aria-label', `Solve ${p.name}`);
        
        const customChk = document.createElement('div');
        customChk.className = 'todo-custom-checkbox';
        customChk.innerHTML = getSVGCheckmarkHTML();
        
        wrapper.appendChild(chk);
        wrapper.appendChild(customChk);

        const diffBadge = document.createElement('span');
        diffBadge.className = `dsa-difficulty diff-${p.difficulty}`;
        diffBadge.textContent = p.difficulty;

        const textLink = document.createElement('a');
        textLink.className = `dsa-prob-text ${dsaData[p.id] ? 'checked' : ''}`;
        textLink.href = p.link;
        textLink.target = '_blank';
        textLink.textContent = p.name;

        const linkIcon = document.createElement('a');
        linkIcon.className = 'dsa-link-tag';
        linkIcon.href = p.link;
        linkIcon.target = '_blank';
        linkIcon.innerHTML = 'Solve ↗';

        row.appendChild(wrapper);
        row.appendChild(diffBadge);
        row.appendChild(textLink);
        row.appendChild(linkIcon);
        listDiv.appendChild(row);

        chk.addEventListener('change', (e) => {
          dsaData[p.id] = e.target.checked;
          saveDSA();
          if (e.target.checked) {
            textLink.classList.add('checked');
            playSynthSound('bubble-pop');
            const rect = wrapper.getBoundingClientRect();
            triggerConfetti(rect.left + rect.width/2, rect.top + rect.height/2);
          } else {
            textLink.classList.remove('checked');
          }
          updateDSAStats();
          let currentSolved = group.problems.filter(prob => dsaData[prob.id]).length;
          titleSpan.querySelector('.dsa-group-progress-badge').textContent = `${currentSolved}/${groupTotal}`;
        });
      });

      listWrapper.appendChild(listDiv);
      groupCard.appendChild(listWrapper);
      dsaAccordionList.appendChild(groupCard);

      header.addEventListener('click', () => {
        const wasExpanded = groupCard.classList.contains('expanded');
        document.querySelectorAll('.dsa-group-card').forEach(c => c.classList.remove('expanded'));
        if (!wasExpanded) {
          groupCard.classList.add('expanded');
        }
        playSynthSound('page-switch');
      });
    });

    const updateDSAStats = () => {
      let finalSolved = 0;
      dsaQuestionSheet.forEach(g => {
        g.problems.forEach(p => {
          if (dsaData[p.id]) finalSolved++;
        });
      });
      const pct = totalQuestions > 0 ? Math.round((finalSolved / totalQuestions) * 100) : 0;
      dsaPercentLabel.textContent = `${pct}%`;
      dsaBarFill.style.width = `${pct}%`;
      dsaRatioLabel.textContent = `${finalSolved} of ${totalQuestions} Solved`;
    };

    updateDSAStats();
  };

  // ==========================================================================
  // VIEW 4: JOB KANBAN PIPELINE RENDERING
  // ==========================================================================
  
  const addJobBtn = document.getElementById('add-job-btn');
  const jobModal = document.getElementById('job-modal');
  const jobSaveBtn = document.getElementById('job-save-btn');
  const jobCancelBtn = document.getElementById('job-cancel-btn');
  
  const inputCompany = document.getElementById('job-company');
  const inputRole = document.getElementById('job-role');
  const inputLink = document.getElementById('job-link');
  const inputStatus = document.getElementById('job-status');
  const inputNotes = document.getElementById('job-notes');

  const renderKanban = () => {
    const lanes = ['applied', 'oa', 'interview', 'offer', 'rejected'];
    lanes.forEach(lane => {
      document.getElementById(`lane-${lane}`).innerHTML = '';
      document.getElementById(`count-${lane}`).textContent = '0';
    });

    const counts = { applied: 0, oa: 0, interview: 0, offer: 0, rejected: 0 };

    jobsData.forEach(job => {
      const targetLane = document.getElementById(`lane-${job.status}`);
      if (!targetLane) return;

      counts[job.status]++;

      const card = document.createElement('div');
      card.className = 'kanban-card';

      const title = document.createElement('div');
      title.className = 'card-company-title';
      title.textContent = job.company;

      const role = document.createElement('div');
      role.className = 'card-role';
      role.textContent = job.role;

      card.appendChild(title);
      card.appendChild(role);

      if (job.notes.trim()) {
        const notes = document.createElement('div');
        notes.className = 'card-notes';
        notes.textContent = job.notes;
        card.appendChild(notes);
      }

      const actions = document.createElement('div');
      actions.className = 'card-actions';

      const select = document.createElement('select');
      select.className = 'card-select-move';
      select.innerHTML = `
        <option value="applied" ${job.status === 'applied' ? 'selected' : ''}>Applied</option>
        <option value="oa" ${job.status === 'oa' ? 'selected' : ''}>OA</option>
        <option value="interview" ${job.status === 'interview' ? 'selected' : ''}>Interview</option>
        <option value="offer" ${job.status === 'offer' ? 'selected' : ''}>Offer</option>
        <option value="rejected" ${job.status === 'rejected' ? 'selected' : ''}>Rejected</option>
      `;

      select.addEventListener('change', (e) => {
        job.status = e.target.value;
        saveJobs();
        renderKanban();
        playSynthSound('page-switch');
      });

      const del = document.createElement('button');
      del.className = 'card-delete-icon-btn';
      del.innerHTML = '🗑️';
      del.addEventListener('click', () => {
        jobsData = jobsData.filter(j => j.id !== job.id);
        saveJobs();
        renderKanban();
        playSynthSound('dust-delete');
      });

      actions.appendChild(select);
      actions.appendChild(del);
      card.appendChild(actions);

      targetLane.appendChild(card);
    });

    lanes.forEach(lane => {
      document.getElementById(`count-${lane}`).textContent = counts[lane];
    });
  };

  addJobBtn.addEventListener('click', () => {
    jobModal.classList.add('active');
  });

  jobCancelBtn.addEventListener('click', () => jobModal.classList.remove('active'));

  jobSaveBtn.addEventListener('click', () => {
    const compVal = inputCompany.value.trim();
    const roleVal = inputRole.value.trim();
    if (!compVal || !roleVal) {
      alert("Please fill in Company Name and Role!");
      return;
    }

    jobsData.push({
      id: Date.now(),
      company: compVal,
      role: roleVal,
      link: inputLink.value.trim(),
      status: inputStatus.value,
      notes: inputNotes.value.trim()
    });

    saveJobs();
    renderKanban();
    playSynthSound('chime-add');
    
    inputCompany.value = '';
    inputRole.value = '';
    inputLink.value = '';
    inputStatus.value = 'applied';
    inputNotes.value = '';
    jobModal.classList.remove('active');
  });

  jobModal.addEventListener('click', (e) => {
    if (e.target === jobModal) jobModal.classList.remove('active');
  });

  // ==========================================================================
  // VIEW 5: INTERNSHIP & RESEARCH ORGANIZER
  // ==========================================================================
  
  const internGoalsList = document.getElementById('intern-goals-list');
  const internInputForm = document.getElementById('intern-input-form');
  const internInput = document.getElementById('new-intern-input');
  
  const litReviewList = document.getElementById('lit-review-list');
  const litInputForm = document.getElementById('lit-input-form');
  const litInput = document.getElementById('new-lit-input');
  
  const manuscriptContainer = document.getElementById('manuscript-pipeline-container');

  const renderResearch = () => {
    // 1. Render Internship Milestones
    internGoalsList.innerHTML = '';
    const minInternLines = Math.max(internGoals.length, 4);

    for (let i = 0; i < minInternLines; i++) {
      const goal = internGoals[i];
      const li = document.createElement('li');
      li.className = 'todo-item';

      if (goal) {
        const wrap = document.createElement('div');
        wrap.className = 'todo-checkbox-wrapper';
        
        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.className = 'todo-checkbox-input';
        chk.checked = goal.completed;
        chk.setAttribute('aria-label', `Complete goal ${goal.text}`);
        
        const customChk = document.createElement('div');
        customChk.className = 'todo-custom-checkbox';
        customChk.innerHTML = getSVGCheckmarkHTML();
        
        wrap.appendChild(chk);
        wrap.appendChild(customChk);

        const txt = document.createElement('span');
        txt.className = `todo-text ${goal.completed ? 'checked' : ''}`;
        txt.textContent = goal.text;

        const del = document.createElement('button');
        del.className = 'todo-delete-btn';
        del.innerHTML = '✕';

        li.appendChild(wrap);
        li.appendChild(txt);
        li.appendChild(del);

        chk.addEventListener('change', (e) => {
          goal.completed = e.target.checked;
          saveIntern();
          if (goal.completed) {
            txt.classList.add('checked');
            playSynthSound('bubble-pop');
            const rect = wrap.getBoundingClientRect();
            triggerConfetti(rect.left + rect.width/2, rect.top + rect.height/2);
          } else {
            txt.classList.remove('checked');
          }
        });

        del.addEventListener('click', () => {
          internGoals = internGoals.filter(g => g.id !== goal.id);
          saveIntern();
          playSynthSound('dust-delete');
          renderResearch();
        });
      } else {
        li.style.visibility = 'hidden';
      }
      internGoalsList.appendChild(li);
    }

    // 2. Render Literature Reviews
    litReviewList.innerHTML = '';
    const minLitLines = Math.max(litReviews.length, 3);

    for (let i = 0; i < minLitLines; i++) {
      const paper = litReviews[i];
      const li = document.createElement('li');
      li.className = 'todo-item';

      if (paper) {
        const wrap = document.createElement('div');
        wrap.className = 'todo-checkbox-wrapper';
        
        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.className = 'todo-checkbox-input';
        chk.checked = paper.completed;
        chk.setAttribute('aria-label', `Complete paper ${paper.text}`);
        
        const customChk = document.createElement('div');
        customChk.className = 'todo-custom-checkbox';
        customChk.innerHTML = getSVGCheckmarkHTML();
        
        wrap.appendChild(chk);
        wrap.appendChild(customChk);

        const txt = document.createElement('span');
        txt.className = `todo-text ${paper.completed ? 'checked' : ''}`;
        txt.textContent = paper.text;

        const del = document.createElement('button');
        del.className = 'todo-delete-btn';
        del.innerHTML = '✕';

        li.appendChild(wrap);
        li.appendChild(txt);
        li.appendChild(del);

        chk.addEventListener('change', (e) => {
          paper.completed = e.target.checked;
          saveLit();
          if (paper.completed) {
            txt.classList.add('checked');
            playSynthSound('bubble-pop');
            const rect = wrap.getBoundingClientRect();
            triggerConfetti(rect.left + rect.width/2, rect.top + rect.height/2);
          } else {
            txt.classList.remove('checked');
          }
        });

        del.addEventListener('click', () => {
          litReviews = litReviews.filter(l => l.id !== paper.id);
          saveLit();
          playSynthSound('dust-delete');
          renderResearch();
        });
      } else {
        li.style.visibility = 'hidden';
      }
      litReviewList.appendChild(li);
    }

    // 3. Render Manuscript Pipeline steps with vector drawing checkmarks
    manuscriptContainer.innerHTML = '';
    const steps = [
      { id: 'abstract', label: '1. Abstract & Title finalized' },
      { id: 'introduction', label: '2. Introduction & Motivation' },
      { id: 'literature', label: '3. Literature Review complete' },
      { id: 'methodology', label: '4. Methodology & Implementation' },
      { id: 'experiments', label: '5. Experiments & Visual Plots' },
      { id: 'writing', label: '6. Reviewing Draft Manuscript' },
      { id: 'submission', label: '7. Submitted to Conference/Journal 🎉' }
    ];

    steps.forEach(step => {
      const row = document.createElement('div');
      row.className = 'manuscript-step-row';

      const wrap = document.createElement('div');
      wrap.className = 'todo-checkbox-wrapper';

      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.className = 'todo-checkbox-input';
      chk.checked = !!manuscriptPipeline[step.id];
      chk.setAttribute('aria-label', step.label);

      const customChk = document.createElement('div');
      customChk.className = 'todo-custom-checkbox';
      customChk.innerHTML = getSVGCheckmarkHTML();

      wrap.appendChild(chk);
      wrap.appendChild(customChk);

      const label = document.createElement('span');
      label.className = `manuscript-label-text ${manuscriptPipeline[step.id] ? 'checked todo-text' : 'todo-text'}`;
      label.textContent = step.label;

      row.appendChild(wrap);
      row.appendChild(label);
      manuscriptContainer.appendChild(row);

      chk.addEventListener('change', (e) => {
        manuscriptPipeline[step.id] = e.target.checked;
        saveManuscript();
        if (e.target.checked) {
          label.classList.add('checked');
          playSynthSound('bubble-pop');
          const rect = wrap.getBoundingClientRect();
          triggerConfetti(rect.left + wrap.offsetWidth/2, rect.top + wrap.offsetHeight/2);
        } else {
          label.classList.remove('checked');
        }
      });
    });
  };

  internInputForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = internInput.value.trim();
    if (!val) return;
    internGoals.push({ id: Date.now(), text: val, completed: false });
    saveIntern();
    renderResearch();
    internInput.value = '';
    playSynthSound('chime-add');
  });

  litInputForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = litInput.value.trim();
    if (!val) return;
    litReviews.push({ id: Date.now(), text: val, completed: false });
    saveLit();
    renderResearch();
    litInput.value = '';
    playSynthSound('chime-add');
  });

  // ==========================================================================
  // UTILITIES & GLOBAL FOOTER CONTROLS
  // ==========================================================================
  
  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  const clearBoardBtn = document.getElementById('clear-board-btn');

  const updateSoundBtnText = () => {
    if (soundEnabled) {
      soundToggleBtn.className = 'util-btn sound-enabled';
      soundToggleBtn.innerHTML = '<span class="icon">🔊</span> Sounds: On';
    } else {
      soundToggleBtn.className = 'util-btn sound-disabled';
      soundToggleBtn.innerHTML = '<span class="icon">🔇</span> Sounds: Off';
    }
  };

  soundToggleBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    saveUserConfig();
    updateSoundBtnText();
    if (soundEnabled) {
      initAudio();
      playSynthSound('bubble-pop');
    }
  });

  clearBoardBtn.addEventListener('click', () => {
    if (confirm("Reset ALL data? This will clear all local planner dates, DSA solved sheets, jobs pipeline, and internship logs!")) {
      localStorage.clear();
      loadAppState();
      renderActiveView('planner-view');
      switchTab('planner-view');
      playSynthSound('dust-delete');
    }
  });

  // ==========================================================================
  // SPLASH INTRO DIALOG (GREETING PAYAL)
  // ==========================================================================
  
  const splashModal = document.getElementById('splash-modal');
  const splashGoBtn = document.getElementById('splash-go-btn');
  const userNameInput = document.getElementById('user-name-input');

  splashGoBtn.addEventListener('click', () => {
    initAudio();
    const customizedName = userNameInput.value.trim();
    if (customizedName) {
      userName = customizedName;
      saveUserConfig();
    }
    
    splashModal.classList.remove('active');
    playSynthSound('chime-add');
    const rect = splashGoBtn.getBoundingClientRect();
    triggerConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
    renderPlanner();
  });

  // ==========================================================================
  // APP BOOTSTRAP INITIALIZATION
  // ==========================================================================
  
  loadAppState();
  updateSoundBtnText();
  renderPlanner();
  switchTab('planner-view');

});
