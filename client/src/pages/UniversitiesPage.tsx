import { GraduationCap, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DemoNotice } from '../components/DemoNotice'
import { PageHeader } from '../components/PageHeader'
import { universities, universityDemo } from '../data/universities'
import { useI18n } from '../i18n/LanguageProvider'
import { todayIsoDate } from '../utils/dates'
import { journeyPlannerPath } from '../utils/journeySearch'

export function UniversitiesPage() {
  const { t, tx } = useI18n()
  const [query, setQuery] = useState('')
  const [province, setProvince] = useState('all')
  const provinces = useMemo(
    () => [...new Set(universities.map((item) => item.province))],
    [],
  )

  const visible = universities.filter((item) => {
    const haystack = `${item.name} ${item.city} ${item.campus} ${item.district}`.toLowerCase()
    const matchesQuery = haystack.includes(query.trim().toLowerCase())
    const matchesProvince = province === 'all' || item.province === province
    return matchesQuery && matchesProvince
  })

  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          tone="planner"
          eyebrow={t('universities.eyebrow')}
          title={t('universities.title')}
          description={t('universities.description')}
        />
        <DemoNotice>{t('universities.notice')}</DemoNotice>

        <div className="directory-tools">
          <label className="field">
            <span className="field-label">
              <Search size={16} aria-hidden="true" />
              {t('universities.search')}
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('universities.placeholder')}
            />
          </label>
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
        </div>

        <p className="directory-count">{t('universities.count', { count: visible.length })}</p>
        {visible.length === 0 ? (
          <p className="directory-empty">{t('universities.empty')}</p>
        ) : (
          <div className="directory-grid university-grid">
            {visible.map((item) => (
              <article key={item.id} className="directory-card">
                <div className="university-mark" aria-hidden="true">
                  <GraduationCap size={18} />
                  <span>{item.shortName}</span>
                </div>
                <h2>{tx(item.name)}</h2>
                <p>
                  {tx(item.campus)} · {tx(item.city)}, {tx(item.district)}
                </p>
                <p className="directory-meta">{t('universities.province', { name: tx(item.province) })}</p>
                {item.connection.kind === 'same-city' ? (
                  <p className="connection-yes">
                    {t('universities.listed', { stop: tx(item.connection.listedStopName) })}
                  </p>
                ) : (
                  <p className="connection-no">{tx(item.connection.note)}</p>
                )}
                <Link
                  className="btn btn-secondary"
                  to={(() => {
                    const demo = universityDemo(item.id)
                    return journeyPlannerPath({
                      from: demo.from,
                      to: demo.to,
                      fromStopId: demo.fromId,
                      toStopId: demo.toId,
                      date: todayIsoDate(),
                      time: '',
                      mode: demo.mode,
                    })
                  })()}
                >
                  {t('universities.tryDemo')}
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
