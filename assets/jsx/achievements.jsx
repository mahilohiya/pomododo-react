import React, { useState, useMemo, useCallback, useEffect } from "react";

const achievementDefinitions = [
  { id: "first_task", category: "tasks", icon: "🎯", title: "First Steps", description: "Complete your first task", target: 1, type: "first_task_ever" },
  { id: "task_master_5", category: "tasks", icon: "⭐", title: "Task Master", description: "Complete 5 tasks", target: 5, type: "tasks_completed" },
  { id: "task_champion_10", category: "tasks", icon: "🏆", title: "Task Champion", description: "Complete 10 tasks", target: 10, type: "tasks_completed" },
  { id: "task_legend_25", category: "tasks", icon: "👑", title: "Task Legend", description: "Complete 25 tasks", target: 25, type: "tasks_completed" },
  { id: "perfectionist", category: "tasks", icon: "💎", title: "Perfectionist", description: "Complete all tasks in a day", target: 1, type: "perfect_day" },

  { id: "first_session", category: "sessions", icon: "🍅", title: "Pomodoro Beginner", description: "Complete your first session", target: 1, type: "sessions_completed" },
  { id: "session_warrior_10", category: "sessions", icon: "⚔️", title: "Session Warrior", description: "Complete 10 sessions", target: 10, type: "sessions_completed" },
  { id: "session_master_25", category: "sessions", icon: "🥇", title: "Session Master", description: "Complete 25 sessions", target: 25, type: "sessions_completed" },
  { id: "session_legend_50", category: "sessions", icon: "🌟", title: "Session Legend", description: "Complete 50 sessions", target: 50, type: "sessions_completed" },
  { id: "marathon_runner", category: "sessions", icon: "🏃", title: "Marathon Runner", description: "Complete 5 sessions in one day", target: 5, type: "daily_sessions" },

  { id: "streak_starter", category: "streaks", icon: "🔥", title: "Streak Starter", description: "Complete tasks for 3 days in a row", target: 3, type: "daily_streak" },
  { id: "streak_keeper", category: "streaks", icon: "🔥🔥", title: "Streak Keeper", description: "Complete tasks for 7 days in a row", target: 7, type: "daily_streak" },
  { id: "streak_master", category: "streaks", icon: "🔥🔥🔥", title: "Streak Master", description: "Complete tasks for 14 days in a row", target: 14, type: "daily_streak" },
  { id: "unstoppable", category: "streaks", icon: "⚡", title: "Unstoppable", description: "Complete tasks for 30 days in a row", target: 30, type: "daily_streak" },

  { id: "early_bird", category: "special", icon: "🌅", title: "Early Bird", description: "Complete a task before 8 AM", target: 1, type: "early_completion" },
  { id: "night_owl", category: "special", icon: "🦉", title: "Night Owl", description: "Complete a task after 10 PM", target: 1, type: "late_completion" },
  { id: "speed_demon", category: "special", icon: "💨", title: "Speed Demon", description: "Complete 3 tasks in one hour", target: 3, type: "speed_completion" },
  { id: "category_explorer", category: "special", icon: "🗺️", title: "Category Explorer", description: "Complete tasks in all 4 categories", target: 4, type: "category_diversity" },
  { id: "time_master", category: "special", icon: "⏰", title: "Time Master", description: "Spend 10 hours on tasks", target: 36000, type: "total_time" }
];

