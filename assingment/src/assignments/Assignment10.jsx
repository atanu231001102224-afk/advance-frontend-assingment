import { useState } from 'react'
import './Assignment10.css'

const PAGE_SIZE = 10
const OMDB_URL = 'https://www.omdbapi.com/'

function posterSource(poster) {
  return poster && poster !== 'N/A' ? poster : ''
}

function Assignment10({ onBack }) {
  const [apiKey, setApiKey] = useState('')
  const [query, setQuery] = useState('')
  const [submittedQuery, setSubmittedQuery] = useState('')
  const [movies, setMovies] = useState([])
  const [totalResults, setTotalResults] = useState(0)
  const [page, setPage] = useState(1)
  const [selectedMovie, setSelectedMovie] = useState(null)
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState('')
  const [error, setError] = useState('')

  const searchMovies = async (searchTerm, nextPage = 1) => {
    const term = searchTerm.trim()
    if (!apiKey.trim()) {
      setError('Add your OMDb API key to start searching.')
      return
    }
    if (!term) {
      setError('Enter a movie title to search.')
      return
    }

    setLoading(true)
    setError('')
    if (nextPage === 1) {
      setSelectedMovie(null)
      setMovies([])
      setTotalResults(0)
      setSubmittedQuery(term)
    }

    try {
      const params = new URLSearchParams({
        apikey: apiKey.trim(),
        s: term,
        type: 'movie',
        page: String(nextPage),
      })
      const response = await fetch(`${OMDB_URL}?${params}`)
      if (!response.ok) throw new Error('The movie service could not be reached. Try again.')
      const data = await response.json()
      if (data.Response === 'False') {
        setMovies([])
        setTotalResults(0)
        setError(data.Error === 'Movie not found!' ? '' : data.Error || 'No movies found.')
      } else {
        setMovies(data.Search || [])
        setTotalResults(Number(data.totalResults) || 0)
        setSubmittedQuery(term)
        setPage(nextPage)
      }
    } catch (requestError) {
      setError(requestError.message || 'Something went wrong while searching.')
    } finally {
      setLoading(false)
    }
  }

  const selectMovie = async (movie) => {
    setSelectedMovie(movie)
    setDetailLoading(true)
    setDetailError('')
    try {
      const params = new URLSearchParams({ apikey: apiKey.trim(), i: movie.imdbID, plot: 'full' })
      const response = await fetch(`${OMDB_URL}?${params}`)
      if (!response.ok) throw new Error('Could not load movie details.')
      const data = await response.json()
      if (data.Response !== 'False') setSelectedMovie(data)
      else setDetailError(data.Error || 'Could not load movie details.')
    } catch (requestError) {
      setDetailError(requestError.message || 'Could not load movie details. Please try again.')
    } finally {
      setDetailLoading(false)
    }
  }

  const toggleFavorite = (movie) => {
    setFavorites((current) => current.some((item) => item.imdbID === movie.imdbID)
      ? current.filter((item) => item.imdbID !== movie.imdbID)
      : [...current, movie])
  }

  const isFavorite = (movie) => favorites.some((item) => item.imdbID === movie.imdbID)
  const totalPages = Math.ceil(totalResults / PAGE_SIZE)

  return (
    <main className="a10-workspace">
      <header className="a10-topbar">
        <div className="a10-breadcrumb">
          {onBack && <button className="a10-back" type="button" onClick={onBack} aria-label="Back to assignments">←</button>}
          <span>Workspace</span><span className="a10-crumb-divider">/</span><span>Assignment 10</span>
        </div>
        <span className="a10-top-label">MOVIE EXPLORER</span>
      </header>

      <div className="a10-content">
        <section className="a10-hero">
          <div className="a10-hero-copy">
            <div className="a10-eyebrow"><span /> ASSIGNMENT 10</div>
            <h1>Find your next<br />favorite <em>film.</em></h1>
            <p>Search the movie archive, explore the details, and save the ones you love.</p>
          </div>
          <div className="a10-film-art" aria-hidden="true">
            <span className="a10-film-sun" />
            <span className="a10-film-card"><i /><i /><i /></span>
            <span className="a10-film-spark">✳</span>
          </div>
        </section>

        <section className="a10-api-panel" aria-label="Movie search">
          <label className="a10-api-key">
            <span>OMDb API KEY</span>
            <input
              type="password"
              autoComplete="off"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              placeholder="Enter your personal API key"
              aria-describedby="a10-key-help"
            />
          </label>
          <p id="a10-key-help" className="a10-key-help">Your key is used only for requests from this browser session.</p>
          <form
            className="a10-search-form"
            onSubmit={(event) => {
              event.preventDefault()
              searchMovies(query, 1)
            }}
          >
            <label className="a10-search-box">
              <span className="a10-search-icon" aria-hidden="true">⌕</span>
              <span className="a10-visually-hidden">Movie title</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a movie title…" />
            </label>
            <button type="submit" className="a10-search-button" disabled={loading}>
              {loading ? 'Searching…' : 'Search movies'} <span aria-hidden="true">↗</span>
            </button>
          </form>
        </section>

        {error && <div className="a10-message a10-error" role="alert">{error}</div>}

        <div className="a10-layout">
          <section className="a10-results-section" aria-labelledby="a10-results-title">
            <div className="a10-section-heading">
              <div>
                <span className="a10-section-kicker">THE COLLECTION</span>
                <h2 id="a10-results-title">{submittedQuery ? `Results for “${submittedQuery}”` : 'Movie results'}</h2>
              </div>
              {totalResults > 0 && <span className="a10-result-count">{totalResults.toLocaleString()} titles</span>}
            </div>

            {loading && movies.length === 0 ? (
              <div className="a10-empty-state" role="status"><span className="a10-loader" />Finding your movies…</div>
            ) : movies.length ? (
              <>
                <div className="a10-movie-grid">
                  {movies.map((movie) => {
                    const favorite = isFavorite(movie)
                    return (
                      <article className={`a10-movie-card${selectedMovie?.imdbID === movie.imdbID ? ' is-selected' : ''}`} key={movie.imdbID}>
                        <button className="a10-movie-select" type="button" onClick={() => selectMovie(movie)} aria-label={`View details for ${movie.Title}`}>
                          <span className="a10-poster">
                            {posterSource(movie.Poster)
                              ? <img src={movie.Poster} alt={`${movie.Title} poster`} loading="lazy" />
                              : <span className="a10-poster-fallback" aria-label="Poster unavailable">✳</span>}
                          </span>
                          <span className="a10-movie-info">
                            <strong>{movie.Title}</strong>
                            <span>{movie.Year || 'Year unknown'} <i>·</i> {movie.Type || 'Movie'}</span>
                          </span>
                        </button>
                        <button
                          className={`a10-favorite-button${favorite ? ' is-favorite' : ''}`}
                          type="button"
                          aria-pressed={favorite}
                          aria-label={`${favorite ? 'Remove' : 'Add'} ${movie.Title} ${favorite ? 'from' : 'to'} favorites`}
                          onClick={() => toggleFavorite(movie)}
                        >{favorite ? '♥' : '♡'}</button>
                      </article>
                    )
                  })}
                </div>
                {totalPages > 1 && (
                  <nav className="a10-pagination" aria-label="Movie result pages">
                    <button type="button" disabled={page <= 1 || loading} onClick={() => searchMovies(submittedQuery, page - 1)}>← Previous</button>
                    <span>Page <strong>{page}</strong> of {totalPages}</span>
                    <button type="button" disabled={page >= totalPages || loading} onClick={() => searchMovies(submittedQuery, page + 1)}>Next →</button>
                  </nav>
                )}
              </>
            ) : (
              <div className="a10-empty-state">
                <span className="a10-empty-icon" aria-hidden="true">▧</span>
                <strong>{submittedQuery && !error ? 'No titles found' : 'Your next watch starts here'}</strong>
                <span>{submittedQuery && !error ? 'Try another title or check the spelling.' : 'Enter an API key and a title to explore the movie archive.'}</span>
              </div>
            )}
          </section>

          <aside className="a10-side-column">
            <section className="a10-detail-panel" aria-labelledby="a10-detail-heading" aria-live="polite">
              <div className="a10-panel-heading">
                <div><span className="a10-section-kicker">SPOTLIGHT</span><h2 id="a10-detail-heading">Movie details</h2></div>
                {detailLoading && <span className="a10-mini-loader" aria-label="Loading details" />}
              </div>
              {selectedMovie ? (
                <div className="a10-detail-content">
                  {detailError && <p className="a10-message a10-error" role="alert">{detailError}</p>}
                  <div className="a10-detail-top">
                    {posterSource(selectedMovie.Poster) ? <img src={selectedMovie.Poster} alt={`${selectedMovie.Title} poster`} /> : <div className="a10-detail-poster-fallback">✳</div>}
                    <div className="a10-detail-title">
                      <h3>{selectedMovie.Title}</h3>
                      <span>{selectedMovie.Year} {selectedMovie.Rated && selectedMovie.Rated !== 'N/A' ? `· ${selectedMovie.Rated}` : ''}</span>
                      <span>{selectedMovie.Runtime && selectedMovie.Runtime !== 'N/A' ? selectedMovie.Runtime : selectedMovie.Genre}</span>
                      <div className="a10-rating" aria-label={`IMDb rating ${selectedMovie.imdbRating && selectedMovie.imdbRating !== 'N/A' ? selectedMovie.imdbRating : 'not available'}`}>
                        <span aria-hidden="true">★</span> {selectedMovie.imdbRating && selectedMovie.imdbRating !== 'N/A' ? selectedMovie.imdbRating : '—'}
                        <small>/ 10 IMDb</small>
                      </div>
                    </div>
                  </div>
                  <p className="a10-plot">{selectedMovie.Plot && selectedMovie.Plot !== 'N/A' ? selectedMovie.Plot : 'A full plot summary is not available for this title.'}</p>
                  {selectedMovie.Director && selectedMovie.Director !== 'N/A' && <p className="a10-detail-meta"><strong>Director</strong>{selectedMovie.Director}</p>}
                  {selectedMovie.Actors && selectedMovie.Actors !== 'N/A' && <p className="a10-detail-meta"><strong>Cast</strong>{selectedMovie.Actors}</p>}
                  <button className={`a10-detail-favorite${isFavorite(selectedMovie) ? ' is-favorite' : ''}`} type="button" aria-pressed={isFavorite(selectedMovie)} onClick={() => toggleFavorite(selectedMovie)}>
                    {isFavorite(selectedMovie) ? '♥ Saved to favorites' : '♡ Add to favorites'}
                  </button>
                </div>
              ) : (
                <div className="a10-detail-placeholder"><span aria-hidden="true">✦</span><p>Select a movie to see its rating, story, and cast.</p></div>
              )}
            </section>

            <section className="a10-favorites-panel" aria-labelledby="a10-favorites-heading">
              <div className="a10-panel-heading">
                <div><span className="a10-section-kicker">YOUR SHORTLIST</span><h2 id="a10-favorites-heading">Favorites <span>{favorites.length}</span></h2></div>
              </div>
              {favorites.length ? (
                <ul className="a10-favorite-list">
                  {favorites.map((movie) => (
                    <li key={movie.imdbID}>
                      <button type="button" onClick={() => selectMovie(movie)}>
                        <span className="a10-favorite-thumb">
                          {posterSource(movie.Poster) ? <img src={movie.Poster} alt="" /> : '✳'}
                        </span>
                        <span><strong>{movie.Title}</strong><small>{movie.Year}</small></span>
                        <span className="a10-favorite-heart" aria-hidden="true">♥</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : <p className="a10-favorites-empty">Save a movie and it will be waiting here.</p>}
            </section>
          </aside>
        </div>
        <footer className="a10-footer"><span>STUDYSPACE · ASSIGNMENT 10</span><span>Popcorn optional <b>✳</b></span></footer>
      </div>
    </main>
  )
}

export default Assignment10
