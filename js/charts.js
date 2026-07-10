/**
 * AI Study Assistant - Charts Management (Chart.js Engine)
 */

let charts = {};

document.addEventListener('DOMContentLoaded', () => {
  initAllCharts();

  // Listen to themeChanged event from app.js to update chart text and grid colors
  window.addEventListener('themeChanged', (e) => {
    updateChartsTheme(e.detail.theme);
  });
});

/**
 * Initialize charts on current page based on canvas existence
 */
function initAllCharts() {
  const isDark = document.documentElement.getAttribute('data-bs-theme') === 'dark';
  const textColors = isDark ? '#9CA3AF' : '#4B5563';
  const gridColors = isDark ? '#1F2937' : '#E5E7EB';

  Chart.defaults.color = textColors;
  Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";
  Chart.defaults.font.size = 11;

  // 1. Weekly Study Progress (Dashboard & Progress Page)
  const studyProgressCanvas = document.getElementById('studyProgressChart');
  if (studyProgressCanvas) {
    charts.studyProgress = new Chart(studyProgressCanvas, {
      type: 'bar',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Study Hours',
          data: [2.5, 4.0, 1.5, 3.2, 5.0, 6.5, 2.0],
          backgroundColor: '#4F46E5',
          borderRadius: 8,
          hoverBackgroundColor: '#7C3AED'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: textColors } },
          y: { grid: { color: gridColors }, ticks: { color: textColors } }
        }
      }
    });
  }

  // 2. Quiz Performance (Dashboard & Progress Page)
  const quizPerfCanvas = document.getElementById('quizPerfChart');
  if (quizPerfCanvas) {
    charts.quizPerf = new Chart(quizPerfCanvas, {
      type: 'line',
      data: {
        labels: ['Quiz 1', 'Quiz 2', 'Quiz 3', 'Quiz 4', 'Quiz 5', 'Quiz 6'],
        datasets: [{
          label: 'Accuracy (%)',
          data: [70, 85, 60, 90, 80, 95],
          borderColor: '#06B6D4',
          backgroundColor: 'rgba(6, 182, 212, 0.1)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#06B6D4',
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: textColors } },
          y: { 
            grid: { color: gridColors }, 
            ticks: { color: textColors },
            min: 0,
            max: 100
          }
        }
      }
    });
  }

  // 3. Subject Performance (Dashboard & Progress Page)
  const subjectPerfCanvas = document.getElementById('subjectPerfChart');
  if (subjectPerfCanvas) {
    charts.subjectPerf = new Chart(subjectPerfCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Computer Science', 'Mathematics', 'Physics', 'Chemistry'],
        datasets: [{
          data: [40, 25, 20, 15],
          backgroundColor: ['#4F46E5', '#7C3AED', '#06B6D4', '#F59E0B'],
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: textColors,
              usePointStyle: true,
              padding: 15
            }
          }
        }
      }
    });
  }

  // 4. Monthly Progress (Progress Page Only)
  const monthlyProgressCanvas = document.getElementById('monthlyProgressChart');
  if (monthlyProgressCanvas) {
    charts.monthlyProgress = new Chart(monthlyProgressCanvas, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Total Study Hours',
          data: [45, 62, 58, 80, 95, 110],
          borderColor: '#7C3AED',
          backgroundColor: 'rgba(124, 58, 237, 0.05)',
          tension: 0.3,
          fill: true,
          pointBackgroundColor: '#7C3AED'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: textColors } },
          y: { grid: { color: gridColors }, ticks: { color: textColors } }
        }
      }
    });
  }
}

/**
 * Update chart options dynamically on theme switch
 */
function updateChartsTheme(theme) {
  const isDark = theme === 'dark';
  const textColors = isDark ? '#9CA3AF' : '#4B5563';
  const gridColors = isDark ? '#1F2937' : '#E5E7EB';

  Chart.defaults.color = textColors;

  Object.values(charts).forEach(chart => {
    if (chart.options.scales) {
      if (chart.options.scales.x) {
        if (chart.options.scales.x.ticks) chart.options.scales.x.ticks.color = textColors;
      }
      if (chart.options.scales.y) {
        if (chart.options.scales.y.grid) chart.options.scales.y.grid.color = gridColors;
        if (chart.options.scales.y.ticks) chart.options.scales.y.ticks.color = textColors;
      }
    }
    
    // Update legend font colors
    if (chart.options.plugins && chart.options.plugins.legend && chart.options.plugins.legend.labels) {
      chart.options.plugins.legend.labels.color = textColors;
    }

    chart.update();
  });
}
