import { useEffect, useState } from 'react';
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from '@mui/material';
import Week from './components/Week';
import Header, { HERE } from './components/Header';
import ErrorModal from './components/ErrorModal';
import LoaderModal from './components/LoaderModal';
import { State, States } from './types/States';
import Theme from './styles/Theme';

const DEFAULT_STATE = States[34];
const STORAGE_KEY = 'weather-app:state';

/** Where the forecast is for: a state's center, or the device's own position. */
export interface Place {
  name: string,
  latitude: number,
  longitude: number,
  here: boolean,
}

function findState(name: string | null): State | undefined {
  return States.find(s => s.Name === name);
}

function fromState(state: State): Place {
  return { name: state.Name, latitude: state.Latitude, longitude: state.Longitude, here: false };
}

// Storage can be blocked (private browsing, strict privacy settings); the app still works
function loadChoice(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveChoice(value: string) {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Not remembered this time
  }
}

// The weather API wants at most 4 decimal places (about 10 m), and that's plenty
const round4 = (n: number) => Math.round(n * 1e4) / 1e4;

function locationErrorMessage(err: GeolocationPositionError | null) {
  if (err?.code === 1) {
    return 'Location access is turned off for this site. Allow it in your browser settings, or pick a state instead.';
  }
  if (!err) return 'This browser can\'t share its location. Pick a state instead.';
  return 'We couldn\'t find your location just now. Try again, or pick a state instead.';
}

function App() {
  // Coming back opens where you left off. Your position isn't stored: it's looked up again.
  const [place, setPlace] = useState<Place | null>(() => {
    const saved = loadChoice();
    return saved === HERE ? null : fromState(findState(saved) || DEFAULT_STATE);
  });
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  function locate() {
    const fallBack = (err: GeolocationPositionError | null) => {
      setLocating(false);
      setLocationError(locationErrorMessage(err));
      // Opened on "my location" but couldn't get it: show something rather than nothing
      setPlace(p => p ?? fromState(DEFAULT_STATE));
    };

    if (!('geolocation' in navigator)) {
      fallBack(null);
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        const latitude = round4(coords.latitude);
        const longitude = round4(coords.longitude);
        // Same spot as before: keep the town name, since the forecast won't be fetched again
        setPlace(p => (p?.here && p.latitude === latitude && p.longitude === longitude
          ? p
          : { name: 'your location', latitude, longitude, here: true }));
        saveChoice(HERE);
      },
      fallBack,
      // A city-level fix is enough for a forecast, and a recent one saves battery
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60 * 1000 },
    );
  }

  useEffect(() => {
    if (place === null) locate();
  }, []);

  function handleStateSelect(name: string) {
    const state = findState(name) || DEFAULT_STATE;
    setPlace(fromState(state));
    saveChoice(state.Name);
  }

  // The weather API names the nearest town for a point; use it in the header
  function handlePlaceName(name: string) {
    setPlace(p => (p?.here ? { ...p, name } : p));
  }

  return (
    <ThemeProvider theme={Theme}>
      <CssBaseline />
      <Header place={place} onSelectState={handleStateSelect} onLocate={locate} />
      {place && <Week place={place} onPlaceName={handlePlaceName} />}

      <LoaderModal msg='Finding your location...' open={locating} />
      <ErrorModal
        title='Location unavailable'
        open={!!locationError}
        msg={locationError}
        handleClose={() => setLocationError('')}
      />
    </ThemeProvider>
  );
}

export default App;
