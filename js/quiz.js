/**
 * AI Study Assistant - Quiz Generator and Engine Scripts
 */

let currentQuizState = {
  questions: [],
  currentIndex: 0,
  selectedAnswers: {},
  score: 0,
  timerInterval: null,
  timeLeft: 0,
  totalTime: 0
};

document.addEventListener('DOMContentLoaded', () => {
  initQuizSetup();
});

function initQuizSetup() {
  const setupForm = document.getElementById('quizSetupForm');
  const startBtn = document.getElementById('startQuizBtn');
  
  if (!setupForm) return;

  setupForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const topic = document.getElementById('quizTopic').value.trim();
    const count = parseInt(document.getElementById('quizCount').value, 10) || 5;
    const difficulty = document.getElementById('quizDifficulty').value || 'medium';

    if (!topic) {
      window.showToast('Please enter a topic before generating a quiz.', 'warning');
      return;
    }

    // Show loading state
    const originalBtnContent = startBtn.innerHTML;
    startBtn.disabled = true;
    startBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Generating...';

    try {
      const token = localStorage.getItem('accessToken');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch('/api/v1/quiz/generate', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ topic, count, difficulty })
      });

      if (!response.ok) {
        throw new Error('Failed to generate quiz');
      }

      const data = await response.json();
      
      // Map API response to frontend format
      const generatedQs = data.quiz.map(q => {
        let answerIndex = q.options.indexOf(q.correct_answer);
        if (answerIndex === -1) answerIndex = 0; // Fallback
        
        return {
          q: q.question,
          o: q.options,
          a: answerIndex
        };
      });

      if (generatedQs.length === 0) {
        window.showToast('Failed to generate questions. Try a different topic.', 'warning');
        return;
      }

      // Initialize state
      currentQuizState.questions = generatedQs;
      currentQuizState.currentIndex = 0;
      currentQuizState.selectedAnswers = {};
      currentQuizState.score = 0;
      currentQuizState.totalTime = generatedQs.length * 60; // 60 seconds per question
      currentQuizState.timeLeft = currentQuizState.totalTime;

      // Transition view
      document.getElementById('quizSetupContainer').classList.add('d-none');
      document.getElementById('quizActiveContainer').classList.remove('d-none');

      // Run details drawing
      renderActiveQuestion();
      startQuizTimer();

    } catch (error) {
      console.error(error);
      window.showToast('Error generating quiz. Please try again.', 'error');
    } finally {
      // Restore button
      startBtn.disabled = false;
      startBtn.innerHTML = originalBtnContent;
    }
  });
}

function startQuizTimer() {
  const timerText = document.getElementById('quizTimerText');
  const timerProgress = document.getElementById('quizTimerProgress');
  
  if (!timerText) return;

  currentQuizState.timerInterval = setInterval(() => {
    currentQuizState.timeLeft--;
    
    // Formulate minutes/seconds
    const minutes = Math.floor(currentQuizState.timeLeft / 60);
    const seconds = currentQuizState.timeLeft % 60;
    timerText.textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

    // Update progress bar width
    const percentage = (currentQuizState.timeLeft / currentQuizState.totalTime) * 100;
    if (timerProgress) {
      timerProgress.style.width = `${percentage}%`;
      // Warn when timer is low
      if (percentage < 25) {
        timerProgress.className = 'progress-bar bg-danger';
        timerText.className = 'fw-bold text-danger';
      } else {
        timerProgress.className = 'progress-bar bg-primary';
        timerText.className = 'fw-bold text-primary';
      }
    }

    if (currentQuizState.timeLeft <= 0) {
      clearInterval(currentQuizState.timerInterval);
      submitQuiz();
      window.showToast('Time is up! Quiz submitted.', 'warning');
    }
  }, 1000);
}

