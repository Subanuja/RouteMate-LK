import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DemoNotice } from '../components/DemoNotice'
import { PageHeader } from '../components/PageHeader'
import { routeDirectory } from '../data/routeDirectory'
import { sriLankaLocations } from '../data/sriLankaLocations'
import { useI18n } from '../i18n/LanguageProvider'
import { todayIsoDate } from '../utils/dates'
import { journeyPlannerPath } from '../utils/journeySearch'

export function RoutesPage() {
  const { t, tx } = useI18n()
  const [params] = useSearchParams()
  const initialMode = params.get('mode') === 'train' ? 'train' : params.get('mode') === 'bus' ? 'bus' : 'all'
  const [mode, setMode] = useState<'all' | 'bus' | 'train'>(initialMode)
  const [query, setQuery] = useState('')
  const [province, setProvince] = useState('all')

  useEffect(() => {
    const next = params.get('mode')
    if (next === 'bus' || next === 'train') setMode(next)
    else setMode('all')
  }, [params])

  const provinces = useMemo(
    () => [...new Set(sriLankaLocations.map((place) => place.province))],
    [],
  )

  const places = sriLankaLocations.filter(
    (place) => province === 'all' || place.province === province,
  )

  const routes = routeDirectory.filter((route) => {
    const matchesMode = mode === 'all' || route.mode === mode
    const haystack = `${route.name} ${tx(route.name)} ${route.from} ${tx(route.from)} ${route.to} ${tx(route.to)} ${route.via.join(' ')} ${route.via.map((place) => tx(place)).join(' ')}`.toLowerCase()
    return matchesMode && haystack.includes(query.trim().toLowerCase())
  })

  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          tone="schedules"
          eyebrow={t('routes.eyebrow')}
          title={t('routes.title')}
          description={t('routes.description')}
        />
        <DemoNotice>{t('routes.notice')}</DemoNotice>

        <div className="tablist" role="tablist" aria-label={t('routes.type')}>
          {(['all', 'bus', 'train'] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={mode === item}
              className={mode === item ? 'is-selected' : ''}
              onClick={() => setMode(item)}
            >
              {item === 'all' ? t('routes.all') : item === 'bus' ? t('routes.bus') : t('routes.train')}
            </button>
          ))}
        </div>

        <label className="field">
          <span className="field-label">{t('routes.search')}</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('routes.placeholder')}
          />
        </label>

        <section className="stack" aria-labelledby="corridor-heading">
          <h2 id="corridor-heading">{t('routes.count', { count: routes.length })}</h2>
          {routes.length === 0 ? (
            <p className="directory-empty">{t('routes.empty')}</p>
          ) : (
            <div className="directory-grid">
              {routes.map((route) => (
                <article key={route.id} className="directory-card">
                  <p className={`mode-pill is-${route.mode}`}>{route.mode === 'bus' ? t('search.bus') : t('search.train')}</p>
                  <h2>{tx(route.name)}</h2>
                  <p>{t('routes.to', { from: tx(route.from), to: tx(route.to) })}</p>
                  <p className="directory-meta">
                    {route.via.length > 0
                      ? t('routes.via', { places: route.via.map((place) => tx(place)).join(', ') })
                      : t('routes.noVia')}
                  </p>
                  <p className="directory-meta">{route.searchNote ? tx(route.searchNote) : t('routes.demoReady')}</p>
                  <Link
                    className="btn btn-secondary"
                    to={journeyPlannerPath({
                      from: route.searchStopIds.fromId === 'colombo-fort' ? 'Colombo Fort' : route.from,
                      to: route.searchStopIds.toId === 'nanu-oya' ? 'Nanu Oya' : route.to,
                      fromStopId: route.searchStopIds.fromId,
                      toStopId: route.searchStopIds.toId,
                      date: todayIsoDate(),
                      time: '',
                      mode: route.mode,
                    })}
                  >
                    {t('routes.searchJourneys')}
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="stack" aria-labelledby="places-directory-heading">
          <h2 id="places-directory-heading">{t('routes.places')}</h2>
          <p className="directory-meta">
            {t('routes.placesNote', { count: sriLankaLocations.length })}
          </p>
          <label className="field">
            <span className="field-label">{t('routes.province')}</span>
            <select value={province} onChange={(event) => setProvince(event.target.value)}>
              <option value="all">{t('routes.allProvinces')}</option>
              {provinces.map((item) => (
                <option key={item} value={item}>
                  {tx(item)}
                </option>
              ))}
            </select>
          </label>
          <ul className="place-index">
            {places.map((place) => (
              <li key={place.id}>
                <strong>{tx(place.name)}</strong>
                <span>
                  {tx(place.district)}, {tx(place.province)}
                  {place.listedStopId ? ` · ${t('routes.listed')}` : ` · ${t('routes.noStop')}`}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
