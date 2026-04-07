import React, {
  useState,
  useRef,
  useEffect,
  memo,
  useCallback,
  useMemo,
} from "react";

/* ---------------- Render Counter Hook ---------------- */
function useRenderCount() {
  const renderRef = useRef(0);
  renderRef.current += 1;
  return renderRef.current;
}

/* ---------------- Flash Effect Hook ---------------- */
function useFlash(trigger) {
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    setFlash(true);
    const timer = setTimeout(() => setFlash(false), 200);
    return () => clearTimeout(timer);
  }, [trigger]);

  return flash;
}

/* ---------------- Unoptimized Child ---------------- */
function Child({ label, onClick }) {
  const renders = useRenderCount();
  const flash = useFlash(label);

  return (
    <div className={`card red ${flash ? "flash" : ""}`}>
      <h3>Unoptimized</h3>
      <p>Renders: {renders}</p>
      <p>Label: {label}</p>
      {onClick && <button onClick={onClick}>Click Child</button>}
    </div>
  );
}

/* ---------------- Optimized Child ---------------- */
const MemoChild = memo(function MemoChild({ label, onClick }) {
  const renders = useRenderCount();
  const flash = useFlash(label);

  return (
    <div className={`card green ${flash ? "flash" : ""}`}>
      <h3>Optimized</h3>
      <p>Renders: {renders}</p>
      <p>Label: {label}</p>
      {onClick && <button onClick={onClick}>Click Child</button>}
    </div>
  );
});

/* ---------------- Main Component ---------------- */
export default function SlowList() {
  const [count, setCount] = useState(0);
  const [tab, setTab] = useState("memo");
  const [childClicks, setChildClicks] = useState(0);
  const [renderTime, setRenderTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const startTime = useRef(0);
  const intervalRef = useRef(null);

  /* ---------------- Measure Render Time ---------------- */
  const handleParentUpdate = () => {
    startTime.current = performance.now();
    setCount((c) => c + 1);
  };

  useEffect(() => {
    if (startTime.current !== 0) {
      const end = performance.now();
      setRenderTime((end - startTime.current).toFixed(2));
    }
  }, [count]);

  /* ---------------- Stress Test (50 updates) ---------------- */
  const startAutoIncrement = () => {
    if (isRunning) return;

    setIsRunning(true);
    let i = 0;

    intervalRef.current = setInterval(() => {
      startTime.current = performance.now();
      setCount((c) => c + 1);
      i++;

      if (i >= 50) {
        clearInterval(intervalRef.current);
        setIsRunning(false);
      }
    }, 40);
  };

  const stopAutoIncrement = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
  };

  const resetAll = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setCount(0);
    setChildClicks(0);
    setRenderTime(0);
  };

  /* ---------------- useCallback Demo ---------------- */
  const handleClick = useCallback(() => {
    setChildClicks((c) => c + 1);
  }, []);

  /* ---------------- useMemo Demo ---------------- */
  const expensiveValue = useMemo(() => {
    let total = 0;
    for (let i = 0; i < 20000000; i++) {
      total += i;
    }
    return total;
  }, []);

  return (
    <div className="container">
      <h1 className="title">React Performance Playground</h1>
      <p className="subtitle">
  An interactive lab to visualize how React rendering works and how
  optimization hooks prevent unnecessary re-renders.
</p>


      {/* Tabs */}
      <div className="tabs">
        <div
          className={`tab ${tab === "memo" ? "active" : ""}`}
          onClick={() => setTab("memo")}
        >
          React.memo
        </div>

        <div
          className={`tab ${tab === "callback" ? "active" : ""}`}
          onClick={() => setTab("callback")}
        >
          useCallback
        </div>

        <div
          className={`tab ${tab === "memoHook" ? "active" : ""}`}
          onClick={() => setTab("memoHook")}
        >
          useMemo
        </div>
      </div>

      {/* Controls */}
      <div className="controls">
        <button onClick={handleParentUpdate}>
          Increment Parent State
        </button>

        <button onClick={startAutoIncrement} disabled={isRunning}>
          ⚡ Start Stress Test (50 updates)
        </button>

        <button onClick={stopAutoIncrement}>
          ⏹ Stop
        </button>

        <button onClick={resetAll}>
          🔄 Reset
        </button>
      </div>

      {/* Counters */}
      <div className="counter">Parent Count: {count}</div>
      <div className="counter">Child Clicks: {childClicks}</div>
      <div className="counter">Last Render Time: {renderTime} ms</div>

      {/* Performance Status */}
      <div className="status">
        {count > 30 ? (
          <span className="danger">⚠️ High Re-render Activity</span>
        ) : (
          <span className="safe">✅ Stable Rendering</span>
        )}
      </div>
      

      {/* Demo Grid */}
      <div className="grid">
        {tab === "memo" && (
          <>
            <Child label={count} />
            <MemoChild label="Static Label" />
          </>
        )}

        {tab === "callback" && (
          <>
            <Child
              label="With Function"
              onClick={() => setChildClicks((c) => c + 1)}
            />
            <MemoChild
              label="With useCallback"
              onClick={handleClick}
            />
          </>
        )}

        {tab === "memoHook" && (
          <>
            <Child label={count} />
            <MemoChild label={expensiveValue} />
          </>
        )}
      </div>
      <div className="comparison-section">
  <div className="comparison-card red-info">
    <h5>Unoptimized</h5>
    <p>
      Re-renders whenever parent state updates, even if props remain unchanged.
    </p>
    <p>Can cause unnecessary UI work and performance overhead.</p>
  </div>

  <div className="comparison-card green-info">
    <h5>Optimized</h5>
    <p>Skips re-render if props don’t change.</p>
    <p>Uses React.memo / useCallback / useMemo.</p>
    <p>Improves performance in scalable applications.</p>
  </div>
</div>


      {/* Explanation */}
      <div className="performance-box">
        <strong>What’s happening?</strong>
        <br />
        React.memo skips re-render if props don’t change.
        <br />
        useCallback stabilizes function references.
        <br />
        useMemo caches expensive computations.
      </div>
    </div>
  );
}
