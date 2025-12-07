import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useImperativeHandle,
  forwardRef
} from "react";

const TIMER_DURATIONS = {
  session: 1500, // 25 minutes
  "short-break": 300, // 5 minutes
  "long-break": 900 // 15 minutes
};

const formatTime = (seconds) => {
  if (window.formatTimerDisplay) {
    return window.formatTimerDisplay(seconds);
  }
  const m = Math.floor(seconds / 60);
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
};

const triggerTimerEvent = (eventName, data = {}) => {
  const evt = new CustomEvent(`timer:${eventName}`, { detail: data });
  document.dispatchEvent(evt);
};

const showCompletionMessage = (currentMode) => {
  let message = "";
  let emoji = "";

  switch (currentMode) {
    case "session":
      emoji = "🍅";
      message = "Session Complete! Time for a break!";
      break;
    case "short-break":
      emoji = "☕";
      message = "Short Break Complete! Ready to focus?";
      break;
    case "long-break":
      emoji = "🌟";
      message = "Long Break Complete! Feeling refreshed?";
      break;
    default:
      break;
  }

  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(`${emoji} Pomodoro Timer`, {
      body: message,
      icon: "assets/img/tomato-icon.png"
    });
  } else {
    alert(`${emoji} ${message}`);
  }

  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
  }
};

const TimerModule = forwardRef((props, ref) => {
  const [currentMode, setCurrentMode] = useState("session");
  const [defaultTime, setDefaultTime] = useState(TIMER_DURATIONS.session);
  const [timeLeft, setTimeLeft] = useState(TIMER_DURATIONS.session);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef(null);

  // Document title update
  useEffect(() => {
    const formattedTime = formatTime(timeLeft);
    document.title = `${formattedTime} - Pomodoro Timer`;
  }, [timeLeft]);

  // Interval logic
  const completeTimer = useCallback(() => {
    console.log("✅ Timer completed");

    if (window.trackCompletedSession) {
      window.trackCompletedSession(currentMode);
    }

    showCompletionMessage(currentMode);

    setTimeLeft(defaultTime);
    setIsRunning(false);

    triggerTimerEvent("completed", { mode: currentMode, duration: defaultTime });
  }, [currentMode, defaultTime]);

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          setIsRunning(false);
          completeTimer();
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, completeTimer]);

  const startTimer = useCallback(() => {
    if (isRunning) return;
    console.log("▶️ Starting timer");
    setIsRunning(true);
    triggerTimerEvent("started", { mode: currentMode, timeLeft });
  }, [isRunning, currentMode, timeLeft]);

  const stopTimer = useCallback(() => {
    if (!isRunning) return;
    console.log("⏸️ Stopping timer");
    setIsRunning(false);
    triggerTimerEvent("stopped", { mode: currentMode, timeLeft });
  }, [isRunning, currentMode, timeLeft]);

  const resetTimer = useCallback(() => {
    console.log("🔄 Resetting timer");
    setIsRunning(false);
    setTimeLeft(defaultTime);
    triggerTimerEvent("reset", { mode: currentMode, timeLeft: defaultTime });
  }, [defaultTime, currentMode]);

  const switchMode = useCallback((mode) => {
    if (!TIMER_DURATIONS[mode]) {
      console.warn(`⚠️ Invalid timer mode: ${mode}`);
      return;
    }
    console.log(`🔀 Switching to mode: ${mode}`);
    const newDefaultTime = TIMER_DURATIONS[mode];
    setCurrentMode(mode);
    setDefaultTime(newDefaultTime);
    setTimeLeft(newDefaultTime);
    setIsRunning(false);
    triggerTimerEvent("modeSwitched", { mode, timeLeft: newDefaultTime });
  }, []);

  const pauseTimer = useCallback(() => {
    if (isRunning) {
      stopTimer();
    }
  }, [isRunning, stopTimer]);

  const resumeTimer = useCallback(() => {
    if (!isRunning && timeLeft > 0 && timeLeft < defaultTime) {
      startTimer();
    }
  }, [isRunning, timeLeft, defaultTime, startTimer]);

  const addTime = useCallback(
    (seconds) => {
      if (!isRunning) {
        setTimeLeft((prev) => Math.min(prev + seconds, defaultTime * 2));
      }
    },
    [isRunning, defaultTime]
  );

  const subtractTime = useCallback(
    (seconds) => {
      if (!isRunning) {
        setTimeLeft((prev) => Math.max(prev - seconds, 0));
      }
    },
    [isRunning]
  );

  // expose control API to parent via ref
  useImperativeHandle(ref, () => ({
    getCurrentMode: () => currentMode,
    getTimeLeft: () => timeLeft,
    getDefaultTime: () => defaultTime,
    isTimerRunning: () => isRunning,
    pauseTimer,
    resumeTimer,
    addTime,
    subtractTime,
    startTimer,
    stopTimer,
    resetTimer,
    switchMode
  }));

  const formattedTime = formatTime(timeLeft);
  const isAtDefaultTime = timeLeft === defaultTime;

  const startInvalid = isRunning;
  const stopInvalid = !isRunning;
  const resetInvalid = isRunning || isAtDefaultTime;

  return (
    <div className="container">
      <h1 className="title">Pomodoro Timer</h1>

      <hr />

      <div className="mode-selector">
        <button
          className={`mode-btn ${currentMode === "session" ? "active" : ""}`}
          data-mode="session"
          data-duration="1500"
          onClick={() => switchMode("session")}
        >
          Session
        </button>
        <button
          className={`mode-btn ${
            currentMode === "short-break" ? "active" : ""
          }`}
          data-mode="short-break"
          data-duration="300"
          onClick={() => switchMode("short-break")}
        >
          Short Break
        </button>
        <button
          className={`mode-btn ${
            currentMode === "long-break" ? "active" : ""
          }`}
          data-mode="long-break"
          data-duration="900"
          onClick={() => switchMode("long-break")}
        >
          Long Break
        </button>
      </div>

      <p className="timer" id="timer">
        {formattedTime}
      </p>

      <div className="button-wrapper">
        <button
          id="start"
          className={startInvalid ? "invalid" : ""}
          onClick={startTimer}
        >
          Start
        </button>
        <button
          id="stop"
          className={stopInvalid ? "invalid" : ""}
          onClick={stopTimer}
        >
          Stop
        </button>
        <button
          id="reset"
          className={resetInvalid ? "invalid" : ""}
          onClick={resetTimer}
        >
          Reset
        </button>
      </div>
    </div>
  );
});

export default TimerModule;
