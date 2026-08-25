import { useMemo } from 'react'
import StudentRows from '../components/StudentRows.jsx'

export default function FindMatch({ students, current, type, setType, select }) {
  const options = [['Class', 'Same class'], ['City', 'Same city'], ['Course', 'Same course'], ['DOB', 'Same date of birth']]
  const matches = useMemo(() => students.filter((item) => item.id !== current.id && ((type === 'Class' && item.className === current.className) || (type === 'City' && item.city === current.city) || (type === 'Course' && item.course === current.course) || (type === 'DOB' && item.dob.slice(5) === current.dob.slice(5)))), [students, current, type])
  const selectedLabel = options.find(([value]) => value === type)[1]

  return <div>
            <section className="match-hero">
              <div>
              <span className="small-kicker">SMART DISCOVERY</span>
              <h2>Find common ground.</h2>
              <p>Choose a filter to see people in your campus network who share it with you.</p>
              </div>
            <div className="match-orbit">{matches.length}<small>matches</small>
            </div>
            </section>
            <div className="filter-tabs">{options.map(([value, label]) => <button key={value} className={type === value ? 'active' : ''} onClick={() => setType(value)}>{label}</button>)}
            </div>
            <section className="panel match-results">
              <div className="section-heading">
              <h2>{selectedLabel}</h2>
              <span className="muted">{matches.length} people found</span>
              </div>{matches.length ? <StudentRows students={matches} select={select} /> : <div className="empty-state">No students match this filter yet.</div>}
          </section>
          </div>
}
