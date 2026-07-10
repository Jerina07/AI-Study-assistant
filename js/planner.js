/**
 * AI Study Assistant - Planner and Tasks tracker scripts
 */

document.addEventListener('DOMContentLoaded', () => {
  initPlannerEngine();
});

function initPlannerEngine() {
  const planForm = document.getElementById('plannerSetupForm');
  const taskList = document.getElementById('plannerTaskList');
  const taskForm = document.getElementById('plannerTaskForm');
  
  if (planForm) {
    if (window.SubjectStore) {
      SubjectStore.renderOptions(document.getElementById('plannerSubject'));
      window.addEventListener('subjectsChanged', () => {
        SubjectStore.renderOptions(document.getElementById('plannerSubject'));
      });
    }

    planForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const subject = document.getElementById('plannerSubject').value;
      const hours = document.getElementById('plannerHours').value;
      const date = document.getElementById('plannerDate').value;

      if (!date) {
        window.showToast('Please select a target exam date.', 'warning');
        return;
      }

      // Generate Study Plan timeline dynamically
      generateTimeline(subject, hours);
      window.showToast('AI Study Plan generated successfully!', 'success');
    });
  }

  if (taskForm) {
    taskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('plannerTaskInput');
      const val = input.value.trim();
      
      if (!val) return;

      addTask(val, false);
      input.value = '';
      updateProgress();
    });
  }

  // Bind static checklists trigger
  const taskCheckboxes = document.querySelectorAll('.task-chk-item');
  taskCheckboxes.forEach(chk => {
    chk.addEventListener('change', () => {
      const label = chk.nextElementSibling;
      if (chk.checked) {
        label.classList.add('text-decoration-line-through', 'text-muted');
      } else {
        label.classList.remove('text-decoration-line-through', 'text-muted');
      }
      updateProgress();
    });
  });

  updateProgress();
}

function generateTimeline(subject, hours) {
  const timeline = document.getElementById('plannerScheduleTimeline');
  if (!timeline) return;

  const foundSubject = window.SubjectStore ? SubjectStore.getAll().find(item => item.id === subject) : null;
  const name = foundSubject ? foundSubject.name : 'Selected subject';
  
  // Custom mock scheduler based on hours limit
  let timelineItems = '';
  
  if (hours <= 2) {
    timelineItems = `
      <div class="planner-schedule-item">
        <div class="planner-schedule-time">09:00 AM - 10:00 AM</div>
        <div class="fw-bold">${name} Summary Review</div>
        <p class="small text-muted mb-0">Read key topics & AI summary files on the notes dashboard.</p>
      </div>
      <div class="planner-schedule-item">
        <div class="planner-schedule-time">10:00 AM - 11:00 AM</div>
        <div class="fw-bold">AI Chat Questioning & Practice</div>
        <p class="small text-muted mb-0">Interact with the chatbot helper to clear concepts and solve doubts.</p>
      </div>
    `;
  } else {
    timelineItems = `
      <div class="planner-schedule-item">
        <div class="planner-schedule-time">09:00 AM - 10:30 AM</div>
        <div class="fw-bold">Intensive Concept Study: ${name}</div>
        <p class="small text-muted mb-0">Review primary documents, highlight critical formulas, and read outlines.</p>
      </div>
      <div class="planner-schedule-item">
        <div class="planner-schedule-time">10:30 AM - 11:00 AM</div>
        <div class="fw-bold">Short Break & Hydration</div>
        <p class="small text-muted mb-0">Rest your eyes, step away from the monitor screen.</p>
      </div>
      <div class="planner-schedule-item">
        <div class="planner-schedule-time">11:00 AM - 12:30 PM</div>
        <div class="fw-bold">Quiz Practice & Evaluation</div>
        <p class="small text-muted mb-0">Build a Medium/Hard mock quiz and review corrected answers lists.</p>
      </div>
      <div class="planner-schedule-item">
        <div class="planner-schedule-time">02:00 PM - 03:00 PM</div>
        <div class="fw-bold">Active Flashcard Recalls</div>
        <p class="small text-muted mb-0">Run study sessions to test memory recalls on the flashcard deck.</p>
      </div>
    `;
  }

  timeline.innerHTML = timelineItems;
  
  // Also populate mock task list with fresh items
  const taskList = document.getElementById('plannerTaskList');
  if (taskList) {
    taskList.innerHTML = `
      <li class="list-group-item d-flex align-items-center justify-content-between p-3 border-0 bg-light-subtle rounded-3 mb-2 animate-fade-in">
        <div class="d-flex align-items-center gap-3">
          <input class="form-check-input task-chk-item flex-shrink-0" type="checkbox" id="task_custom_1">
          <label class="form-check-label fw-semibold" for="task_custom_1">Review ${name} Syllabus Modules</label>
        </div>
        <button class="btn btn-outline-danger btn-sm border-0" onclick="deleteTask(this)"><i class="fa-solid fa-trash"></i></button>
      </li>
      <li class="list-group-item d-flex align-items-center justify-content-between p-3 border-0 bg-light-subtle rounded-3 mb-2 animate-fade-in">
        <div class="d-flex align-items-center gap-3">
          <input class="form-check-input task-chk-item flex-shrink-0" type="checkbox" id="task_custom_2">
          <label class="form-check-label fw-semibold" for="task_custom_2">Complete 1 practice quiz</label>
        </div>
        <button class="btn btn-outline-danger btn-sm border-0" onclick="deleteTask(this)"><i class="fa-solid fa-trash"></i></button>
      </li>
    `;

    // Bind event listeners to new checkboxes
    const newCheckboxes = taskList.querySelectorAll('.task-chk-item');
    newCheckboxes.forEach(chk => {
      chk.addEventListener('change', () => {
        const label = chk.nextElementSibling;
        if (chk.checked) {
          label.classList.add('text-decoration-line-through', 'text-muted');
        } else {
          label.classList.remove('text-decoration-line-through', 'text-muted');
        }
        updateProgress();
      });
    });
    
    updateProgress();
  }
}

