import Avatar from './Avatar.jsx'

export default function StudentRows({ students, select = () => {} }) {
  return <div>{students.map((student) => <button className="student-row" key={student.id} onClick={() => select(student)}><Avatar value={student.avatar} color={student.color} /><span className="text-start"><strong>{student.name}</strong><small>{student.course} · {student.city}</small></span><span className="ms-auto arrow">-&gt;</span></button>)}</div>
}
