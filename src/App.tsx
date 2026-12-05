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
/** The last spot "My location" found, so reopening can show it straight away. */
const HERE_KEY = 'weather-app:here';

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
function load(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Not remembered this time
  }
}

const loadChoice = () => load(STORAGE_KEY);
const saveChoice = (value: string) => save(STORAGE_KEY, value);

function loadHere(): Place | null {
  try {
    const { name, latitude, longitude } = JSON.parse(load(HERE_KEY) ?? 'null') ?? {};
    if (typeof name !== 'string' || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
    return { name, latitude, longitude, here: true };
  } catch {
    return null;
  }
}

function saveHere({ name, latitude, longitude }: Place) {
  save(HERE_KEY, JSON.stringify({ name, latitude, longitude }));
}

// The weather API wants at most 4 decimal places (about 10 m), and that's plenty
const round4 = (n: number) => Math.round(n * 1e4) / 1e4;

const LOCATION_MESSAGES = {
  unsupported: 'This browser can\'t share its location. Pick a state instead.',
  insecure: 'Browsers only share your location with secure (https) pages, and this page isn\'t one. Open the app\'s https address, or pick a state instead.',
  siteBlocked: 'Location is blocked for this site in your browser. Open the site\'s settings (the icon next to the web address), allow Location, then try again. Or pick a state instead.',
  deviceBlocked: 'This site is allowed, but your device isn\'t letting your browser use location. Turn location on for your browser in your device\'s privacy settings, then try again. Or pick a state instead.',
  notShared: 'Your browser didn\'t share your location. If it never asked, location is probably off for your browser in your device\'s privacy settings. Turn it on, then try again. Or pick a state instead.',
  blocked: 'Location is blocked. Check it\'s allowed for this site in your browser, and for your browser in your device\'s privacy settings. Or pick a state instead.',
  failed: 'We couldn\'t find your location just now. Try again, or pick a state instead.',
};

/**
 * What the browser says about location for this site: 'granted', 'denied' or 'prompt'.
 * null when it won't say (no Permissions API, or it doesn't know geolocation).
 */
async function locationPermission(): Promise<PermissionState | null> {
  try {
    const status = await navigator.permissions?.query({ name: 'geolocation' });
    return status?.state ?? null;
  } catch {
    return null;
  }
}

// "Permission denied" (code 1) comes back both when the site is blocked in the browser and
// when the device won't give the browser its location, so ask the browser which it is.
async function locationErrorMessage(err: GeolocationPositionError): Promise<string> {
  if (err.code !== 1) return LOCATION_MESSAGES.failed;
  switch (await locationPermission()) {
    case 'denied': return LOCATION_MESSAGES.siteBlocked;
    // The browser lets this site in, so it's the device (OS) saying no
    case 'granted': return LOCATION_MESSAGES.deviceBlocked;
    // Either the prompt was closed, or the device said no before the browser could ask
    case 'prompt': return LOCATION_MESSAGES.notShared;
    default: return LOCATION_MESSAGES.blocked;
  }
}

function App() {
  // Coming back opens where you left off: the state you picked, or the last spot "My location"
  // found (looked up again on opening when the browser allows it)
  const [place, setPlace] = useState<Place | null>(() => {
    const saved = loadChoice();
    return saved === HERE ? loadHere() : fromState(findState(saved) || DEFAULT_STATE);
  });
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  // Couldn't get a position: say why, and if this was on opening, show something rather than nothing
  function fail(message: string) {
    setLocating(false);
    setLocationError(message);
    setPlace(p => p ?? fromState(DEFAULT_STATE));
  }

  /**
   * Find the device's position and show its forecast. `quiet` is for refreshing a spot that's
   * already showing: no spinner, and if it fails the last spot just stays up.
   */
  function locate(quiet = false) {
    if (!('geolocation' in navigator)) {
      if (!quiet) fail(LOCATION_MESSAGES.unsupported);
      return;
    }
    // Over plain http (anything but localhost), browsers refuse location without asking
    if (!window.isSecureContext) {
      if (!quiet) fail(LOCATION_MESSAGES.insecure);
      return;
    }

    if (!quiet) setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        // Picked a state while a quiet refresh was under way: that choice wins
        if (quiet && loadChoice() !== HERE) return;
        const latitude = round4(coords.latitude);
        const longitude = round4(coords.longitude);
        // Same spot as before: keep the town name, since the forecast won't be fetched again
        setPlace(p => (p?.here && p.latitude === latitude && p.longitude === longitude
          ? p
          : { name: 'your location', latitude, longitude, here: true }));
        saveChoice(HERE);
      },
      err => {
        // For devtools: code 1 denied, 2 unavailable, 3 timed out
        console.warn(`Geolocation failed (code ${err.code}): ${err.message}`);
        if (!quiet) locationErrorMessage(err).then(fail);
      },
      // A city-level fix is enough for a forecast, and a recent one saves battery
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60 * 1000 },
    );
  }

  // Opened on "my location": look it up again only if the browser already allows it. Asking
  // on page load, without a click, gets a quiet prompt that's easy to miss, and Chrome blocks
  // sites whose prompts keep getting ignored or closed. Installed apps (iOS especially) often
  // forget the permission between launches, so otherwise keep showing the last spot found, or
  // the default state if there isn't one, and let "Use my location" ask.
  useEffect(() => {
    if (loadChoice() !== HERE) return;
    const hasSpot = place !== null;
    locationPermission().then(state => {
      // A browser that won't say (older Safari) gets asked only if there's nothing to show
      if (state === 'granted' || (state === null && !hasSpot)) locate(hasSpot);
      else setPlace(p => p ?? fromState(DEFAULT_STATE));
    });
  }, []);

  // Remember the spot, and its town name once the weather API has named it
  useEffect(() => {
    if (place?.here) saveHere(place);
  }, [place]);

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
      <Header place={place} onSelectState={handleStateSelect} onLocate={() => locate()} />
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
