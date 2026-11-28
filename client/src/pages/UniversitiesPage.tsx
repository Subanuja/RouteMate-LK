import { GraduationCap, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DemoNotice } from '../components/DemoNotice'
import { PageHeader } from '../components/PageHeader'
import { universities } from '../data/universities'
import { todayIsoDate } from '../utils/dates'
import { journeyPlannerPath } from '../utils/journeySearch'

export function UniversitiesPage() {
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
          eyebrow="University travel"
          title="University connections"
          description="Choose a university and see whether its city already has a stop in the demonstration timetable. Campus gates, shuttles, and walking links are not included."
        />
        <DemoNotice>
          Coordinates and street addresses are not stored. A same-city stop is the listed demonstration stop, not a verified campus entrance.
        </DemoNotice>

        <div className="directory-tools">
          <label className="field">
            <span className="field-label">
              <Search size={16} aria-hidden="true" />
              Search universities
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try Colombo, Jaffna, or Peradeniya"
            />
          </label>
          <label className="field">
            <span className="field-label">Province</span>
            <select value={province} onChange={(event) => setProvince(event.target.value)}>
              <option value="all">All provinces</option>
              {provinces.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>

        {visible.length === 0 ? (
          <p className="directory-empty">No university matches that search.</p>
        ) : (
          <div className="directory-grid">
            {visible.map((item) => (
              <article key={item.id} className="directory-card">
                <div className="university-mark" aria-hidden="true">
                  <GraduationCap size={18} />
                  <span>{item.shortName}</span>
                </div>
                <h2>{item.name}</h2>
                <p>
                  {item.campus} · {item.city}, {item.district}
                </p>
                <p className="directory-meta">{item.province} Province</p>
                {item.connection.kind === 'same-city' ? (
                  <>
                    <p className="connection-yes">
                      Listed stop in this city: {item.connection.listedStopName}. This is not a campus shuttle.
                    </p>
                    <Link
                      className="btn btn-secondary"
                      to={journeyPlannerPath({
                        from: item.connection.listedStopName,
                        to: '',
                        fromStopId: item.connection.listedStopId,
                        toStopId: '',
                        date: todayIsoDate(),
                        time: '06:00',
                        mode: 'both',
                      })}
                    >
                      Use {item.connection.listedStopName} as the start
                    </Link>
                  </>
                ) : (
                  <p className="connection-no">{item.connection.note}</p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