function addTask(taskText, checked = false) {
  const taskList = document.getElementById('plannerTaskList');
  if (!taskList) return;

  const id = 'task_' + Date.now();
  const li = document.createElement('li');
  li.className = 'list-group-item d-flex align-items-center justify-content-between p-3 border-0 bg-light-subtle rounded-3 mb-2 animate-slide-up';
  
  li.innerHTML = `
    <div class="d-flex align-items-center gap-3">
      <input class="form-check-input task-chk-item flex-shrink-0" type="checkbox" id="${id}" ${checked ? 'checked' : ''}>
      <label class="form-check-label fw-semibold ${checked ? 'text-decoration-line-through text-muted' : ''}" for="${id}">${taskText}</label>
    </div>
    <button class="btn btn-outline-danger btn-sm border-0" onclick="deleteTask(this)"><i class="fa-solid fa-trash"></i></button>
  `;

  taskList.appendChild(li);

  const checkbox = li.querySelector('.task-chk-item');
  checkbox.addEventListener('change', () => {
    const label = checkbox.nextElementSibling;
    if (checkbox.checked) {
      label.classList.add('text-decoration-line-through', 'text-muted');
    } else {
      label.classList.remove('text-decoration-line-through', 'text-muted');
    }
    updateProgress();
  });
}

window.deleteTask = function(btn) {
  btn.closest('li').remove();
  updateProgress();
  window.showToast('Task removed.', 'info');
};

function updateProgress() {
  const checkboxes = document.querySelectorAll('.task-chk-item');
  const bar = document.getElementById('plannerProgressPercentBar');
  const text = document.getElementById('plannerProgressPercentText');

  if (checkboxes.length === 0) {
    if (bar) bar.style.width = '0%';
    if (text) text.textContent = '0% (0/0 Tasks)';
    return;
  }

  let checkedCount = 0;
  checkboxes.forEach(chk => {
    if (chk.checked) checkedCount++;
  });

  const percentage = Math.round((checkedCount / checkboxes.length) * 100);
  
  if (bar) {
    bar.style.width = `${percentage}%`;
  }
  if (text) {
    text.textContent = `${percentage}% (${checkedCount}/${checkboxes.length} Tasks)`;
  }
}
