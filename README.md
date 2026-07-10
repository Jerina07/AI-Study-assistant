# 🎓 StudySphere AI — Frontend

> **A premium AI-Powered Study Assistant** built as a production-quality SaaS frontend for a Generative AI & LLM internship project.

![StudySphere AI](https://img.shields.io/badge/StudySphere-AI%20Study%20Assistant-4F46E5?style=for-the-badge&logo=graduation-cap)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=flat-square&logo=bootstrap&logoColor=white)

---

## 🚀 Quick Start

Open `index.html` in any modern browser — **no build step required**.

```bash
# Option 1: Open directly
start index.html

# Option 2: Using VS Code Live Server (recommended)
# Right-click index.html → Open with Live Server

# Option 3: Using Python
python -m http.server 8000
# Then visit http://localhost:8000
```

---

## 📁 Project Structure

```
AIstudyassi/
│
├── index.html          ← Landing Page (Hero, Features, Testimonials)
├── login.html          ← Login Page
├── register.html       ← Registration Page
├── dashboard.html      ← Main Dashboard (Stats + Charts)
├── materials.html      ← Study Materials Upload & Management
├── chat.html           ← AI Chat Interface (GPT-style)
├── summaries.html      ← AI-Generated Summaries Library
├── quiz.html           ← Interactive Quiz Arena
├── flashcards.html     ← 3D Flashcard Study System
├── planner.html        ← AI Study Planner & Task Manager
├── progress.html       ← Progress Analytics & Achievements
├── settings.html       ← User Settings & Preferences
│
├── css/
│   ├── style.css       ← Global theme variables, typography, animations
│   ├── auth.css        ← Login/Register page styles
│   ├── dashboard.css   ← Sidebar, header, cards, flashcard flip, chat bubbles
│   └── responsive.css  ← Mobile/tablet responsive overrides
│
├── js/
│   ├── app.js          ← Theme toggle, sidebar toggle, toast notifications
│   ├── auth.js         ← Form validation, password strength, session mock
│   ├── dashboard.js    ← Dashboard stats, notifications
│   ├── chat.js         ← AI chat mock streaming, quick actions
│   ├── quiz.js         ← MCQ engine, timer, scoring, review
│   ├── planner.js      ← Schedule generator, task tracker
│   └── charts.js       ← Chart.js initializations for dashboard
│
└── README.md           ← You are here
```

---

## 🌟 Features

### 🏠 Landing Page
- Animated hero section with gradient CTAs
- Feature cards with hover glow effects
- "How It Works" step timeline
- Testimonials carousel
- Responsive navbar with theme toggle

### 🔐 Authentication
- Login & registration forms with real-time validation
- Password strength indicator (4-level bar)
- Password visibility toggle
- Toast notifications for feedback

### 📊 Dashboard
- 4 key stat widgets (Documents, Quizzes, Study Hours, Streak)
- 3 interactive Chart.js charts:
  - Weekly Study Progress (Bar)
  - Subject Performance (Doughnut)
  - Quiz Accuracy Trends (Line)
- Quick AI action shortcuts

### 📚 Study Materials
- Drag-and-drop file upload zone
- File type filtering (PDF, DOCX, PPTX, TXT)
- Search and subject filtering
- File card grid with View/Delete actions

### 💬 AI Chat
- ChatGPT-style interface with streaming text simulation
- Chat history sidebar
- Quick action shortcuts (Summarize, Explain, Quiz, Flashcards)
- Typing indicator animation

### 📝 Summaries
- Summary cards with subject, word count, date
- Copy, Download, Delete, View actions
- Search and filter functionality

### 🧠 Quiz Arena
- Setup screen: subject, difficulty, question count
- Timed MCQ engine with countdown clock
- Progress tracker, answer selection states
- Results screen with performance review

### 🃏 Flashcards
- 3D CSS flip animation on click
- Grid layout with subject filtering
- Study Mode overlay: navigate cards, track progress
- CRUD: Create, Favorite, Delete cards

### 📅 Study Planner
- AI schedule generator form (subject, exam date, daily hours, intensity)
- Interactive weekly calendar view
- Daily schedule timeline
- Task manager with priority levels and progress ring

### 🏆 Progress & Achievements
- 4 progress stat cards with animated progress bars
- Weekly bar chart + Monthly line chart + Quiz doughnut chart
- Subject Mastery bars (5 subjects)
- 90-day activity heatmap
- 12 achievement badges (7 earned, 5 locked)
- Weekly leaderboard with avatars

### ⚙️ Settings
- Tabbed navigation: Profile · Preferences · Notifications · Study · Security · Account
- Avatar display + profile editing form
- Dark/Light/Auto theme switcher
- Accent color palette
- Notification preference toggles
- Password change with strength meter + visibility toggle
- 2FA setup button
- Active sessions manager
- Account deletion with confirmation dialog

---

## 🎨 Design System

| Token | Value |
|---|---|
| Primary | `#4F46E5` (Indigo) |
| Secondary | `#7C3AED` (Purple) |
| Accent | `#06B6D4` (Cyan) |
| Dark BG | `#0B0F19` |
| Card BG (dark) | `#111827` |
| Light BG | `#F9FAFB` |
| Font | Inter · Plus Jakarta Sans |

### CSS Variables (in `css/style.css`)
```css
--color-primary, --color-secondary, --color-accent
--bg-body, --bg-surface, --bg-surface-hover
--text-primary, --text-secondary, --text-muted
--border-color, --card-shadow, --glass-bg
```

---

## 🔌 Backend Integration Readiness

This frontend is architected for easy integration with:

| Technology | Integration Point |
|---|---|
| **FastAPI** | Replace mock fetch calls in `chat.js`, `quiz.js` with real API endpoints |
| **Gemini API** | Wire AI responses in `chat.js` streaming section |
| **LangChain** | Connect Q&A and summarization endpoints |
| **ChromaDB** | Vector search results for chat context |
| **PostgreSQL** | User auth, quiz history, materials library |

Key integration locations:
- `js/chat.js` → `sendMessage()` function — replace mock responses with `fetch('/api/chat')`
- `js/auth.js` → `handleLogin()` / `handleRegister()` — replace with `fetch('/api/auth/...')`
- `materials.html` → dropzone upload handler — replace with `fetch('/api/upload', { method: 'POST', body: formData })`
- `js/quiz.js` → quiz data source — replace `quizData` array with `fetch('/api/quiz/generate')`

---

## 📦 External Dependencies (CDN — no install needed)

| Library | Version | Purpose |
|---|---|---|
| Bootstrap | 5.3.3 | Responsive grid, components, utilities |
| Font Awesome | 6.6.0 | Icons throughout the UI |
| Chart.js | Latest | Dashboard & progress charts |
| Google Fonts | Inter, Plus Jakarta Sans | Typography |

---

## 🛠️ Browser Support

| Browser | Support |
|---|---|
| Chrome 90+ | ✅ Full |
| Edge 90+ | ✅ Full |
| Firefox 88+ | ✅ Full |
| Safari 14+ | ✅ Full |
| Mobile Chrome | ✅ Responsive |
| Mobile Safari | ✅ Responsive |

---

## 📱 Responsive Breakpoints

| Breakpoint | Layout |
|---|---|
| `< 768px` | Sidebar hidden, mobile hamburger menu |
| `768px–1024px` | Tablet: sidebar collapsible |
| `> 1024px` | Full sidebar + content layout |

---

## 👨‍💻 Author

**Alex Johnson** — 3rd Year Computer Science Engineering Student  
Built for: Generative AI & LLM Internship Project  
Stack: HTML5 · CSS3 · Vanilla JS · Bootstrap 5 · Chart.js

---

> *"Learn smarter with AI. StudySphere adapts to you."*
