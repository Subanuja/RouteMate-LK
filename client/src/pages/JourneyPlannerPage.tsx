import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DemoNotice } from '../components/DemoNotice'
import { EmptyState } from '../components/EmptyState'
import { FormError } from '../components/FormError'
import { JourneyCard } from '../components/JourneyCard'
import { JourneySearchForm } from '../components/JourneySearchForm'
import { LoadingState } from '../components/LoadingState'
import { PageHeader } from '../components/PageHeader'
import { demoDataLabel } from '../data/labels'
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
  const [searchParams, setSearchParams] = useSearchParams()
  const queryString = searchParams.toString()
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
      departureTime: valuesFromUrl.time,
      transportMode: valuesFromUrl.mode,
      maxTransfers: 1,
      sortBy: 'FASTEST',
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
  }, [valuesFromUrl])

  function handleSearch(values: JourneySearchValues) {
    setSearchParams(toJourneySearchParams(values))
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
          eyebrow="Find Your Route. Enjoy Your Journey."
          title="Plan Your Journey"
          description="Discover smarter ways to travel across Sri Lanka. Times below come from the demonstration dataset, not a live timetable."
        />
        <div className="planner-search">
        <JourneySearchForm
          key={formKey || 'empty'}
          submitLabel="Search Journey"
          initialValues={valuesFromUrl}
          onSubmit={handleSearch}
          onClear={handleClear}
        />
        </div>
        <DemoNotice>
          {demoDataLabel}. Schedules used by this search are demonstration
          records. They are not live or officially verified.
        </DemoNotice>

        {results.status === 'idle' ? (
          <EmptyState
            title="Start a demonstration search"
            description="Select a starting stop and destination, then choose a date and time. Calculated demonstration options will appear here."
          />
        ) : null}

        {results.status === 'loading' ? (
          <LoadingState label="Searching demonstration journeys" />
        ) : null}

        {results.status === 'error' ? (
          <FormError message={results.message} />
        ) : null}

        {results.status === 'empty' ? (
          <EmptyState
            title="No demonstration journeys"
            description={results.message}
          />
        ) : null}

        {results.status === 'success' ? (
          <section aria-labelledby="sample-journeys">
            <div className="section-heading">
              <h2 id="sample-journeys">Journey options</h2>
              <p>
                {`${results.journeys.length} calculated ${results.journeys.length === 1 ? 'option' : 'options'} for ${valuesFromUrl.from} to ${valuesFromUrl.to}. Ordered fastest first. ${results.disclaimer}`}
              </p>
            </div>
            <div className="stack">
              {results.journeys.map((journey, index) => (
                <JourneyCard
                  key={journey.id}
                  journey={journey}
                  recommended={index === 0}
                  selected={selectedId === journey.id}
                  onSelect={setSelectedId}
                />
              ))}
            </div>
            {selectedId ? (
              <p className="result-note" role="status">
                You selected this demonstration option. Open View details to see
                each leg and any transfer.
              </p>
            ) : null}
          </section>
        ) : null}
      </div>
    </div>
  )
}
