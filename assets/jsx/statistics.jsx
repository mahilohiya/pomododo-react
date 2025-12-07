import React, { useState, useMemo, useCallback } from "react";

const createEmptyStatistics = () => ({
  sessions: [],
  shortBreaks: [],
  longBreaks: [],
  totalTimeSpent: {
    study: 0,
    work: 0,
    personal: 0,
    exercise: 0
  },
  dailyStats: {},
  createdAt: new Date().toISOString()
});

const defaultDayStats = { sessions: 0, shortBreaks: 0, longBreaks: 0, totalTime: 0 };

const StatisticsPanel = () => {
  const [statistics, setStatistics] = useState(createEmptyStatistics);
  const [isOpen, setIsOpen] = useState(false);

  const formatTime = useCallback(
    (seconds) => {
      if (window.formatTime) return window.formatTime(seconds);
      return `${Math.floor(seconds / 60)}m`;
    },
    []
  );

  const getCurrentDateString = () =>
    window.getCurrentDateString
      ? window.getCurrentDateString()
      : new Date().toDateString();

  const getThisWeekDates = () =>
    window.getThisWeekDates
      ? window.getThisWeekDates()
      : [getCurrentDateString()];

  const saveStatistics = (updated) => {
    console.log("📊 Statistics updated (no persistence)");
    // here you could optionally sync to localStorage
  };

  const trackCompletedSession = useCallback(
    (mode) => {
      const now = new Date();
      const today = now.toDateString();
      const defaultTime = window.getDefaultTime ? window.getDefaultTime() : 1500;

      const sessionData = {
        mode,
        completedAt: now.toISOString(),
        duration: defaultTime,
        date: today
      };

      setStatistics((prev) => {
        const next = { ...prev };

        // arrays
        if (mode === "session") {
          next.sessions = [...next.sessions, sessionData];

          const activeCategory = window.getCurrentTaskCategory
            ? window.getCurrentTaskCategory()
            : "study";
          if (activeCategory) {
            next.totalTimeSpent = {
              ...next.totalTimeSpent,
              [activeCategory]:
                (next.totalTimeSpent[activeCategory] || 0) + defaultTime
            };
          }
        } else if (mode === "short-break") {
          next.shortBreaks = [...next.shortBreaks, sessionData];
        } else if (mode === "long-break") {
          next.longBreaks = [...next.longBreaks, sessionData];
        }

        // daily stats
        const existingDay = next.dailyStats[today] || { ...defaultDayStats };
        const updatedDay = { ...existingDay };

        if (mode === "session") {
          updatedDay.sessions += 1;
          updatedDay.totalTime += defaultTime;
        } else if (mode === "short-break") {
          updatedDay.shortBreaks += 1;
        } else if (mode === "long-break") {
          updatedDay.longBreaks += 1;
        }

        next.dailyStats = {
          ...next.dailyStats,
          [today]: updatedDay
        };

        saveStatistics(next);
        console.log("📈 Session tracked:", sessionData);
        return next;
      });
    },
    []
  );

  // expose tracking globally if you still want to call it from timer module
  window.trackCompletedSession = trackCompletedSession;

  const todayStats = useMemo(() => {
    const today = getCurrentDateString();
    return statistics.dailyStats[today] || { ...defaultDayStats };
  }, [statistics.dailyStats]);

  const weekStats = useMemo(() => {
    const thisWeek = getThisWeekDates();
    return thisWeek.reduce(
      (acc, date) => {
        const dayStats = statistics.dailyStats[date] || { ...defaultDayStats };
        acc.sessions += dayStats.sessions;
        acc.shortBreaks += dayStats.shortBreaks;
        acc.longBreaks += dayStats.longBreaks;
        acc.totalTime += dayStats.totalTime;
        return acc;
      },
      { sessions: 0, shortBreaks: 0, longBreaks: 0, totalTime: 0 }
    );
  }, [statistics.dailyStats]);

  const allTimeStats = useMemo(
    () => ({
      sessions: statistics.sessions.length,
      shortBreaks: statistics.shortBreaks.length,
      longBreaks: statistics.longBreaks.length,
      totalTime: Object.values(statistics.totalTimeSpent).reduce(
        (a, b) => a + b,
        0
      )
    }),
    [statistics.sessions, statistics.shortBreaks, statistics.longBreaks, statistics.totalTimeSpent]
  );

  const categoryStats = useMemo(
    () => ({ ...statistics.totalTimeSpent }),
    [statistics.totalTimeSpent]
  );

  const getProductivityStreak = () => {
    const dates = Object.keys(statistics.dailyStats).sort().reverse();
    let streak = 0;
    for (const date of dates) {
      const dayStats = statistics.dailyStats[date];
      if (dayStats.sessions > 0) streak++;
      else break;
    }
    return streak;
  };

  const getMostProductiveDay = () => {
    let maxSessions = 0;
    let mostProductiveDay = null;
    Object.entries(statistics.dailyStats).forEach(([date, stats]) => {
      if (stats.sessions > maxSessions) {
        maxSessions = stats.sessions;
        mostProductiveDay = date;
      }
    });
    return { date: mostProductiveDay, sessions: maxSessions };
  };

  // Optionally expose getters globally if other modules still use them
  window.getStatistics = () => statistics;
  window.getTodayStats = () => todayStats;
  window.getWeekStats = () => weekStats;
  window.getAllTimeStats = () => allTimeStats;
  window.getCategoryStats = () => categoryStats;
  window.getProductivityStreak = getProductivityStreak;
  window.getMostProductiveDay = getMostProductiveDay;

  const resetStatistics = () => {
    if (window.confirm("Are you sure you want to reset all statistics? This cannot be undone.")) {
      const fresh = createEmptyStatistics();
      setStatistics(fresh);
      saveStatistics(fresh);
      console.log("🔄 Statistics reset");
    }
  };

  const exportStatistics = () => {
    const dataStr = JSON.stringify(statistics, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `pomodoro-statistics-${new Date()
      .toISOString()
      .split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    console.log("📤 Statistics exported");
  };

  const togglePanel = () => {
    const opening = !isOpen;
    setIsOpen(opening);
    if (opening) {
      if (window.trackPanelOpen) window.trackPanelOpen("statistics");
    } else {
      if (window.trackPanelClose) window.trackPanelClose("statistics");
    }
  };

  const closePanel = () => {
    setIsOpen(false);
    if (window.trackPanelClose) window.trackPanelClose("statistics");
  };

  return (
    <>
      {/* Toggle button (same place as original HTML) */}
      <div className="stats-toggle settings-item" data-position="stats">
        <button
          id="stats-toggle-btn"
          className="stats-toggle-btn"
          title="Toggle Statistics"
          onClick={togglePanel}
        >
          <span className="stats-icon">📊</span>
        </button>
      </div>

      <div
        id="stats-panel"
        className={`stats-panel ${isOpen ? "active" : ""}`}
      >
        <div className="stats-header">
          <h2>📊 Statistics</h2>
          <button id="close-stats" className="close-btn" onClick={closePanel}>
            &times;
          </button>
        </div>

        <div className="stats-content">
          {/* Today */}
          <div className="stats-section">
            <h3>📅 Today</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">🍅 Sessions</span>
                <span className="stat-value" id="today-sessions">
                  {todayStats.sessions}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">☕ Short Breaks</span>
                <span className="stat-value" id="today-short-breaks">
                  {todayStats.shortBreaks}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">🌟 Long Breaks</span>
                <span className="stat-value" id="today-long-breaks">
                  {todayStats.longBreaks}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">⏱️ Total Time</span>
                <span className="stat-value" id="today-time">
                  {formatTime(todayStats.totalTime)}
                </span>
              </div>
            </div>
          </div>

          {/* This week */}
          <div className="stats-section">
            <h3>📆 This Week</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">🍅 Sessions</span>
                <span className="stat-value" id="week-sessions">
                  {weekStats.sessions}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">☕ Short Breaks</span>
                <span className="stat-value" id="week-short-breaks">
                  {weekStats.shortBreaks}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">🌟 Long Breaks</span>
                <span className="stat-value" id="week-long-breaks">
                  {weekStats.longBreaks}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">⏱️ Total Time</span>
                <span className="stat-value" id="week-time">
                  {formatTime(weekStats.totalTime)}
                </span>
              </div>
            </div>
          </div>

          {/* All time */}
          <div className="stats-section">
            <h3>🏆 All Time</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">🍅 Sessions</span>
                <span className="stat-value" id="alltime-sessions">
                  {allTimeStats.sessions}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">☕ Short Breaks</span>
                <span className="stat-value" id="alltime-short-breaks">
                  {allTimeStats.shortBreaks}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">🌟 Long Breaks</span>
                <span className="stat-value" id="alltime-long-breaks">
                  {allTimeStats.longBreaks}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">⏱️ Total Time</span>
                <span className="stat-value" id="alltime-time">
                  {formatTime(allTimeStats.totalTime)}
                </span>
              </div>
            </div>
          </div>

          {/* Category breakdown */}
          <div className="stats-section">
            <h3>📋 Time by Category</h3>
            <div className="category-stats">
              <div className="category-item">
                <span className="category-label">📚 Study</span>
                <span className="category-value" id="category-study">
                  {formatTime(categoryStats.study || 0)}
                </span>
              </div>
              <div className="category-item">
                <span className="category-label">💼 Work</span>
                <span className="category-value" id="category-work">
                  {formatTime(categoryStats.work || 0)}
                </span>
              </div>
              <div className="category-item">
                <span className="category-label">🏠 Personal</span>
                <span className="category-value" id="category-personal">
                  {formatTime(categoryStats.personal || 0)}
                </span>
              </div>
              <div className="category-item">
                <span className="category-label">💪 Exercise</span>
                <span className="category-value" id="category-exercise">
                  {formatTime(categoryStats.exercise || 0)}
                </span>
              </div>
            </div>
          </div>

          {/* Optional actions: reset/export */}
          <div className="stats-section">
            <h3>⚙️ Actions</h3>
            <button onClick={resetStatistics}>Reset Statistics</button>
            <button onClick={exportStatistics}>Export JSON</button>
          </div>
        </div>
      </div>
    </>
  );
};

export default StatisticsPanel;
