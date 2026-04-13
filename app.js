const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todos-list');
const stats = document.getElementById('stats');
const offlineBanner = document.getElementById('offline-banner');

// ─── Офлайн-баннер ────────────────────────────────────────────────────────────
function updateOnlineStatus() {
  offlineBanner.style.display = navigator.onLine ? 'none' : 'block';
}
window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);
updateOnlineStatus();

// ─── Работа с localStorage ────────────────────────────────────────────────────
function getTodos() {
  return JSON.parse(localStorage.getItem('todos') || '[]');
}

function saveTodos(todos) {
  localStorage.setItem('todos', JSON.stringify(todos));
}

// ─── Рендер списка ────────────────────────────────────────────────────────────
function render() {
  const todos = getTodos();
  const done = todos.filter(t => t.done).length;

  stats.innerHTML = todos.length > 0
    ? `Всего: <span>${todos.length}</span> · Выполнено: <span>${done}</span> · Осталось: <span>${todos.length - done}</span>`
    : '';

  if (todos.length === 0) {
    list.innerHTML = '<div class="empty">Задач пока нет. Добавьте первую!</div>';
    return;
  }

  list.innerHTML = todos.map((todo, index) => `
    <li class="todo-item">
      <input
        type="checkbox"
        ${todo.done ? 'checked' : ''}
        onchange="toggleTodo(${index})"
      />
      <span class="todo-text ${todo.done ? 'done' : ''}">${todo.text}</span>
      <button class="todo-delete" onclick="deleteTodo(${index})">×</button>
    </li>
  `).join('');
}

// ─── Добавить задачу ──────────────────────────────────────────────────────────
function addTodo(text) {
  const todos = getTodos();
  todos.push({ text, done: false });
  saveTodos(todos);
  render();
}

// ─── Отметить выполненной ─────────────────────────────────────────────────────
function toggleTodo(index) {
  const todos = getTodos();
  todos[index].done = !todos[index].done;
  saveTodos(todos);
  render();
}

// ─── Удалить задачу ───────────────────────────────────────────────────────────
function deleteTodo(index) {
  const todos = getTodos();
  todos.splice(index, 1);
  saveTodos(todos);
  render();
}

// ─── Обработка формы ─────────────────────────────────────────────────────────
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (text) {
    addTodo(text);
    input.value = '';
  }
});

// ─── Первый рендер ────────────────────────────────────────────────────────────
render();

// ─── Регистрация Service Worker ───────────────────────────────────────────────
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker зарегистрирован:', reg.scope);
    } catch (err) {
      console.error('Ошибка регистрации Service Worker:', err);
    }
  });
}