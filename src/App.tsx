import { useState } from 'react';
import CssBaseline from "@mui/material/CssBaseline";
import { SelectChangeEvent } from '@mui/material/Select';
import { ThemeProvider } from '@mui/material';
import Week from './components/Week';
import Header from './components/Header';
import { State, States } from './types/States';
import Theme from './styles/Theme';

const DEFAULT_STATE = States[34];
const STORAGE_KEY = 'weather-app:state';

function findState(name: string | null): State | undefined {
  return States.find(s => s.Name === name);
}

/** The state picked last time, so coming back opens where you left off. */
function loadSavedState(): State {
  try {
    return findState(localStorage.getItem(STORAGE_KEY)) || DEFAULT_STATE;
  } catch {
    // Storage can be blocked (private browsing, strict privacy settings)
    return DEFAULT_STATE;
  }
}

function App() {
  const [currentState, setCurrentState] = useState(loadSavedState);

  function handleSearch(event: SelectChangeEvent) {
    const state = findState(event.target.value as string) || DEFAULT_STATE;
    setCurrentState(state);
    try {
      localStorage.setItem(STORAGE_KEY, state.Name);
    } catch {
      // Not remembered this time; the app still works
    }
  }

  return (
    <ThemeProvider theme={Theme}>
      <CssBaseline />
      <Header handleSelect={handleSearch} state={currentState} />
      <Week state={currentState} />
    </ThemeProvider>
  );
}

export default App;
