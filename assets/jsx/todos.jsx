import React, { useState, useMemo } from "react";

const categoryIcons = {
  study: "📚",
  work: "💼",
  personal: "🏠",
  exercise: "💪"
};

const escapeHtml = (text) => {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
};

const TodosPanel = () => {
  const [todos, setTodos] = useState([]);
  const [todoText, setTodoText] = useState("");
  const [category, setCategory] = useState("study");
  const [isOpen, setIsOpen] = useState(false);
  const [nextId, setNextId] = useState(1);

  const stats = useMemo(() => {
    const completed = todos.filter((t) => t.completed).length;
    const total = todos.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percentage, incomplete: total - completed };
  }, [todos]);

  const saveTodos = () => {
    console.log("📝 Todos updated (no persistence)");
  };

  const handleTogglePanel = () => {
    const opening = !isOpen;
    setIsOpen((prev) => !prev);

    if (opening) {
      if (window.trackPanelOpen) window.trackPanelOpen("todos");
    } else {
      if (window.trackPanelClose) window.trackPanelClose("todos");
    }
  };

  const handleClosePanel = () => {
    setIsOpen(false);
    if (window.trackPanelClose) window.trackPanelClose("todos");
  };

  const checkFirstTaskAchievement = (updatedTodos) => {
    const completedTasksCount = updatedTodos.filter((t) => t.completed).length;
    if (completedTasksCount === 1) {
      if (window.achievements && !window.achievements["first_task"]) {
        window.achievements["first_task"] = {
          unlockedAt: new Date().toISOString(),
          progress: 1
        };
        if (window.saveAchievements) window.saveAchievements();

        if (
          window.achievementDefinitions &&
          window.showAchievementNotification
        ) {
          const firstTaskAchievement = window.achievementDefinitions.find(
            (a) => a.id === "first_task"
          );
          if (firstTaskAchievement) {
            window.showAchievementNotification([firstTaskAchievement]);
          }
        }
      }
    }
  };

  const handleAddTodo = () => {
    const text = todoText.trim();
    if (!text) return;

    const todo = {
      id: nextId,
      text,
      category,
      completed: false,
      createdAt: new Date().toISOString()
    };

    const updatedTodos = [todo, ...todos];
    setTodos(updatedTodos);
    setNextId((id) => id + 1);
    setTodoText("");
    saveTodos();
    console.log("➕ Todo added:", todo);
  };

  const handleToggleCompletion = (id) => {
    const updatedTodos = todos.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );

    const before = todos.find((t) => t.id === id);
    const after = updatedTodos.find((t) => t.id === id);

    if (before && !before.completed && after.completed) {
      checkFirstTaskAchievement(updatedTodos);
      if (window.checkAchievements) window.checkAchievements();
    }

    setTodos(updatedTodos);
    saveTodos();
    console.log("✅ Todo toggled:", after);
  };

  const handleDeleteTodo = (id) => {
    const updatedTodos = todos.filter((t) => t.id !== id);
    setTodos(updatedTodos);
    saveTodos();
    console.log("🗑️ Todo deleted:", id);
  };

  const handleClearCompleted = () => {
    const updatedTodos = todos.filter((t) => !t.completed);
    setTodos(updatedTodos);
    saveTodos();
    console.log("🧹 Completed todos cleared");
  };

  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to delete all todos?")) {
      setTodos([]);
      saveTodos();
      console.log("🧹 All todos cleared");
    }
  };

  const progressBarStyle = { width: `${stats.percentage}%` };

  return (
    <>
      {/* Toggle button (use the same markup/classes as your HTML) */}
      <div className="todo-toggle settings-item" data-position="todo">
        <button
          id="todo-toggle-btn"
          className="todo-toggle-btn"
          title="Toggle To-Do List"
          onClick={handleTogglePanel}
        >
          <span className="todo-icon">📝</span>
        </button>
      </div>

      <div
        id="todo-panel"
        className={`todo-panel ${isOpen ? "active" : ""}`}
      >
        <div className="todo-header">
          <h2>To-Do List</h2>
          <button id="close-todo" className="close-btn" onClick={handleClosePanel}>
            &times;
          </button>
        </div>

        <div className="todo-input-section">
          <input
            type="text"
            id="todo-input"
            placeholder="Add a new goal..."
            maxLength={100}
            value={todoText}
            onChange={(e) => setTodoText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddTodo();
            }}
          />
          <select
            id="todo-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="study">📚 Study</option>
            <option value="work">💼 Work</option>
            <option value="personal">🏠 Personal</option>
            <option value="exercise">💪 Exercise</option>
          </select>
          <button
            id="add-todo"
            className="add-todo-btn"
            onClick={handleAddTodo}
          >
            Add
          </button>
        </div>

        <div className="todo-stats">
          <div className="progress-section">
            <div className="progress-info">
              <span className="progress-text">
                <span id="completed-count">{stats.completed}</span> of{" "}
                <span id="total-count">{stats.total}</span> tasks completed
              </span>
              <span
                className="progress-percentage"
                id="progress-percentage"
              >
                {stats.percentage}%
              </span>
            </div>
            <div className="progress-bar-container">
              <div className="progress-bar" id="progress-bar">
                <div
                  className={`progress-bar-fill ${
                    stats.percentage === 100 && stats.total > 0
                      ? "completed"
                      : ""
                  }`}
                  id="progress-bar-fill"
                  style={progressBarStyle}
                />
                <div className="progress-bar-glow"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="todo-list-container">
          <div id="todo-list" className="todo-list">
            {todos.length === 0 ? (
              <div className="todo-empty">
                <div className="todo-empty-icon">📝</div>
                <div className="todo-empty-text">No tasks yet</div>
                <div className="todo-empty-subtext">
                  Add your first task to get started!
                </div>
              </div>
            ) : (
              todos.map((todo) => (
                <div
                  key={todo.id}
                  className={`todo-item ${todo.completed ? "completed" : ""}`}
                >
                  <div
                    className={`todo-checkbox ${
                      todo.completed ? "checked" : ""
                    }`}
                    onClick={() => handleToggleCompletion(todo.id)}
                  />
                  <div className="todo-content">
                    <div
                      className="todo-text"
                      dangerouslySetInnerHTML={{
                        __html: escapeHtml(todo.text)
                      }}
                    />
                    <div className="todo-category">
                      {categoryIcons[todo.category] || "📝"} {todo.category}
                    </div>
                  </div>
                  <button
                    className="todo-delete"
                    onClick={() => handleDeleteTodo(todo.id)}
                  >
                    &times;
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="todo-actions">
          <button
            id="clear-completed"
            className="action-btn"
            onClick={handleClearCompleted}
          >
            Clear Completed
          </button>
          <button
            id="clear-all"
            className="action-btn danger"
            onClick={handleClearAll}
          >
            Clear All
          </button>
        </div>
      </div>
    </>
  );
};

export default TodosPanel;
