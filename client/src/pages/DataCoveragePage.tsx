import { useEffect, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { FormError } from '../components/FormError'
import { LoadingState } from '../components/LoadingState'
import { useI18n } from '../i18n/LanguageProvider'
import { ApiError, getJson } from '../services/api'

type Coverage = {
  routes: number
  schedules: number
  operators: number
  stops: number
  vehicles: number
  fares: number
  unresolvedNames: number
  missingTimetables: number
  rejectedFragments: number
  districts: { total: number; covered: string[]; missing: string[] }
  lastUpdate: { checked_at: string; message: string } | null
  sources: { title: string; publisher: string; url: string; retrieved_on: string | null; effective_from: string | null }[]
  gaps: { source: string; missing: string }[]
}

export function DataCoveragePage() {
  const { t } = useI18n()
  const [report, setReport] = useState<Coverage | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    getJson<{ success: true; data: Coverage }>('/api/official/coverage')
      .then((response) => {
        if (!cancelled) setReport(response.data)
      })
      .catch((loadError: unknown) => {
        if (cancelled) return
        setError(loadError instanceof ApiError ? loadError.message : 'The coverage report could not be loaded.')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const stats = report
    ? [
        [t('coverage.routes'), report.routes],
        [t('coverage.schedules'), report.schedules],
        [t('coverage.operators'), report.operators],
        [t('coverage.stops'), report.stops],
        [t('coverage.vehicles'), report.vehicles],
        [t('coverage.fares'), report.fares],
        [t('coverage.districts'), `${report.districts.covered.length} / ${report.districts.total}`],
        [t('coverage.missingTimetables'), report.missingTimetables],
        [t('coverage.unresolved'), report.unresolvedNames],
        [t('coverage.rejected'), report.rejectedFragments],
      ]
    : []

  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          tone="schedules"
          eyebrow={t('coverage.eyebrow')}
          title={t('coverage.title')}
          description={t('coverage.description')}
        />
        {!report && !error ? <LoadingState label={t('planner.loading')} /> : null}
        {error ? <FormError message={error} /> : null}
        {report ? (
          <>
            <div className="coverage-grid">
              {stats.map(([label, value]) => (
                <article className="coverage-stat" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </article>
              ))}
            </div>
            <p>
              {t('coverage.updated')}: {report.lastUpdate?.checked_at?.slice(0, 10) || t('planner.notPublished')}
            </p>
            {report.districts.missing.length ? (
              <section className="stack">
                <h2>{t('coverage.missingDistricts')}</h2>
                <p>{report.districts.missing.join(', ')}</p>
              </section>
            ) : null}
            <section className="stack">
              <h2>{t('coverage.gaps')}</h2>
              <div className="gap-list">
                {report.gaps.map((gap) => (
                  <article className="gap-card" key={gap.source}>
                    <h3>{gap.source}</h3>
                    <p>{gap.missing}</p>
                  </article>
                ))}
              </div>
            </section>
            <section className="stack">
              <h2>{t('coverage.sources')}</h2>
              <ul className="gap-list">
                {report.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} rel="noreferrer" target="_blank">
                      {source.publisher}: {source.title}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
            <p>{t('coverage.import')}</p>
          </>
        ) : null}
      </div>
    </div>
  )
}
