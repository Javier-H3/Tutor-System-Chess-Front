import "./App.css";
import TrainingBoard from "./components/TrainingBoard";

function App() {
  return (
    <div className="app-root">
      <div className="app-layout">
        <header className="app-header">
          <h1 className="app-title">Tutor Inteligente de Ajedrez</h1>
          <p className="app-subtitle">
            Entrena contra una IA human-like con apoyo del oráculo y el tutor.
          </p>
        </header>

        <main className="app-main">
          <TrainingBoard />
        </main>
      </div>
    </div>
  );
}

export default App;
