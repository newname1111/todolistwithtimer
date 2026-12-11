
// ToDoの追加・完了・削除
// 保存先は、このブラウザ内のlocalStorageです。
const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

// ToDoの読み込み
let todos = loadTodos();
render();

// ToDoの追加
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  todos.push({
    id: crypto.randomUUID(),
    text,
    completed: false
  });

  input.value = '';
  saveAndRender();
  input.focus();
});

function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  render();
}

// ToDo一覧の表示
function render() {
  list.replaceChildren();

  for (const todo of todos) {
    const item = document.createElement('li');
    item.className =
      'todo-item' + (todo.completed ? ' completed' : '');

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = Boolean(todo.completed);
    check.setAttribute(
      'aria-label',
      todo.text + 'を完了にする'
    );

    check.addEventListener('change', () => {
      todo.completed = check.checked;
      saveAndRender();
    });

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';
    deleteButton.setAttribute(
      'aria-label',
      todo.text + 'を削除'
    );

    deleteButton.addEventListener('click', () => {
      todos = todos.filter(
        item => item.id !== todo.id
      );

      saveAndRender();
    });

    item.append(check, text, deleteButton);
    list.append(item);
  }

  emptyMessage.hidden = todos.length > 0;
}


// ==============================
// 勉強タイマー
// ==============================

const timerDisplay = document.getElementById('timer-display');
const timerMinutes = document.getElementById('timer-minutes');
const timerStart = document.getElementById('timer-start');
const timerPause = document.getElementById('timer-pause');
const timerReset = document.getElementById('timer-reset');
const timerStatus = document.getElementById('timer-status');

let remainingSeconds = 25 * 60;
let endTime = null;
let timerInterval = null;
let isRunning = false;

// 秒数を「分:秒」の形式に変換して表示
function updateTimerDisplay() {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  timerDisplay.textContent =
    String(minutes).padStart(2, '0') + ':' +
    String(seconds).padStart(2, '0');
}

// 入力された時間を取得
function getInputSeconds() {
  const minutes = Number(timerMinutes.value);

  if (
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > 999
  ) {
    return null;
  }

  return minutes * 60;
}

// タイマーのボタン状態を更新
function updateTimerButtons() {
  timerStart.disabled = isRunning;
  timerPause.disabled = !isRunning;
  timerMinutes.disabled = isRunning;
}

// カウントダウン処理
function tick() {
  remainingSeconds = Math.max(
    0,
    Math.ceil((endTime - Date.now()) / 1000)
  );

  updateTimerDisplay();

  if (remainingSeconds <= 0) {
    finishTimer();
  }
}

// タイマー開始
timerStart.addEventListener('click', () => {
  if (isRunning) return;

  // 停止中に残り時間がなければ設定時間から開始
  if (remainingSeconds <= 0) {
    const seconds = getInputSeconds();

    if (seconds === null) {
      timerStatus.textContent =
        '1～999分の範囲で設定してください。';
      return;
    }

    remainingSeconds = seconds;
    updateTimerDisplay();
  }

  // 開始時刻ではなく終了時刻を基準にする
  // 画面の更新が遅れても時間がずれにくい
  endTime = Date.now() + remainingSeconds * 1000;

  isRunning = true;
  updateTimerButtons();

  timerStatus.textContent = '勉強中です。';

  tick();

  if (isRunning) {
    timerInterval = setInterval(tick, 200);
  }
});

// 一時停止
timerPause.addEventListener('click', () => {
  if (!isRunning) return;

  remainingSeconds = Math.max(
    0,
    Math.ceil((endTime - Date.now()) / 1000)
  );

  clearInterval(timerInterval);
  timerInterval = null;
  isRunning = false;

  updateTimerDisplay();
  updateTimerButtons();

  timerStatus.textContent = '一時停止中です。';
});

// リセット
timerReset.addEventListener('click', () => {
  clearInterval(timerInterval);
  timerInterval = null;

  isRunning = false;

  const seconds = getInputSeconds();

  if (seconds === null) {
    remainingSeconds = 0;
    timerStatus.textContent =
      '1～999分の範囲で設定してください。';
  } else {
    remainingSeconds = seconds;
    timerStatus.textContent =
      'タイマーをリセットしました。';
  }

  endTime = null;

  updateTimerDisplay();
  updateTimerButtons();
});

// 設定時間を変更したとき
timerMinutes.addEventListener('input', () => {
  if (isRunning) return;

  const seconds = getInputSeconds();

  if (seconds === null) {
    remainingSeconds = 0;
    timerStatus.textContent =
      '1～999分の範囲で設定してください。';
  } else {
    remainingSeconds = seconds;
    timerStatus.textContent =
      '設定時間を変更しました。';
  }

  updateTimerDisplay();
});

// タイマー終了
function finishTimer() {
  clearInterval(timerInterval);
  timerInterval = null;

  remainingSeconds = 0;
  isRunning = false;
  endTime = null;

  updateTimerDisplay();
  updateTimerButtons();

  timerStatus.textContent =
    '時間になりました。お疲れさまでした！';
}

// 初期表示
updateTimerDisplay();
updateTimerButtons();
