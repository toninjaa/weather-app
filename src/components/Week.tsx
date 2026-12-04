import { useEffect, useRef, useState, MouseEvent } from 'react';
import Stack from '@mui/material/Stack';
import ForecastDetailModal from './ForecastDetailModal';
import Day from './Day';
import ErrorModal from './ErrorModal';
import LoaderModal from './LoaderModal';
import Today from './Today';
import { HalfDayWeather, FullDayWeather, HourlyByDate } from '../types/Weather';
import type { Place } from '../App';
import { fetchLatestObservation, Observation } from '../utils/observations';
import { WEATHER_API_ORIGIN, weatherApiUrl } from '../utils/weatherApi';
import { fetchHourlyForecast, localDate } from '../utils/hourly';
import { fetchPrecipGrid, periodAmounts, PrecipGrid } from '../utils/precipitation';

const SERVER_DOWN_MSG = 'We\'re sorry, the weather API\'s server is temporarily down. Please try again later';
const OUTSIDE_US_MSG = 'The National Weather Service only has forecasts for the US and its territories, and your location is outside that area. Pick a state instead.';

interface Props {
  place: Place,
  /** Called with the nearest town ("Hartford, CT") when the forecast is for your location. */
  onPlaceName?: (name: string) => void,
}

export default function Week(props: Props) {
  const { place, onPlaceName } = props;
  const [weather, setWeather] = useState({
    forecast: [] as FullDayWeather[],
    currentWeather: {} as HalfDayWeather,
    observation: null as Observation | null,
    error: false,
    errorMsg: SERVER_DOWN_MSG,
    errorTitle: 'Unexpected Error',
    loading: false,
  });
  const [hourly, setHourly] = useState<HourlyByDate>({});
  // Kept after closing so the dialog doesn't go blank while it fades out
  const [detail, setDetail] = useState({
    day: null as FullDayWeather | null,
    show: false,
  });
  // Bumped per forecast load, so hourly data or precipitation amounts that arrive late
  // for a place we've since left are ignored
  const requestId = useRef(0);

  function halfDaysToFullDays(day: HalfDayWeather, night: HalfDayWeather, grid: PrecipGrid | null): FullDayWeather {
    return {
      date: localDate(day.startTime),
      dayDetailedForecast: day.detailedForecast,
      dayIcon: day.icon,
      dayName: day.name,
      dayPrecipAmounts: periodAmounts(day, grid),
      dayProbabilityOfPrecipitation: { unitCode: day.probabilityOfPrecipitation.unitCode, value: day.probabilityOfPrecipitation.value },
      dayShortForecast: day.shortForecast,
      dayTemperature: day.temperature,
      dayWindSpeed: day.windSpeed,
      nightDetailedForecast: night.detailedForecast,
      nightIcon: night.icon,
      nightName: night.name,
      nightPrecipAmounts: periodAmounts(night, grid),
      nightProbabilityOfPrecipitation: { unitCode: night.probabilityOfPrecipitation.unitCode, value: night.probabilityOfPrecipitation.value },
      nightShortForecast: night.shortForecast,
      nightTemperature: night.temperature,
      nightWindSpeed: night.windSpeed,
    }
  }

  function createFullDayArray(w: HalfDayWeather[], grid: PrecipGrid | null = null) {
      const combinedForecast = [] as FullDayWeather[];

      w.forEach((a: HalfDayWeather, i: number) => {
        if (w[i+1] !== undefined) {
          // If we are checking the weather in the evening, there will be no 'day' info so just push night data
          if (i == 0 && new Date(w[0].startTime).getDate() !== new Date(w[1].startTime).getDate()) {
            combinedForecast.push({
              date: localDate(w[0].startTime),
              nightDetailedForecast: w[0].detailedForecast,
              nightIcon: w[0].icon,
              nightName: w[0].name,
              nightPrecipAmounts: periodAmounts(w[0], grid),
              nightProbabilityOfPrecipitation: { unitCode: w[0].probabilityOfPrecipitation.unitCode, value: w[0].probabilityOfPrecipitation.value },
              nightShortForecast: w[0].shortForecast,
              nightTemperature: w[0].temperature,
              nightWindSpeed: w[0].windSpeed,
            } as FullDayWeather)
          }
          if (new Date(a.startTime).getDate() === new Date(w[i+1].startTime).getDate()) {
            combinedForecast.push(halfDaysToFullDays(a, w[i+1], grid))
          }
        }
      });

    return combinedForecast;
  }

  async function retrieveWeatherData() {
    const request = ++requestId.current;
    setHourly({});
    setWeather({
      ...weather,
      loading: true,
    });

    const weatherURL = `${WEATHER_API_ORIGIN}/points/${place.latitude},${place.longitude}`;
    let errorMsg = SERVER_DOWN_MSG;
    let errorTitle = 'Unexpected Error';

    try {
      const res1 = await fetch(weatherURL);
      // 404 means the point is outside NWS coverage (only possible for "my location")
      if (res1.status === 404 && place.here) {
        errorMsg = OUTSIDE_US_MSG;
        errorTitle = 'Outside forecast area';
      }
      if (!res1.ok) throw new Error(`Points request failed: ${res1.status}`);
      const data = await res1.json();

      const town = data.properties.relativeLocation?.properties;
      if (place.here && town?.city) onPlaceName?.(town.state ? `${town.city}, ${town.state}` : town.city);

      // Live station reading runs alongside the forecast; it resolves to null on any failure
      const observationRequest = fetchLatestObservation(data.properties.observationStations);
      // So do precipitation amounts; they resolve to null on any failure
      const gridRequest = fetchPrecipGrid(data.properties.forecastGridData);

      // Hourly forecast arrives on its own and never holds up (or fails) the daily one
      fetchHourlyForecast(data.properties.forecastHourly).then(h => {
        if (request === requestId.current) setHourly(h);
      });

      const res2 = await fetch(weatherApiUrl(data.properties.forecast));
      if (!res2.ok) throw new Error(`Forecast request failed: ${res2.status}`);
      const finalData = await res2.json();

      const periods: HalfDayWeather[] = finalData.properties.periods;
      const observation = await observationRequest;

      setWeather({
        ...weather,
        currentWeather: periods[0],
        observation,
        forecast: createFullDayArray(periods),
        error: false,
        loading: false,
      });

      // Usually already here; if not, the cards show without amounts until it is
      const grid = await gridRequest;
      if (grid && request === requestId.current) {
        setWeather((w) => ({ ...w, forecast: createFullDayArray(periods, grid) }));
      }
    } catch (err) {
      console.error(err);
      // Don't leave the last place's forecast up under the new place's name
      setWeather({
        ...weather,
        forecast: [],
        currentWeather: {} as HalfDayWeather,
        observation: null,
        error: true,
        errorMsg,
        errorTitle,
        loading: false,
      });
    }
  }

  function handleErrorClose() {
    setWeather({
      ...weather,
      error: false,
    });
  }

  function handleDetailClick(e: MouseEvent<HTMLElement>, d: FullDayWeather) {
    setDetail({ day: d, show: true });
  }

  function handleDetailClose() {
    setDetail({
      ...detail,
      show: false,
    });
  }

  useEffect(() => {
    retrieveWeatherData()
    // Not on place.name: the header renaming "your location" to a town isn't a new place
  }, [place.latitude, place.longitude]);

  return (
    <>
      <Stack
        direction='column'
        spacing={4}
        sx={{ margin: { xs: '1em', sm: '2em' } }}
      >
        <Today period={weather.currentWeather} observation={weather.observation} />
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          useFlexGap
          spacing={2}
        >
          {weather.forecast.map((d: FullDayWeather, i: number) => (
            <Day key={i} d={d} i={i} handleDetailClick={handleDetailClick} />
          ))}
        </Stack>
      </Stack>

      <ForecastDetailModal
        day={detail.day}
        hours={detail.day ? hourly[detail.day.date] ?? [] : []}
        onClose={handleDetailClose}
        open={detail.show}
      />
      
      <LoaderModal
        msg="Loading Weather Data..."
        open={weather.loading}
      />
      
      <ErrorModal
        title={weather.errorTitle}
        open={weather.error}
        msg={weather.errorMsg}
        handleClose={handleErrorClose}
      />
    </>
  );
}
