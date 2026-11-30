import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DemoNotice } from '../components/DemoNotice'
import { EmptyState } from '../components/EmptyState'
import { FormError } from '../components/FormError'
import { JourneyCard } from '../components/JourneyCard'
import { JourneySearchForm } from '../components/JourneySearchForm'
import { LoadingState } from '../components/LoadingState'
import { PageHeader } from '../components/PageHeader'
import { useI18n } from '../i18n/LanguageProvider'
import { ApiError } from '../services/api'
import { searchJourneys } from '../services/transportService'
import type { JourneySample, JourneySearchValues } from '../types'
import {
  hasJourneySearch,
  parseJourneySearch,
  toJourneySearchParams,
} from '../utils/journeySearch'
import { toJourneyCard } from '../utils/journeyResults'
import { hasJourneyErrors, validateJourneySearch } from '../utils/validation'

type ResultsState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; journeys: JourneySample[]; disclaimer: string }
  | { status: 'empty'; message: string }
  | { status: 'error'; message: string }

export function JourneyPlannerPage() {
  const { t, tx } = useI18n()
  const [searchParams, setSearchParams] = useSearchParams()
  const queryString = searchParams.toString()
  const busSortParam = searchParams.get('busSort')
  const busSort =
    busSortParam === 'shortest' || busSortParam === 'fare' ? busSortParam : 'earliest'
  const valuesFromUrl = useMemo(
    () => parseJourneySearch(new URLSearchParams(queryString)),
    [queryString],
  )
  const formKey = queryString
  const [results, setResults] = useState<ResultsState>({ status: 'idle' })
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    if (!hasJourneySearch(valuesFromUrl)) {
      setResults({ status: 'idle' })
      setSelectedId(null)
      return
    }

    if (hasJourneyErrors(validateJourneySearch(valuesFromUrl))) {
      setResults({ status: 'idle' })
      setSelectedId(null)
      return
    }

    let cancelled = false
    setResults({ status: 'loading' })
    setSelectedId(null)

    searchJourneys({
      originStopId: valuesFromUrl.fromStopId,
      destinationStopId: valuesFromUrl.toStopId,
      departureTime: valuesFromUrl.time || '00:00',
      transportMode: valuesFromUrl.mode,
      maxTransfers: 1,
      sortBy: 'FASTEST',
      busSort,
    })
      .then((response) => {
        if (cancelled) return
        if (response.data.journeys.length === 0) {
          setResults({
            status: 'empty',
            message:
              response.message ||
              'No demonstration journey was found for this search.',
          })
          return
        }
        setResults({
          status: 'success',
          journeys: response.data.journeys.map(toJourneyCard),
          disclaimer: response.meta.disclaimer,
        })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setResults({
          status: 'error',
          message:
            error instanceof ApiError
              ? error.message
              : 'The journey search could not be completed. Check that the backend is running.',
        })
      })

    return () => {
      cancelled = true
    }
  }, [valuesFromUrl, busSort])

  function handleSearch(values: JourneySearchValues) {
    const params = toJourneySearchParams(values)
    if (busSort !== 'earliest') params.set('busSort', busSort)
    setSearchParams(params)
  }

  function handleClear() {
    setSearchParams({})
    setResults({ status: 'idle' })
    setSelectedId(null)
  }

  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          tone="planner"
          eyebrow={t('planner.eyebrow')}
          title={t('planner.title')}
          description={t('planner.description')}
        />
        <div className="planner-search">
        <JourneySearchForm
          key={formKey || 'empty'}
          submitLabel={t('search.planner')}
          initialValues={valuesFromUrl}
          onSubmit={handleSearch}
          onClear={handleClear}
        />
        </div>
        <DemoNotice>
          {t('planner.notice')} <Link to="/data-coverage">{t('nav.coverage')}</Link>
        </DemoNotice>

        {results.status === 'idle' ? (
          <EmptyState
            title={t('planner.emptyTitle')}
            description={t('planner.emptyText')}
          />
        ) : null}

        {results.status === 'loading' ? (
          <LoadingState label={t('planner.loading')} />
        ) : null}

        {results.status === 'error' ? (
          <FormError message={tx(results.message)} />
        ) : null}

        {results.status === 'empty' ? (
          <EmptyState
            title={t('planner.noTitle')}
            description={tx(results.message)}
          />
        ) : null}

        {results.status === 'success' ? (
          <section aria-labelledby="sample-journeys">
            <div className="section-heading">
              <h2 id="sample-journeys">{t('planner.heading')}</h2>
              <p>
                {t('planner.summary', {
                  count: results.journeys.length,
                  options:
                    results.journeys.length === 1
                      ? t('planner.option')
                      : t('planner.options'),
                  from: tx(valuesFromUrl.from),
                  to: tx(valuesFromUrl.to),
                  disclaimer: tx(results.disclaimer),
                })}
              </p>
              <label className="field">
                <span className="field-label">{t('planner.sort')}</span>
                <select
                  value={busSort}
                  onChange={(event) => {
                    const next = new URLSearchParams(searchParams)
                    next.set('busSort', event.target.value)
                    setSearchParams(next)
                  }}
                >
                  <option value="earliest">{t('planner.sortEarliest')}</option>
                  <option value="shortest">{t('planner.sortShortest')}</option>
                  <option value="fare">{t('planner.sortFare')}</option>
                </select>
              </label>
              {valuesFromUrl.time ? null : <p className="result-note">{t('planner.noTime')}</p>}
            </div>
            <div className="stack">
              {results.journeys.map((journey, index) => (
                <JourneyCard
                  key={journey.id}
                  journey={journey}
                  recommended={index === 0}
                  recommendLabel={
                    journey.dataStatus === 'OFFICIAL'
                      ? busSort === 'fare'
                        ? t('planner.sortFare')
                        : busSort === 'shortest'
                          ? t('planner.sortShortest')
                          : t('planner.sortEarliest')
                      : t('planner.fastest')
                  }
                  selected={selectedId === journey.id}
                  onSelect={setSelectedId}
                />
              ))}
            </div>
            {selectedId ? (
              <p className="result-note" role="status">
                {t('planner.selectedNote')}
              </p>
            ) : null}
          </section>
        ) : null}
      </div>
    </div>
  )
}
