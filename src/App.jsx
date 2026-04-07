import "./App.css";
import SlowList from "./experiments/SlowList";

function App() {
  return (
    <div style={{ padding: "20px" }}>
      <h1>React Performance Playground</h1>
      <SlowList />
    </div>
  );
}

export default App;
