import { Bus, Radio } from 'lucide-react'
import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { Button } from '../components/Button'
import { FormError } from '../components/FormError'
import { LiveBusMap } from '../components/LiveBusMap'
import { PageHeader } from '../components/PageHeader'
import { useI18n } from '../i18n/LanguageProvider'
import type { MessageKey } from '../i18n/messages'
import { ApiError } from '../services/api'
import { getLiveBuses, getTrackingStatus, watchRoute } from '../services/trackingService'
import type { LiveBus, TrackingReason, TrackingSnapshot } from '../types/tracking'

const demonstrationRouteNumbers = ['1', '2', '4', '15', '31', '49']

const reasonText: Record<Exclude<TrackingReason, 'LIVE'>, MessageKey> = {
  NO_DATABASE: 'live.noDatabase',
  NO_PROVIDER: 'live.noProvider',
  NO_POSITIONS: 'live.noPositions',
  STALE: 'live.stale',
}

const statusText: Record<LiveBus['status'], MessageKey> = {
  MOVING: 'live.moving',
  STOPPED: 'live.stopped',
  DATA_UNAVAILABLE: 'live.unavailableStatus',
}

const emptySnapshot: TrackingSnapshot = {
  liveTrackingAvailable: false,
  reason: 'NO_PROVIDER',
  buses: [],
  freshnessSeconds: 90,
}

function formatGpsTime(value: string) {
  const time = new Date(value)
  if (Number.isNaN(time.getTime())) return value
  return time.toLocaleString()
}

