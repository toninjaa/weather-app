import { useEffect, useState, MouseEvent } from 'react';
import Stack from '@mui/material/Stack';
import ForecastDetailModal from './ForecastDetailModal';
import Day from './Day';
import ErrorModal from './ErrorModal';
import LoaderModal from './LoaderModal';
import Today from './Today';
import { HalfDayWeather, FullDayWeather } from '../types/Weather';
import { State } from '../types/States';
import { fetchLatestObservation, Observation } from '../utils/observations';
import { WEATHER_API_ORIGIN, weatherApiUrl } from '../utils/weatherApi';

interface Props {
  state: State,
}

export default function Week(props: Props) {
  const { state } = props;
  const [weather, setWeather] = useState({
    forecast: [] as FullDayWeather[],
    currentWeather: {} as HalfDayWeather,
    observation: null as Observation | null,
    error: false,
    errorMsg: 'We\'re sorry, the weather API\'s server is temporarily down. Please try again later',
    loading: false,
  });
  const [detail, setDetail] = useState({
    detail: '',
    name: '',
    show: false,
    time: '',
  });
  

  function halfDaysToFullDays(day: HalfDayWeather, night: HalfDayWeather): FullDayWeather {
    return {
      dayDetailedForecast: day.detailedForecast,
      dayIcon: day.icon,
      dayName: day.name,
      dayProbabilityOfPrecipitation: { unitCode: day.probabilityOfPrecipitation.unitCode, value: day.probabilityOfPrecipitation.value },
      dayShortForecast: day.shortForecast,
      dayTemperature: day.temperature,
      dayWindSpeed: day.windSpeed,
      nightDetailedForecast: night.detailedForecast,
      nightIcon: night.icon,
      nightName: night.name,
      nightProbabilityOfPrecipitation: { unitCode: night.probabilityOfPrecipitation.unitCode, value: night.probabilityOfPrecipitation.value },
      nightShortForecast: night.shortForecast,
      nightTemperature: night.temperature,
      nightWindSpeed: night.windSpeed,
    }
  }

  function createFullDayArray(w: HalfDayWeather[]) {
      const combinedForecast = [] as FullDayWeather[];

      w.forEach((a: HalfDayWeather, i: number) => {
        if (w[i+1] !== undefined) {
          // If we are checking the weather in the evening, there will be no 'day' info so just push night data
          if (i == 0 && new Date(w[0].startTime).getDate() !== new Date(w[1].startTime).getDate()) {
            combinedForecast.push({
              nightDetailedForecast: w[0].detailedForecast,
              nightIcon: w[0].icon,
              nightName: w[0].name,
              nightProbabilityOfPrecipitation: { unitCode: w[0].probabilityOfPrecipitation.unitCode, value: w[0].probabilityOfPrecipitation.value },
              nightShortForecast: w[0].shortForecast,
              nightTemperature: w[0].temperature,
              nightWindSpeed: w[0].windSpeed,
            } as FullDayWeather)
          }
          if (new Date(a.startTime).getDate() === new Date(w[i+1].startTime).getDate()) {
            combinedForecast.push(halfDaysToFullDays(a, w[i+1]))
          }
        }
      });

    return combinedForecast;
  }

  async function retrieveWeatherData() {
    setWeather({
      ...weather,
      loading: true,
    });

    const weatherURL = `${WEATHER_API_ORIGIN}/points/${state.Latitude},${state.Longitude}`;

    try {
      const res1 = await fetch(weatherURL);
      if (!res1.ok) throw new Error(`Points request failed: ${res1.status}`);
      const data = await res1.json();

      // Live station reading runs alongside the forecast; it resolves to null on any failure
      const observationRequest = fetchLatestObservation(data.properties.observationStations);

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
    } catch (err) {
      console.error(err);
      setWeather({
        ...weather,
        error: true,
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
    // In the evening the first entry is night-only and has no day fields
    const hasDay = d.dayName !== undefined;
    setDetail({
      ...detail,
      name: hasDay ? d.dayName : d.nightName,
      detail: hasDay
        ? `${d.dayDetailedForecast} ${d.nightName}: ${d.nightDetailedForecast}`
        : d.nightDetailedForecast,
      show: true,
    });
  }

  function handleDetailClose() {
    setDetail({
      ...detail,
      show: false,
    });
  }

  useEffect(() => {
    retrieveWeatherData()
  }, [state]);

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
        dayName={detail.name}
        dayData={detail.detail}
        onClose={handleDetailClose}
        open={detail.show}
      />
      
      <LoaderModal
        msg="Loading Weather Data..."
        open={weather.loading}
      />
      
      <ErrorModal
        open={weather.error}
        msg={weather.errorMsg}
        handleClose={handleErrorClose}
      />
    </>
  );
}
