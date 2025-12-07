import React from 'react';
import '../assets/css/main.css';
import '../assets/css/components.css';
import '../assets/css/todos.css';
import '../assets/css/statistics.css';
import '../assets/css/achievements.css';
import '../assets/css/responsive.css';

// Importing audio so bundlers (webpack/vite) can include it. If you don't use a bundler
// you can change the src to a public path like '/assets/music/music.mp3'.
import music from '../assets/music/music.mp3';

export default function App() {
  return (
    <div className="app-root">
      <div className="background-overlay"></div>
      <div className="background-transition"></div>
      <div id="lamp-overlay"></div>

      {/* Lamp Toggle Button (Top Left Corner) */}
      <div className="lamp-toggle">
        <button id="lamp-toggle-btn" className="lamp-toggle-btn" title="Toggle Theme">
          <span className="lamp-icon">💡</span>
        </button>
      </div>

      {/* Notepad (Below Lamp Toggle) */}
      <div className="notepad-container">
        <button id="notepad-toggle-btn" className="notepad-toggle-btn" title="Toggle Notepad (Alt + N)">
          <span className="notepad-icon">📝</span>
        </button>
        <div id="notepad-panel" className="notepad-panel">
          <div className="notepad-header">
            <h3>📝 Quick Notes</h3>
            <button id="close-notepad" className="close-btn">&times;</button>
          </div>
          <div className="notepad-content">
            <textarea id="notepad-textarea" placeholder="Write your important notes here..."></textarea>
            <div className="notepad-actions">
              <button id="clear-notes" className="notepad-action-btn">Clear</button>
              <span className="character-count">0 characters</span>
            </div>
          </div>
        </div>
      </div>

      {/* Music Player (Bottom Left Corner) */}
      <div className="music-player">
        <button id="music-toggle" className="music-btn" title="Toggle Background Music">
          <span className="speaker-icon">🔊</span>
        </button>
        <audio id="background-music" loop>
          <source src={music} type="audio/mpeg" />
          Your browser does not support the audio element.
        </audio>
      </div>

      {/* Settings Menu Container */}
      <div className="settings-menu-container">
        <div className="settings-toggle">
          <button id="settings-toggle-btn" className="settings-toggle-btn" title="Settings Menu">
            <span className="settings-icon">⚙️</span>
          </button>
        </div>

        <div className="stats-toggle settings-item" data-position="stats">
          <button id="stats-toggle-btn" className="stats-toggle-btn" title="Toggle Statistics">
            <span className="stats-icon">📊</span>
          </button>
        </div>

        <div className="achievements-toggle settings-item" data-position="achievements">
          <button id="achievements-toggle-btn" className="achievements-toggle-btn" title="Toggle Achievements">
            <span className="achievements-icon">🏆</span>
          </button>
        </div>

        <div className="todo-toggle settings-item" data-position="todo">
          <button id="todo-toggle-btn" className="todo-toggle-btn" title="Toggle To-Do List">
            <span className="todo-icon">📝</span>
          </button>
        </div>
      </div>

      {/* Statistics Panel */}
      <div id="stats-panel" className="stats-panel">
        <div className="stats-header">
          <h2>📊 Statistics</h2>
          <button id="close-stats" className="close-btn">&times;</button>
        </div>

        <div className="stats-content">
          <div className="stats-section">
            <h3>📅 Today</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">🍅 Sessions</span>
                <span className="stat-value" id="today-sessions">0</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">☕ Short Breaks</span>
                <span className="stat-value" id="today-short-breaks">0</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">🌟 Long Breaks</span>
                <span className="stat-value" id="today-long-breaks">0</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">⏱️ Total Time</span>
                <span className="stat-value" id="today-time">0m</span>
              </div>
            </div>
          </div>

          <div className="stats-section">
            <h3>📆 This Week</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">🍅 Sessions</span>
                <span className="stat-value" id="week-sessions">0</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">☕ Short Breaks</span>
                <span className="stat-value" id="week-short-breaks">0</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">🌟 Long Breaks</span>
                <span className="stat-value" id="week-long-breaks">0</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">⏱️ Total Time</span>
                <span className="stat-value" id="week-time">0m</span>
              </div>
            </div>
          </div>

          <div className="stats-section">
            <h3>🏆 All Time</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">🍅 Sessions</span>
                <span className="stat-value" id="alltime-sessions">0</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">☕ Short Breaks</span>
                <span className="stat-value" id="alltime-short-breaks">0</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">🌟 Long Breaks</span>
                <span className="stat-value" id="alltime-long-breaks">0</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">⏱️ Total Time</span>
                <span className="stat-value" id="alltime-time">0m</span>
              </div>
            </div>
          </div>

          <div className="stats-section">
            <h3>📋 Time by Category</h3>
            <div className="category-stats">
              <div className="category-item">
                <span className="category-label">📚 Study</span>
                <span className="category-value" id="category-study">0m</span>
              </div>
              <div className="category-item">
                <span className="category-label">💼 Work</span>
                <span className="category-value" id="category-work">0m</span>
              </div>
              <div className="category-item">
                <span className="category-label">🏠 Personal</span>
                <span className="category-value" id="category-personal">0m</span>
              </div>
              <div className="category-item">
                <span className="category-label">💪 Exercise</span>
                <span className="category-value" id="category-exercise">0m</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Achievements Panel */}
      <div id="achievements-panel" className="achievements-panel">
        <div className="achievements-header">
          <h2>🏆 Achievements</h2>
          <button id="close-achievements" className="close-btn">&times;</button>
        </div>

        <div className="achievements-content">
          <div className="achievement-categories">
            <button className="category-filter active" data-category="all">All</button>
            <button className="category-filter" data-category="tasks">Tasks</button>
            <button className="category-filter" data-category="sessions">Sessions</button>
            <button className="category-filter" data-category="streaks">Streaks</button>
            <button className="category-filter" data-category="special">Special</button>
          </div>

          <div className="achievements-grid" id="achievements-grid">
            {/* Achievements will be dynamically added here */}
          </div>

          <div className="achievement-summary">
            <div className="summary-item">
              <span className="summary-label">🏅 Unlocked</span>
              <span className="summary-value" id="unlocked-count">0</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">📊 Total</span>
              <span className="summary-value" id="total-achievements">0</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">⭐ Progress</span>
              <span className="summary-value" id="achievement-progress">0%</span>
            </div>
          </div>
        </div>
      </div>

      {/* To-Do List Panel */}
      <div id="todo-panel" className="todo-panel">
        <div className="todo-header">
          <h2>To-Do List</h2>
          <button id="close-todo" className="close-btn">&times;</button>
        </div>

        <div className="todo-input-section">
          <input type="text" id="todo-input" placeholder="Add a new goal..." maxLength={100} />
          <select id="todo-category">
            <option value="study">📚 Study</option>
            <option value="work">💼 Work</option>
            <option value="personal">🏠 Personal</option>
            <option value="exercise">💪 Exercise</option>
          </select>
          <button id="add-todo" className="add-todo-btn">Add</button>
        </div>

        <div className="todo-stats">
          <div className="progress-section">
            <div className="progress-info">
              <span className="progress-text">
                <span id="completed-count">0</span> of <span id="total-count">0</span> tasks completed
              </span>
              <span className="progress-percentage" id="progress-percentage">0%</span>
            </div>
            <div className="progress-bar-container">
              <div className="progress-bar" id="progress-bar">
                <div className="progress-bar-fill" id="progress-bar-fill"></div>
                <div className="progress-bar-glow"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="todo-list-container">
          <ul id="todo-list" className="todo-list">
            {/* Tasks will be dynamically added here */}
          </ul>
        </div>

        <div className="todo-actions">
          <button id="clear-completed" className="action-btn">Clear Completed</button>
          <button id="clear-all" className="action-btn danger">Clear All</button>
        </div>
      </div>

      <div className="container">
        <h1 className="title">Pomodoro Timer</h1>
        <hr />

        <div className="mode-selector">
          <button className="mode-btn active" data-mode="session" data-duration="1500">Session</button>
          <button className="mode-btn" data-mode="short-break" data-duration="300">Short Break</button>
          <button className="mode-btn" data-mode="long-break" data-duration="1200">Long Break</button>
        </div>

        <p className="timer" id="timer">25:00</p>

        <div className="button-wrapper">
          <button id="start">Start</button>
          <button id="stop">Stop</button>
          <button id="reset">Reset</button>
        </div>
      </div>
    </div>
  );
}
