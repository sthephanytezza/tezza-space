import "./App.css";
import { GameProvider } from "./context/provider/GameProvider";
import Home from "./pages/Home";
import "./styles/variables.css";

function App() {
  return (
    <GameProvider>
      <Home />
    </GameProvider>
  );
}

export default App;