const AchievementsPanel = () => {
  const [achievements, setAchievements] = useState({});
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [notifications, setNotifications] = useState([]);

  const saveAchievements = () => {
    console.log("🏆 Achievements updated (no persistence)");
  };

  const getAchievementProgress = useCallback(
    (achievement) => {
      const todos = window.getTodos ? window.getTodos() : [];
      const completedTasks = todos.filter((t) => t.completed).length;
      const statistics = window.getStatistics
        ? window.getStatistics()
        : { sessions: [], shortBreaks: [], longBreaks: [], totalTimeSpent: {}, dailyStats: {} };
      const totalSessions = statistics.sessions ? statistics.sessions.length : 0;
      const today = window.getCurrentDateString
        ? window.getCurrentDateString()
        : new Date().toDateString();

      switch (achievement.type) {
        case "first_task_ever":
          if (achievements[achievement.id]) return 1;
          return completedTasks >= 1 ? 1 : 0;

        case "tasks_completed":
          return completedTasks;

        case "sessions_completed":
          return totalSessions;

        case "perfect_day": {
          const todayTasks = todos.filter(
            (t) => new Date(t.createdAt).toDateString() === today
          );
          const todayCompleted = todayTasks.filter((t) => t.completed).length;
          return todayTasks.length > 0 && todayCompleted === todayTasks.length ? 1 : 0;
        }

        case "daily_sessions": {
          const todayStats = statistics.dailyStats
            ? statistics.dailyStats[today] || { sessions: 0 }
            : { sessions: 0 };
          return todayStats.sessions;
        }

        case "early_completion":
          return todos.some(
            (t) => t.completed && new Date(t.createdAt).getHours() < 8
          )
            ? 1
            : 0;

        case "late_completion":
          return todos.some(
            (t) => t.completed && new Date(t.createdAt).getHours() >= 22
          )
            ? 1
            : 0;

        case "category_diversity": {
          const categories = new Set(
            todos.filter((t) => t.completed).map((t) => t.category)
          );
          return categories.size;
        }

        case "total_time": {
          const totalTime = statistics.totalTimeSpent
            ? Object.values(statistics.totalTimeSpent).reduce((a, b) => a + b, 0)
            : 0;
          return totalTime;
        }

        default:
          return 0;
      }
    },
    [achievements]
  );

  const checkAchievements = useCallback(() => {
    const newlyUnlocked = [];

    achievementDefinitions.forEach((achievement) => {
      if (achievement.id === "first_task") return;
      if (!achievements[achievement.id]) {
        const progress = getAchievementProgress(achievement);
        if (progress >= achievement.target) {
          newlyUnlocked.push(achievement);
        }
      }
    });

    if (newlyUnlocked.length > 0) {
      setAchievements((prev) => {
        const next = { ...prev };
        newlyUnlocked.forEach((a) => {
          next[a.id] = { unlockedAt: new Date().toISOString(), progress: a.target };
        });
        return next;
      });
      saveAchievements();
      showAchievementNotification(newlyUnlocked);
    }
  }, [achievements, getAchievementProgress]);

  const showAchievementNotification = (newAchievements) => {
    const items = newAchievements.map((a) => ({
      id: `${a.id}-${Date.now()}-${Math.random()}`,
      icon: a.icon,
      title: a.title
    }));
    setNotifications((prev) => [...prev, ...items]);

    items.forEach((item) => {
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== item.id));
      }, 4000);
    });

    console.log("🎉 Achievement notifications shown:", newAchievements);
  };

  const togglePanel = () => {
    console.log("🏆 Achievements button clicked!");
    const opening = !isOpen;
    setIsOpen(opening);
    if (opening) {
      if (window.trackPanelOpen) window.trackPanelOpen("achievements");
    } else {
      if (window.trackPanelClose) window.trackPanelClose("achievements");
    }
  };

  const closePanel = () => {
    setIsOpen(false);
    if (window.trackPanelClose) window.trackPanelClose("achievements");
  };

  const filteredAchievements = useMemo(
    () =>
      activeCategory === "all"
        ? achievementDefinitions
        : achievementDefinitions.filter((a) => a.category === activeCategory),
    [activeCategory]
  );

  const unlockedCount = useMemo(
    () => Object.keys(achievements).length,
    [achievements]
  );
  const totalCount = achievementDefinitions.length;
  const progressPercent =
    totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  // expose API globally for other modules
  useEffect(() => {
    window.checkAchievements = checkAchievements;
    window.getAchievements = () => achievements;
    window.getAchievementDefinitions = () => achievementDefinitions;
    window.showAchievementNotification = showAchievementNotification;
    window.saveAchievements = saveAchievements;
    window.resetAchievements = () => {
      if (
        window.confirm(
          "Are you sure you want to reset all achievements? This cannot be undone."
        )
      ) {
        setAchievements({});
        console.log("🔄 Achievements reset");
      }
    };
    window.achievements = achievements;
    window.achievementDefinitions = achievementDefinitions;
  }, [achievements, checkAchievements]);

  const categories = [
    { id: "all", label: "All" },
    { id: "tasks", label: "Tasks" },
    { id: "sessions", label: "Sessions" },
    { id: "streaks", label: "Streaks" },
    { id: "special", label: "Special" }
  ];

  return (
    <>
      {/* Toggle button (in settings menu) */}
      <div className="achievements-toggle settings-item" data-position="achievements">
        <button
          id="achievements-toggle-btn"
          className="achievements-toggle-btn"
          title="Toggle Achievements"
          onClick={togglePanel}
        >
          <span className="achievements-icon">🏆</span>
        </button>
      </div>

      {/* Panel */}
      <div
        id="achievements-panel"
        className={`achievements-panel ${isOpen ? "active" : ""}`}
      >
        <div className="achievements-header">
          <h2>🏆 Achievements</h2>
          <button
            id="close-achievements"
            className="close-btn"
            onClick={closePanel}
          >
            &times;
          </button>
        </div>

        <div className="achievements-content">
          {/* Category filters */}
          <div className="achievement-categories">
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`category-filter ${
                  activeCategory === cat.id ? "active" : ""
                }`}
                data-category={cat.id}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Grid */}
          <div className="achievements-grid" id="achievements-grid">
            {filteredAchievements.length === 0 ? (
              <div className="achievements-empty">
                <div className="achievements-empty-icon">🏆</div>
                <div className="achievements-empty-text">
                  No achievements in this category
                </div>
              </div>
            ) : (
              filteredAchievements.map((achievement) => {
                const isUnlocked = !!achievements[achievement.id];
                const progress = getAchievementProgress(achievement);
                const progressPercentBar = Math.min(
                  (progress / achievement.target) * 100,
                  100
                );
                return (
                  <div
                    key={achievement.id}
                    className={`achievement-item ${
                      isUnlocked ? "unlocked" : ""
                    }`}
                    data-id={achievement.id}
                  >
                    <div className="achievement-header-item">
                      <div className="achievement-icon">
                        {achievement.icon}
                      </div>
                      <div className="achievement-info">
                        <div className="achievement-title">
                          {achievement.title}
                        </div>
                        <div className="achievement-description">
                          {achievement.description}
                        </div>
                      </div>
                    </div>
                    <div className="achievement-progress">
                      <div className="achievement-progress-bar">
                        <div
                          className="achievement-progress-fill"
                          style={{ width: `${progressPercentBar}%` }}
                        ></div>
                      </div>
                      <div className="achievement-progress-text">
                        {progress}/{achievement.target}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Summary */}
          <div className="achievement-summary">
            <div className="summary-item">
              <span className="summary-label">🏅 Unlocked</span>
              <span className="summary-value" id="unlocked-count">
                {unlockedCount}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-label">📊 Total</span>
              <span className="summary-value" id="total-achievements">
                {totalCount}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-label">⭐ Progress</span>
              <span className="summary-value" id="achievement-progress">
                {progressPercent}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications container */}
      <div className="achievement-notification-container">
        {notifications.map((n) => (
          <div key={n.id} className="achievement-notification show">
            <div className="achievement-notification-content">
              <div className="achievement-notification-icon">{n.icon}</div>
              <div className="achievement-notification-text">
                <div className="achievement-notification-title">
                  Achievement Unlocked!
                </div>
                <div className="achievement-notification-name">{n.title}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default AchievementsPanel;
