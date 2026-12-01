import { useEffect, useRef, useState } from 'react'
import './assignments.css'

function cityTime(unixTime, timezoneOffset) {
  if (!unixTime || typeof timezoneOffset !== 'number') return '—'
  const date = new Date((unixTime + timezoneOffset) * 1000)
  return `${String(date.getUTCHours()).padStart(2, '0')}:${String(date.getUTCMinutes()).padStart(2, '0')}`
}

function Assignment4() {
  const [city, setCity] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const activeRequest = useRef(null)

  useEffect(() => () => activeRequest.current?.abort(), [])

  async function searchWeather(event) {
    event.preventDefault()
    const queryCity = city.trim()
    const key = apiKey.trim()
    if (!queryCity || !key) {
      setError('Enter both a city and your OpenWeatherMap API key to continue.')
      return
    }

    activeRequest.current?.abort()
    const controller = new AbortController()
    activeRequest.current = controller
    setLoading(true)
    setError('')
    setWeather(null)

    try {
      const params = new URLSearchParams({ q: queryCity, appid: key, units: 'metric' })
      const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?${params}`, {
        signal: controller.signal,
      })
      const result = await response.json()
      if (!response.ok) {
        if (response.status === 401) throw new Error('That API key was not accepted. Check the key and try again.')
        if (response.status === 404) throw new Error(`We couldn't find “${queryCity}”. Check the spelling and try again.`)
        throw new Error(result.message || 'Weather data could not be loaded. Please try again.')
      }
      if (!result.main || !result.weather?.[0] || !result.wind) {
        throw new Error('The weather response was incomplete. Please try again.')
      }
      setWeather(result)
    } catch (requestError) {
      if (requestError.name !== 'AbortError') {
        setError(requestError instanceof TypeError
          ? 'Unable to reach the weather service. Check your connection and try again.'
          : requestError.message)
      }
    } finally {
      if (activeRequest.current === controller) {
        activeRequest.current = null
        setLoading(false)
      }
    }
  }

  const weatherIcon = weather?.weather?.[0]?.icon
  const iconDescription = weather?.weather?.[0]?.description || 'Current conditions'
  const temperature = weather?.main?.temp
  const roundedTemperature = Number.isFinite(temperature) ? Math.round(temperature) : '—'

  return (
    <main className="assignment-workspace">
      <header className="workspace-heading">
        <div>
          <p className="workspace-kicker">ASSIGNMENT 04 · YOUR DAILY FORECAST</p>
          <h1>Weather dashboard</h1>
          <p className="workspace-description">A little clarity for whatever the day brings.</p>
        </div>
        <span className="workspace-badge"><span aria-hidden="true">☼</span> Live weather</span>
      </header>

      <section className="workspace-panel weather-search-panel" aria-labelledby="weather-search-title">
        <div className="panel-heading">
          <div>
            <h2 id="weather-search-title">Find your forecast</h2>
            <p>Search any city using live data from OpenWeatherMap.</p>
          </div>
          <span className="weather-service-mark" aria-hidden="true">☁</span>
        </div>
        <form className="weather-form" onSubmit={searchWeather}>
          <label className="form-field">
            <span>City</span>
            <input
              required
              maxLength="100"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="e.g. Copenhagen"
              autoComplete="address-level2"
            />
          </label>
          <label className="form-field">
            <span>OpenWeatherMap API key</span>
            <input
              required
              type="password"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              placeholder="Enter your API key"
              autoComplete="off"
            />
          </label>
          <button className="primary-button weather-submit" type="submit" disabled={loading}>
            {loading ? <><span className="button-spinner" aria-hidden="true" /> Looking up…</> : 'Get weather'}
          </button>
        </form>
        <p className="weather-key-note">
          Your key is used only for this request and stays in this page session. Get a key from{' '}
          <a href="https://openweathermap.org/api" target="_blank" rel="noreferrer">OpenWeatherMap</a>.
        </p>
        {error && <div className="inline-alert" role="alert"><span aria-hidden="true">!</span>{error}</div>}
      </section>

      {weather ? (
        <section className="weather-result" aria-label={`Current weather in ${weather.name}`} aria-live="polite">
          <div className="weather-current">
            <div className="weather-location">
              <span className="workspace-kicker">CURRENT CONDITIONS</span>
              <h2>{weather.name}{weather.sys?.country ? <span>, {weather.sys.country}</span> : null}</h2>
              <p>{iconDescription.charAt(0).toUpperCase() + iconDescription.slice(1)}</p>
            </div>
            <div className="weather-reading">
              {weatherIcon && (
                <img
                  className="weather-icon"
                  src={`https://openweathermap.org/img/wn/${weatherIcon}@2x.png`}
                  alt={iconDescription}
                />
              )}
              <strong>{roundedTemperature}<sup>°C</sup></strong>
            </div>
          </div>

          <div className="weather-metrics">
            <article className="metric-card">
              <span className="metric-symbol" aria-hidden="true">◌</span>
              <span className="metric-label">HUMIDITY</span>
              <strong>{Number.isFinite(weather.main.humidity) ? `${weather.main.humidity}%` : '—'}</strong>
            </article>
            <article className="metric-card">
              <span className="metric-symbol" aria-hidden="true">↗</span>
              <span className="metric-label">WIND SPEED</span>
              <strong>{Number.isFinite(weather.wind.speed) ? `${weather.wind.speed} m/s` : '—'}</strong>
            </article>
            <article className="metric-card">
              <span className="metric-symbol" aria-hidden="true">↑</span>
              <span className="metric-label">SUNRISE</span>
              <strong>{cityTime(weather.sys?.sunrise, weather.timezone)}</strong>
            </article>
            <article className="metric-card">
              <span className="metric-symbol sunset-symbol" aria-hidden="true">↓</span>
              <span className="metric-label">SUNSET</span>
              <strong>{cityTime(weather.sys?.sunset, weather.timezone)}</strong>
            </article>
          </div>
          <p className="weather-units-note">Temperature in °C · Wind in m/s · Sunrise and sunset in local city time</p>
        </section>
      ) : !loading && !error ? (
        <section className="weather-empty">
          <div className="weather-empty-art" aria-hidden="true"><span>☼</span><i>☁</i></div>
          <strong>Your forecast, at a glance</strong>
          <p>Enter a city and API key above to see current conditions, wind, humidity, and daylight hours.</p>
        </section>
      ) : null}
    </main>
  )
}

export default Assignment4