export function LiveTrackingPage() {
  const { t } = useI18n()
  const [routeNumber, setRouteNumber] = useState('1')
  const [activeRoute, setActiveRoute] = useState('')
  const [snapshot, setSnapshot] = useState<TrackingSnapshot>(emptySnapshot)
  const [loading, setLoading] = useState(true)
  const [statusKnown, setStatusKnown] = useState(false)
  const [error, setError] = useState('')
  const [mapError, setMapError] = useState(false)
  const [socketOn, setSocketOn] = useState(false)
  const mapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ?? ''

  useEffect(() => {
    let cancelled = false
    getTrackingStatus()
      .then((data) => {
        if (cancelled) return
        setSnapshot(data)
        setStatusKnown(true)
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setError(loadError instanceof ApiError ? loadError.message : t('live.server'))
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [t])

  useEffect(() => {
    if (!activeRoute) return
    let cancelled = false
    const stop = watchRoute(activeRoute, (buses) => {
      if (cancelled) return
      setSocketOn(true)
      setSnapshot((current) => {
        const others = current.buses.filter(
          (bus) => bus.routeNumber === activeRoute && !buses.some((next) => next.vehicleId === bus.vehicleId),
        )
        const nextBuses = [...buses, ...others]
        return {
          ...current,
          liveTrackingAvailable: nextBuses.length > 0,
          reason: nextBuses.length > 0 ? 'LIVE' : current.reason,
          buses: nextBuses,
        }
      })
    })
    const poll = window.setInterval(() => {
      getLiveBuses(activeRoute)
        .then((data) => {
          if (!cancelled) setSnapshot(data)
        })
        .catch(() => {
          if (!cancelled) setSocketOn(false)
        })
    }, 15000)
    return () => {
      cancelled = true
      stop()
      window.clearInterval(poll)
    }
  }, [activeRoute])

  const unavailable = !snapshot.liveTrackingAvailable || snapshot.buses.length === 0
  const reason = snapshot.reason === 'LIVE' ? 'NO_POSITIONS' : snapshot.reason
  const routeLine = useMemo(
    () => snapshot.buses.some((bus) => bus.routePath && bus.routePath.length > 1),
    [snapshot.buses],
  )

  async function track(event: FormEvent) {
    event.preventDefault()
    const nextRoute = routeNumber.trim()
    if (!nextRoute) {
      setError(t('live.needRoute'))
      return
    }
    setLoading(true)
    setError('')
    setSocketOn(false)
    try {
      const data = await getLiveBuses(nextRoute)
      setSnapshot(data)
      setActiveRoute(nextRoute)
      setStatusKnown(true)
    } catch (loadError: unknown) {
      setError(loadError instanceof ApiError ? loadError.message : t('live.server'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          tone="tracking"
          eyebrow={t('live.eyebrow')}
          title={t('live.title')}
          description={t('live.description')}
        />

        <form className="tracking-toolbar" onSubmit={track}>
          <label className="field">
            <span className="field-label">{t('live.route')}</span>
            <input
              value={routeNumber}
              onChange={(event) => setRouteNumber(event.target.value)}
              placeholder={t('live.routePlaceholder')}
              list="demonstration-route-numbers"
              maxLength={20}
            />
          </label>
          <datalist id="demonstration-route-numbers">
            {demonstrationRouteNumbers.map((number) => (
              <option key={number} value={number} />
            ))}
          </datalist>
          <Button type="submit" disabled={loading}>
            <Radio size={18} aria-hidden="true" />
            {loading ? t('live.tracking') : t('live.track')}
          </Button>
        </form>
        <p className="result-note">{t('live.helper')}</p>
        {error ? <FormError message={error} /> : null}

        <section className="tracking-dashboard" aria-label={t('live.dashboard')}>
          <div className="tracking-summary">
            <p className={unavailable ? 'tracking-banner is-unavailable' : 'tracking-banner is-live'}>
              {unavailable ? t('live.unavailable') : t('live.liveCount', { count: snapshot.buses.length })}
            </p>
            {unavailable ? (
              <p>{statusKnown ? t(reasonText[reason]) : t('live.tracking')}</p>
            ) : (
              <p>{t('live.liveExplain')}</p>
            )}
            <p className="result-note">{socketOn ? t('live.socket') : t('live.socketOff')}</p>
            <ul className="tracking-legend">
              <li><span className="dot dot-station" /> {t('live.moving')}</li>
              <li><span className="dot dot-bus" /> {t('live.stopped')}</li>
              <li><span className="dot" /> {t('live.unavailableStatus')}</li>
            </ul>
          </div>

          <div className="tracking-stage">
            {!unavailable && mapsKey && !mapError ? (
              <LiveBusMap apiKey={mapsKey} buses={snapshot.buses} onError={() => setMapError(true)} />
            ) : (
              <div className="tracking-empty">
                <Bus size={28} aria-hidden="true" />
                <strong>{unavailable ? t('live.unavailable') : t('live.liveCount', { count: snapshot.buses.length })}</strong>
                <p>{unavailable ? t('live.mapWaiting') : t('live.mapMissing')}</p>
              </div>
            )}
            {!unavailable ? (
              <p className="result-note">{routeLine ? t('live.routeLine') : t('live.noRouteLine')}</p>
            ) : null}
            {!unavailable ? <p className="result-note">{t('live.mapNote')}</p> : null}
          </div>
        </section>

        <section className="stack" aria-labelledby="live-availability">
          <h2 id="live-availability">{t('live.availability')}</h2>
          {unavailable ? (
            <p>{t('live.none')}</p>
          ) : (
            <div className="tracking-grid">
              {snapshot.buses.map((bus) => (
                <article key={bus.vehicleId} className="tracking-card">
                  <p className={`badge status-${bus.status.toLowerCase()}`}>{t(statusText[bus.status])}</p>
                  <h3>
                    {t('live.routeShort')} {bus.routeNumber}
                  </h3>
                  <p>{bus.vehicleId}</p>
                  <dl className="meta-list">
                    <div>
                      <dt>{t('live.location')}</dt>
                      <dd>
                        {bus.latitude.toFixed(5)}, {bus.longitude.toFixed(5)}
                      </dd>
                    </div>
                    <div>
                      <dt>{t('live.direction')}</dt>
                      <dd>
                        {bus.direction && bus.heading != null
                          ? `${bus.direction} · ${Math.round(bus.heading)}°`
                          : t('live.unavailableStatus')}
                      </dd>
                    </div>
                    <div>
                      <dt>{t('live.speed')}</dt>
                      <dd>
                        {bus.speedKmh == null ? t('live.unavailableStatus') : `${bus.speedKmh} km/h`}
                      </dd>
                    </div>
                    <div>
                      <dt>{t('live.updated')}</dt>
                      <dd>{formatGpsTime(bus.recordedAt)}</dd>
                    </div>
                    <div>
                      <dt>{t('live.provider')}</dt>
                      <dd>{bus.providerId}</dd>
                    </div>
                    <div>
                      <dt>{t('live.departure')}</dt>
                      <dd>
                        {bus.departure
                          ? `${bus.departure.stopName} · ${formatGpsTime(bus.departure.departedAt)} · ${t('live.reported')}`
                          : t('live.unavailableStatus')}
                      </dd>
                    </div>
                    <div>
                      <dt>{t('live.eta')}</dt>
                      <dd>
                        {bus.eta
                          ? `${bus.eta.stopName} · ${t('live.minutes', { count: bus.eta.minutes })} · ${t('live.estimate')}`
                          : t('live.unavailableStatus')}
                      </dd>
                    </div>
                  </dl>
                  <p className="badge">{t('live.liveBadge')}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