function renderActiveQuestion() {
  const container = document.getElementById('activeQuestionWrapper');
  const index = currentQuizState.currentIndex;
  const qObj = currentQuizState.questions[index];

  if (!container || !qObj) return;

  // Set top indicators
  document.getElementById('quizCurrentIndex').textContent = index + 1;
  document.getElementById('quizTotalCount').textContent = currentQuizState.questions.length;
  
  const progressBar = document.getElementById('quizActiveProgress');
  if (progressBar) {
    progressBar.style.width = `${((index + 1) / currentQuizState.questions.length) * 100}%`;
  }

  // Draw card
  let optionsHtml = '';
  qObj.o.forEach((opt, oIdx) => {
    const isSelected = currentQuizState.selectedAnswers[index] === oIdx;
    optionsHtml += `
      <div class="form-check p-3 border rounded-3 mb-3 cursor-pointer quiz-option-item ${isSelected ? 'border-primary bg-primary-subtle' : 'border-secondary-subtle'}" 
           onclick="selectQuizOption(${oIdx})">
        <input class="form-check-input ms-0 me-3" type="radio" name="quizOption" id="option_${oIdx}" value="${oIdx}" ${isSelected ? 'checked' : ''}>
        <label class="form-check-label w-100 cursor-pointer" for="option_${oIdx}">
          ${opt}
        </label>
      </div>
    `;
  });

  container.innerHTML = `
    <h5 class="mb-4 fw-bold">${qObj.q}</h5>
    <div class="quiz-options-group">
      ${optionsHtml}
    </div>
  `;

  // Update navigation buttons
  document.getElementById('quizPrevBtn').disabled = index === 0;
  
  const nextBtn = document.getElementById('quizNextBtn');
  if (index === currentQuizState.questions.length - 1) {
    nextBtn.innerHTML = \`Submit Quiz <i class="fa-solid fa-check ms-2"></i>\`;
    nextBtn.className = 'btn btn-success px-4';
    nextBtn.onclick = submitQuiz;
  } else {
    nextBtn.innerHTML = \`Next <i class="fa-solid fa-arrow-right ms-2"></i>\`;
    nextBtn.className = 'btn btn-primary px-4';
    nextBtn.onclick = () => {
      currentQuizState.currentIndex++;
      renderActiveQuestion();
    };
  }

  const prevBtn = document.getElementById('quizPrevBtn');
  prevBtn.onclick = () => {
    currentQuizState.currentIndex--;
    renderActiveQuestion();
  };
}

window.selectQuizOption = function(optionIndex) {
  const activeIdx = currentQuizState.currentIndex;
  currentQuizState.selectedAnswers[activeIdx] = optionIndex;
  
  // Re-render choices to style selected item
  renderActiveQuestion();
};

function submitQuiz() {
  if (currentQuizState.timerInterval) {
    clearInterval(currentQuizState.timerInterval);
  }

  // Calculate score
  let correctCount = 0;
  currentQuizState.questions.forEach((qObj, idx) => {
    if (currentQuizState.selectedAnswers[idx] === qObj.a) {
      correctCount++;
    }
  });

  currentQuizState.score = correctCount;

  // Calculate stats percentage
  const total = currentQuizState.questions.length;
  const percentage = Math.round((correctCount / total) * 100);

  // Transition view
  document.getElementById('quizActiveContainer').classList.add('d-none');
  document.getElementById('quizResultsContainer').classList.remove('d-none');

  // Fill results details
  document.getElementById('resultsPercentage').textContent = \`\${percentage}%\`;
  document.getElementById('resultsScoreText').textContent = \`You got \${correctCount} out of \${total} questions correct.\`;

  // Draw accuracy circle styling
  const circleProgress = document.querySelector('.results-circle-progress');
  if (circleProgress) {
    // Add border stroke styling
    circleProgress.style.background = \`conic-gradient(var(--color-primary) \${percentage}%, var(--border-color) \${percentage}% 100%)\`;
  }

  // Review panel mapping
  const reviewWrapper = document.getElementById('quizAnswersReview');
  if (reviewWrapper) {
    let reviewHtml = '';
    currentQuizState.questions.forEach((qObj, idx) => {
      const userSel = currentQuizState.selectedAnswers[idx];
      const isCorrect = userSel === qObj.a;

      reviewHtml += \`
        <div class="border rounded-3 p-3 mb-3 border-start border-4 border-\${isCorrect ? 'success' : 'danger'}">
          <p class="fw-semibold mb-2">Q\${idx + 1}: \${qObj.q}</p>
          <div class="small">
            <p class="m-0 text-success"><i class="fa-solid fa-check-circle me-2"></i>Correct Answer: <strong>\${qObj.o[qObj.a]}</strong></p>
            \${!isCorrect ? \`
              <p class="m-0 text-danger"><i class="fa-solid fa-circle-xmark me-2"></i>Your Answer: <strong>\${userSel !== undefined ? qObj.o[userSel] : 'Skipped'}</strong></p>
            \` : ''}
          </div>
        </div>
      \`;
    });
    reviewWrapper.innerHTML = reviewHtml;
  }

  // Increment metrics in session storage
  const session = localStorage.getItem('userSession');
  if (session) {
    const user = JSON.parse(session);
    user.xp = (user.xp || 0) + (correctCount * 50); // 50 XP per correct answer
    localStorage.setItem('userSession', JSON.stringify(user));
  }
}

window.resetQuiz = function() {
  document.getElementById('quizResultsContainer').classList.add('d-none');
  document.getElementById('quizSetupContainer').classList.remove('d-none');
};
