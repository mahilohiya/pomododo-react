import React, { useEffect, useRef, useState } from "react";
import TimerModule from "./TimerModule";
import TodosPanel from "./TodosPanel";
import StatisticsPanel from "./StatisticsPanel";
import NotepadPanel from "./NotepadPanel";
import AchievementsPanel from "./AchievementsPanel";

const PomodoroApp = () => {
  const audioRef = useRef(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isSettingsExpanded, setIsSettingsExpanded] = useState(false);
  const [activePanels, setActivePanels] = useState(new Set());
  const [isLampOn, setIsLampOn] = useState(false);

  const backgroundOverlayRef = useRef(null);
  const backgroundTransitionRef = useRef(null);

  // ===== GLOBAL HELPERS (to keep compatibility with existing modules) =====
  window.formatTime = function (seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  window.formatTimerDisplay = function (seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  window.getCurrentDateString = function () {
    return new Date().toDateString();
  };

  window.getThisWeekDates = function () {
    const today = new Date();
    const currentDay = today.getDay();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - currentDay);

    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      weekDates.push(date.toDateString());
    }
    return weekDates;
  };

  // track panel open/close so settings menu logic still works
  const trackPanelOpen = (panelName) => {
    setActivePanels((prev) => {
      const next = new Set(prev);
      next.add(panelName);
      return next;
    });
    closeSettingsMenu();
    console.log("📋 Panel opened:", panelName, "- Settings menu closed");
  };

  const trackPanelClose = (panelName) => {
    setActivePanels((prev) => {
      const next = new Set(prev);
      next.delete(panelName);
      return next;
    });
    console.log("📋 Panel closed:", panelName);
  };

  window.trackPanelOpen = trackPanelOpen;
  window.trackPanelClose = trackPanelClose;

  const canOpenSettingsMenu = () => activePanels.size === 0;

  // ===== MUSIC FUNCTIONALITY =====
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.3;
    audio.loop = true;
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isMusicPlaying) {
      audio
        .play()
        .then(() => console.log("🔊 Music playing"))
        .catch((e) => console.log("Music play failed:", e));
    } else {
      audio.pause();
      console.log("🔇 Music paused");
    }
  }, [isMusicPlaying]);

  const toggleMusic = () => {
    console.log("🎵 Music button clicked!");
    if (!audioRef.current) {
      console.log("❌ Background music element not found");
      return;
    }
    setIsMusicPlaying((prev) => !prev);
  };

  // ===== SETTINGS MENU =====
  const toggleSettingsMenu = () => {
    if (!canOpenSettingsMenu()) {
      console.log(
        "⚙️ Settings menu blocked - panels are open:",
        Array.from(activePanels)
      );
      return;
    }
    setIsSettingsExpanded((prev) => !prev);
    console.log(
      "⚙️ Settings menu toggled:",
      !isSettingsExpanded ? "expanded" : "collapsed"
    );
  };

  const closeSettingsMenu = () => {
    setIsSettingsExpanded(false);
    console.log("⚙️ Settings menu closed");
  };

  // ===== LAMP / BACKGROUND =====
  const updateBackgroundImage = (lampOn) => {
    const overlay = backgroundOverlayRef.current;
    const transition = backgroundTransitionRef.current;
    if (!overlay || !transition) return;

    const newImageUrl = lampOn
      ? 'url("assets/img/couch-alt3.png")'
      : 'url("assets/img/couch-alt-night.png")';

    console.log("🎨 Starting background fade transition...");
    console.log(
      lampOn ? "🌞 Fading to couch-alt3.png" : "🌙 Fading to couch-alt-night.png"
    );

    transition.style.backgroundImage = newImageUrl;
    transition.style.opacity = "1";

    setTimeout(() => {
      overlay.style.backgroundImage = newImageUrl;
      transition.style.opacity = "0";
      console.log("✨ Background fade transition complete");
    }, 800);
  };

  const toggleLamp = () => {
    setIsLampOn((prev) => {
      const next = !prev;
      updateBackgroundImage(next);
      console.log("💡 Lamp toggled:", next ? "ON" : "OFF");
      return next;
    });
  };

  useEffect(() => {
    // initial lamp state
    updateBackgroundImage(false);
  }, []);

  // ===== GLOBAL CLICK (close panels/settings) =====
  useEffect(() => {
    const handleClick = (e) => {
      const target = e.target;
      // Panels and toggles are components; rely on CSS classes like original
      const withinIgnored =
        target.closest(".stats-panel") ||
        target.closest(".stats-toggle-btn") ||
        target.closest(".achievements-panel") ||
        target.closest(".achievements-toggle-btn") ||
        target.closest(".todo-panel") ||
        target.closest(".todo-toggle-btn") ||
        target.closest(".settings-menu-container") ||
        target.closest(".music-player") ||
        target.closest(".notepad-panel") ||
        target.closest(".notepad-toggle-btn");

      if (withinIgnored) return;

      // Close known panels via global helpers, if they exist
      if (window.trackPanelClose) {
        if (document.querySelector(".stats-panel.active")) {
          window.trackPanelClose("statistics");
        }
        if (document.querySelector(".achievements-panel.active")) {
          window.trackPanelClose("achievements");
        }
        if (document.querySelector(".todo-panel.active")) {
          window.trackPanelClose("todos");
        }
      }

      document
        .querySelectorAll(".stats-panel, .achievements-panel, .todo-panel")
        .forEach((el) => el.classList.remove("active"));
      closeSettingsMenu();
    };

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // ===== KEYBOARD SHORTCUTS =====
  useEffect(() => {
    const handleKeyDown = (e) => {
      const target = e.target;
      const inForm =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement;

      // Space: start/stop timer (use DOM to keep compatibility)
      if (e.code === "Space" && !inForm) {
        e.preventDefault();
        const startBtn = document.getElementById("start");
        const stopBtn = document.getElementById("stop");
        if (startBtn && !startBtn.classList.contains("invalid")) {
          startBtn.click();
        } else if (stopBtn && !stopBtn.classList.contains("invalid")) {
          stopBtn.click();
        }
      }

      // Escape: close panels & settings
      if (e.code === "Escape") {
        if (window.trackPanelClose) {
          if (document.querySelector(".stats-panel.active")) {
            window.trackPanelClose("statistics");
          }
          if (document.querySelector(".achievements-panel.active")) {
            window.trackPanelClose("achievements");
          }
          if (document.querySelector(".todo-panel.active")) {
            window.trackPanelClose("todos");
          }
        }
        document
          .querySelectorAll(".stats-panel, .achievements-panel, .todo-panel")
          .forEach((el) => el.classList.remove("active"));
        closeSettingsMenu();
      }

      const keyLetter = e.code.startsWith("Key")
        ? e.code.substring(3)
        : null;

      if (!inForm && keyLetter) {
        switch (keyLetter) {
          case "T":
            document.getElementById("todo-toggle-btn")?.click();
            break;
          case "S":
            document.getElementById("stats-toggle-btn")?.click();
            break;
          case "A":
            document.getElementById("achievements-toggle-btn")?.click();
            break;
          case "M":
            document.getElementById("music-toggle")?.click();
            break;
          case "G":
            document.getElementById("settings-toggle-btn")?.click();
            break;
          case "L":
            document.getElementById("lamp-toggle-btn")?.click();
            break;
          default:
            break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // ===== ERROR HANDLING =====
  useEffect(() => {
    const handler = (e) => {
      console.error("Application Error:", e.error);
    };
    window.addEventListener("error", handler);
    return () => window.removeEventListener("error", handler);
  }, []);

  // Simple debounce exposed globally
  window.debounce = function (func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };

  useEffect(() => {
    console.log("🍅 Pomodoro Timer App Initialized");
    console.log("🚀 Pomodoro Timer App Ready!");
  }, []);

  return (
    <>
      {/* Background layers */}
      <div
        className="background-overlay"
        ref={backgroundOverlayRef}
      ></div>
      <div
        className="background-transition"
        ref={backgroundTransitionRef}
      ></div>
      <div id="lamp-overlay"></div>

      {/* Lamp toggle */}
      <div className="lamp-toggle">
        <button
          id="lamp-toggle-btn"
          className="lamp-toggle-btn"
          title="Toggle Theme"
          onClick={toggleLamp}
        >
          <span className="lamp-icon">💡</span>
        </button>
      </div>

      {/* Notepad */}
      <NotepadPanel />

      {/* Music player */}
      <div className="music-player">
        <button
          id="music-toggle"
          className={`music-btn ${isMusicPlaying ? "playing" : ""}`}
          title="Toggle Background Music"
          onClick={toggleMusic}
        >
          <span className="speaker-icon">
            {isMusicPlaying ? "🔊" : "🔇"}
          </span>
        </button>
        <audio id="background-music" ref={audioRef}>
          <source src="assets/music/music.mp3" type="audio/mpeg" />
          Your browser does not support the audio element.
        </audio>
      </div>

      {/* Settings + panel toggles */}
      <div className="settings-menu-container">
        <div className="settings-toggle">
          <button
            id="settings-toggle-btn"
            className={`settings-toggle-btn ${
              isSettingsExpanded ? "active" : ""
            }`}
            title="Settings Menu"
            onClick={toggleSettingsMenu}
          >
            <span className="settings-icon">⚙️</span>
          </button>
        </div>

        {/* Stats / Achievements / Todo toggles & panels */}
        <StatisticsPanel />
        <AchievementsPanel />
        <TodosPanel />
      </div>

      {/* Timer */}
      <TimerModule />
    </>
  );
};

export default PomodoroApp;
