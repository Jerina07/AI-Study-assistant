/**
 * User-controlled subject helpers.
 * Frontend-only storage until the backend API is introduced.
 */

(function () {
  const STORAGE_KEY = 'studySphereSubjects';
  const PALETTE = ['#4F46E5', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#7C3AED'];

  function readSubjects() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      return [];
    }
  }

  function writeSubjects(subjects) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
    window.dispatchEvent(new CustomEvent('subjectsChanged', { detail: { subjects } }));
  }

  function normalizeName(name) {
    return String(name || '').trim().replace(/\s+/g, ' ');
  }

  function slugify(name) {
    return normalizeName(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  function createSubject(name, color) {
    const cleanName = normalizeName(name);
    if (!cleanName) throw new Error('Subject name is required.');

    const subjects = readSubjects();
    const exists = subjects.some(subject => subject.name.toLowerCase() === cleanName.toLowerCase());
    if (exists) throw new Error('A subject with this name already exists.');

    const subject = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      slug: slugify(cleanName) || `subject-${Date.now()}`,
      name: cleanName,
      color: color || PALETTE[subjects.length % PALETTE.length],
      createdAt: new Date().toISOString()
    };

    subjects.push(subject);
    writeSubjects(subjects);
    return subject;
  }

  function updateSubject(id, updates) {
    const subjects = readSubjects();
    const index = subjects.findIndex(subject => subject.id === id);
    if (index === -1) throw new Error('Subject not found.');

    const cleanName = normalizeName(updates.name);
    if (!cleanName) throw new Error('Subject name is required.');

    const duplicate = subjects.some(subject =>
      subject.id !== id && subject.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) throw new Error('A subject with this name already exists.');

    subjects[index] = {
      ...subjects[index],
      name: cleanName,
      slug: slugify(cleanName) || subjects[index].slug,
      color: updates.color || subjects[index].color,
      updatedAt: new Date().toISOString()
    };

    writeSubjects(subjects);
    return subjects[index];
  }

  function deleteSubject(id) {
    const subjects = readSubjects().filter(subject => subject.id !== id);
    writeSubjects(subjects);
  }

  function renderSubjectOptions(select, options = {}) {
    if (!select) return;
    const subjects = readSubjects();
    const placeholder = options.placeholder || 'Select subject...';
    const selectedId = options.selectedId || select.value;

    select.innerHTML = `<option value="">${placeholder}</option>` + subjects.map(subject =>
      `<option value="${subject.id}" ${subject.id === selectedId ? 'selected' : ''}>${subject.name}</option>`
    ).join('');
  }

  function renderSubjectFilter(container, activeId, onSelect) {
    if (!container) return;
    const subjects = readSubjects();
    const active = activeId || 'all';

    container.innerHTML = [
      `<button class="btn btn-sm ${active === 'all' ? 'btn-premium active' : 'btn-premium-outline'} px-3 filter-pill" data-subject="all">All Subjects</button>`,
      ...subjects.map(subject =>
        `<button class="btn btn-sm ${active === subject.id ? 'btn-premium active' : 'btn-premium-outline'} px-3 filter-pill" data-subject="${subject.id}">
          <span class="subject-color-dot" style="background:${subject.color}"></span>${subject.name}
        </button>`
      )
    ].join('');

    container.querySelectorAll('[data-subject]').forEach(button => {
      button.addEventListener('click', () => onSelect(button.dataset.subject));
    });
  }

  window.SubjectStore = {
    PALETTE,
    getAll: readSubjects,
    create: createSubject,
    update: updateSubject,
    delete: deleteSubject,
    renderOptions: renderSubjectOptions,
    renderFilter: renderSubjectFilter
  };
})();
