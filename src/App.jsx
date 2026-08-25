import { useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import './App.css'
import Students from './pages/Students.jsx'

const navItems = [['dashboard', 'Overview'], ['students', 'Students'], ['matches', 'Find matches']]
const ADMIN_STUDENTS_API = 'http://127.0.0.1:3000/api/admin/students'
const STUDENT_MATCH_APIS = {
  Class: 'http://127.0.0.1:3000/api/student/same/class',
  City: 'http://127.0.0.1:3000/api/student/same/city',
  Course: 'http://127.0.0.1:3000/api/student/same/course',
}
const AUTH_TOKEN_COOKIE = 'student-auth-token'

const getCookie = (name) => document.cookie.split('; ').find((item) => item.startsWith(`${name}=`))?.split('=')[1] || ''
const setCookie = (name, value) => { document.cookie = `${name}=${encodeURIComponent(value)}; max-age=604800; path=/; SameSite=Lax` }
const clearCookie = (name) => { document.cookie = `${name}=; max-age=0; path=/; SameSite=Lax` }

function App() {
  const [role, setRole] = useState(() => localStorage.getItem('student-role'))
  const [token, setToken] = useState(() => decodeURIComponent(getCookie(AUTH_TOKEN_COOKIE)))
  const [students, setStudents] = useState([])
  const [matchType, setMatchType] = useState('Class')
  const [formOpen, setFormOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const navigate = useNavigate()
  const location = useLocation()
  const view = location.pathname.split('/').filter(Boolean).pop() || 'dashboard'
  useEffect(() => {
    if (!role) {
      clearCookie(AUTH_TOKEN_COOKIE)
      localStorage.removeItem('student-role')
    }
  }, [role])
  useEffect(() => {
    if (role !== 'admin' || !token) return
    const fetchStudents = async () => {
      try {
        const response = await fetch(ADMIN_STUDENTS_API, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || 'Unable to load students')
        setStudents(Array.isArray(data) ? data : data.students || data.data || [])
      } catch (error) {
        console.error('Error fetching students:', error)
        setStudents([])
      } finally {
      }
    }

    fetchStudents()
  }, [role, token])
  const handleLogin = (nextRole, result) => {
    const nextToken = result.token || result.accessToken || result.data?.token || result.data?.accessToken || result.data?.access_token
    if (!nextToken) {
      console.error('Login succeeded but no authentication token was returned')
      return
    }
    setCookie(AUTH_TOKEN_COOKIE, nextToken)
    setToken(nextToken)
    setRole(nextRole)
    localStorage.setItem('student-role', nextRole)
    navigate(nextRole === 'admin' ? '/admin/dashboard' : '/student/dashboard')
  }
  if (!role) return <Login onLogin={handleLogin} />
  const isAdmin = role === 'admin'
  const current = students[0] || { name: 'Student', avatar: 'ST', color: 'coral', id: null, className: '', city: '', course: '', dob: '' }
  const addStudent = async (event) => {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    try {
      const response = await fetch(ADMIN_STUDENTS_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.message || result.error || 'Unable to add student')

      const student = result.student || result.data || result
      setStudents((items) => [...items, student])
      setFormOpen(false)
    } catch (error) {
      console.error('Error adding student:', error)
    }
  }
  const go = (nextView) => navigate(isAdmin ? `/admin/${nextView}` : `/student/${nextView === 'students' ? 'profile' : nextView}`)
  return <div className="portal"><aside className="sidebar d-flex flex-column"><div className="brand"><b>S</b><span>student<span>ly</span></span></div><div className="profile-mini d-flex align-items-center gap-2 mt-5 mb-4"><Avatar value={isAdmin ? 'AD' : current.avatar} color="coral" /><div><strong>{isAdmin ? 'Admin workspace' : current.name}</strong><small>{isAdmin ? 'Administrator' : 'Student account'}</small></div></div><div className="nav-label">Workspace</div><nav className="nav flex-column gap-1">{navItems.map(([key, label]) => <button key={key} className={`nav-link text-start ${view === key ? 'active' : ''}`} onClick={() => go(key)}><i className={`nav-icon ${key}`}></i>{label}{key === 'matches' && <em>4</em>}</button>)}</nav><div className="sidebar-bottom mt-auto"><div className="nav-label">Account</div><button className="nav-link text-start" onClick={() => go('profile')}><i className="nav-icon profile"></i>My profile</button><button className="nav-link text-start" onClick={() => { setRole(null); navigate('/') }}><i className="nav-icon logout"></i>Sign out</button></div></aside><main className="main-content"><header className="topbar d-flex justify-content-between align-items-center"><div><p className="eyebrow">Tuesday, 22 October 2024</p><h1>{view === 'dashboard' ? `Good morning, ${isAdmin ? 'Admin' : current.name.split(' ')[0]}` : view === 'students' ? 'Students' : view === 'matches' ? 'Find your people' : 'My profile'}</h1></div><div className="d-flex align-items-center gap-3"><button className="notification" aria-label="Notifications">*</button><Avatar value={isAdmin ? 'AD' : current.avatar} color="coral" /></div></header><Routes><Route path="/admin/dashboard" element={isAdmin ? <Dashboard admin students={students} go={go} /> : <Navigate to="/student/dashboard" replace />} /><Route path="/admin/students" element={isAdmin ? <Students students={students} add={() => setFormOpen(true)} remove={(id) => setStudents(students.filter((item) => item.id !== id))} select={setSelected} /> : <Navigate to="/student/dashboard" replace />} />
  <Route path="/admin/matches" element={isAdmin ? <Matches students={students} current={current} type={matchType} setType={setMatchType} select={setSelected} admin token={token} /> : <Navigate to="/student/dashboard" replace />} />
  <Route path="/admin/profile" element={isAdmin ? <Profile student={current} /> : <Navigate to="/student/dashboard" replace />} />
  <Route path="/student/dashboard" element={!isAdmin ? <Dashboard admin={false} students={students} go={go} /> : <Navigate to="/admin/dashboard" replace />} />
  <Route path="/student/matches" element={!isAdmin ? <Matches students={students} current={current} type={matchType} setType={setMatchType} select={setSelected} token={token} /> : <Navigate to="/admin/dashboard" replace />} />
  <Route path="/student/profile" element={!isAdmin ? <Profile student={current} /> : <Navigate to="/admin/dashboard" replace />} /><Route path="*" element={<Navigate to={isAdmin ? "/admin/dashboard" : "/student/dashboard"} replace />} /></Routes></main>
  {formOpen && <AddStudent close={() => setFormOpen(false)} submit={addStudent} />}{selected && <StudentModal student={selected} close={() => setSelected(null)} />}</div>
}

function Login({ onLogin }) {
  const [type, setType] = useState('admin')
  const [email, setEmail] = useState('admin@campus.edu')
  const [password, setPassword] = useState('password')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submitLogin = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    const endpoint = type === 'admin'
      ? 'http://127.0.0.1:3000/api/auth/admin/login'
      : 'http://127.0.0.1:3000/api/auth/student/login'

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result.message || result.error || 'Invalid email or password.')
      }

      onLogin(type, result)
    } catch (requestError) {
      setError(requestError.message || 'Unable to sign in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const selectRole = (nextType) => {
    setType(nextType)
    setEmail(nextType === 'admin' ? 'admin@campus.edu' : 'aarav.mehta@campus.edu')
    setError('')
  }

  return <div className="login-page">
            <div className="login-art"><div className="brand light"><b>S</b><span>student<span>ly</span></span></div><div className="art-copy"><p className="eyebrow">One campus, many connections</p><h1>Student Graph App DB<br /><i>A smaller Assignment.</i></h1><p>Discover classmates, build your circle, and stay connected to the people who make student life memorable.</p><div className="connection-line"><span>AM</span><span>IR</span><span>KS</span><span>+</span></div></div></div><div className="login-form-wrap">
            <form className="login-form" onSubmit={submitLogin}><span className="small-kicker">WELCOME BACK</span><h2>Sign in to your workspace</h2><p className="muted">Choose your account type to continue.</p><div className="role-toggle"><button type="button" className={type === 'admin' ? 'selected' : ''} onClick={() => selectRole('admin')}>Admin</button>
            <button type="button" className={type === 'student' ? 'selected' : ''} onClick={() => selectRole('student')}>Student</button></div>
            <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
            <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
            <div className="form-check mb-4"><input className="form-check-input" type="checkbox" id="remember" defaultChecked />
            <label className="form-check-label" htmlFor="remember">Keep me signed in</label></div>
            {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
            <button className="btn btn-primary w-100 login-button" disabled={loading}>{loading ? 'Signing in...' : 'Continue to dashboard'} {!loading && <span>-&gt;</span>}</button><p className="login-help">Sign in with your registered account details.</p>
            </form>
            </div>
        </div>
}

function Dashboard({ admin, students, go })
 { 
    return <div className="container-fluid px-0">
    <div className="row g-4 mb-4">
        <div className="col-md-4">
        <Metric label={admin ? 'Total students' : 'Your course'} 
                value={admin ? students.length : 'BCA'} 
                detail={admin ? '+12% from last month' : 'Bachelor of Computer Applications'} 
                color="coral" />
        </div>
        <div className="col-md-4">
        <Metric label={admin ? 'Active today' : 'Your class'}
           value={admin ? '86%' : 'BCA - A'} 
           detail={admin ? 'students checked in this week' : '24 classmates in your cohort'} 
           color="blue" />
        </div>
        <div className="col-md-4">
        <Metric label="Potential matches" value={admin ? '48' : '12'} 
        detail="people share your interests" color="gold" />
        </div>
    </div>
   <div className="row g-4">
    <div className="col-lg-7">
        <section className="panel welcome-panel">
        <div><span className="small-kicker">QUICK ACCESS</span>
        <h2>{admin ? 'Keep your student directory fresh.' : 'Your campus circle is waiting.'}</h2>
        <p>{admin ? 'Manage records and help students find the right people to connect with.' : 'Find classmates who share your class, city, course, or birthday.'}</p></div>
        <button className="btn btn-dark rounded-pill" onClick={() => go(admin ? 'students' : 'matches')}>{admin ? 'Manage students' : 'Explore matches'} -&gt;</button>
        </section>
        <section className="panel mt-4">
        <div className="section-heading">
        <div><span className="small-kicker">RECENTLY JOINED</span>
        <h2>New to the campus</h2>
        </div>
        <button className="text-button" onClick={() => go('students')}>View all -&gt;</button></div>
        <StudentRows students={students.slice(-3).reverse()} />
        </section>
    </div>
    <div className="col-lg-5">
        <section className="panel match-preview">
          <div className="section-heading">
            <div>
              <span className="small-kicker">DISCOVER</span>
            <h2>Match by what matters</h2></div><span className="spark">+</span>
            </div>
            {['Same class', 'Same city', 'Same course', 'Same date of birth'].map((item, index) => <button className="match-row" key={item} onClick={() => go('matches')}><b>0{index + 1}</b>
            <span>{item}</span>
            <span className="ms-auto">-&gt;</span>
            </button>)}
          </section>
            <section className="quote-panel mt-4"><strong>“</strong>
            <p>Every connection starts with something you already share.</p>
            <small>studently community note</small>
            </section>
      </div>
        </div>
        </div>
     }
function Metric({ label, value, detail, color })
 { 
    return <div className={`metric metric-${color}`}>
    <span className="metric-icon">+</span>
    <span className="small-kicker">{label}</span>
    <strong>{value}</strong>
    <small>{detail}</small>
    </div> 
  }

function Avatar({ value, color }) 
{ 
  return <span className={`avatar avatar-${color}`}>{value}</span> 
}
function StudentRows({ students, select = () => {} }) 
{
   return <div>
    {
     students.map((student) => <button className="student-row" key={student.id} onClick={() => select(student)}><Avatar value={student.avatar} color={student.color} />\
    <span className="text-start"><strong>{student.name}</strong>
    <small>{student.course} · {student.city}</small></span>
    <span className="ms-auto arrow">-&gt;</span>
    </button>)}
    </div>
 }
function _LegacyStudents({ students, add, remove, select })
 { 
      return <div className="panel directory">
                  <div className="section-heading">
                  <div><span className="small-kicker">DIRECTORY</span>
                  <h2>All students <small className="count-pill">{students.length}</small></h2>
                  </div><button className="btn btn-primary rounded-pill" onClick={add}>+ Add student</button>
                  </div>
                  <div className="table-responsive">
                  <table className="table align-middle"><thead>
                  <tr>
                  <th>Student</th>
                  <th>Course / class</th>
                  <th>City</th>
                  <th>Status</th>
                  <th></th>
                  </tr>
                  </thead>
                  <tbody>{students.map((student) => <tr key={student.id}>
                  <td>
                  <button className="student-cell" onClick={() => select(student)}>
                  <Avatar value={student.avatar} color={student.color} />
                        <span><strong>{student.name}</strong><small>{student.email}</small></span>
                        </button>
                  </td>
                  <td>
                  <strong>{student.course}</strong>
                  <small>{student.className}</small>
                  </td>
                  <td>{student.city}</td>
                  <td>
                  <span className="status"><i></i>Active</span>
                  </td>
                  <td>
                  <button className="delete-button" onClick={() => remove(student.id)}>Delete</button>
                  </td>
                  </tr>)}
                  </tbody>
                  </table>
                  </div>
      </div> }
function Matches({ students, current, type, setType, select, admin, token })
 {
   const [apiMatches, setApiMatches] = useState([])
   const [loading, setLoading] = useState(false)
  const options = [['Class', 'Same class'], ['City', 'Same city'], ['Course', 'Same course']]
  const localMatches = useMemo(() => students.filter((item) => item.id !== current.id && ((type === 'Class' && item.className === current.className) || (type === 'City' && item.city === current.city) || (type === 'Course' && item.course === current.course))), [students, current, type])
   useEffect(() => {
    if (admin) return
     const fetchMatches = async () => {
       setLoading(true)
       try {
         const response = await fetch(STUDENT_MATCH_APIS[type], { headers: { Authorization: `Bearer ${token}` } })
         const result = await response.json().catch(() => [])
         if (!response.ok) throw new Error(result.message || result.error || 'Unable to load matches')
         setApiMatches(Array.isArray(result) ? result : result.students || result.matches || result.data || [])
       } catch (error) {
         console.error('Error fetching matches:', error)
         setApiMatches([])
       } finally {
         setLoading(false)
       }
     }
     fetchMatches()
   }, [admin, token, type])
  const matches = admin ? localMatches : apiMatches
   return <div>
    <section className="match-hero">
      <div><span className="small-kicker">SMART DISCOVERY</span>
      <h2>Find common ground.</h2>
      <p>Choose a filter to see people in your campus network who share it with you.</p>
      </div>
      <div className="match-orbit">{matches.length}<small>matches</small></div>
      </section>
      <div className="filter-tabs">{options.map(([value, label]) => <button key={value} className={type === value ? 'active' : ''} onClick={() => setType(value)}>{label}</button>)}</div>
      <section className="panel match-results">
        <div className="section-heading">
            <h2>{options.find(([value]) => value === type)[1]}</h2>
            <span className="muted">{matches.length} people found</span>
        </div>{loading ? <div className="empty-state">Loading matches...</div> : matches.length ? <StudentRows students={matches} select={select} /> : <div className="empty-state">No students match this filter yet.</div>}
        </section>
        </div> 
  }
function Profile({ student }) 
{ 
  return 
  <section className="panel profile-card">
      <span className="small-kicker">STUDENT PROFILE</span>
      <div className="profile-header"><Avatar value={student.avatar} color="coral" />
      <div>
        <h2>{student.name}</h2>
        <p>{student.email}</p>
        <span className="status"><i></i>Active student</span>
      </div>
      </div>
      <div className="row profile-details">
        <Detail label="Course" value={student.course} />
        <Detail label="Class" value={student.className} />
        <Detail label="City" value={student.city} />
        <Detail label="Date of birth" value={student.dob} />
        </div>
   </section> 
   }
function Detail({ label, value }) 
{
   return 
   <div className="col-sm-6 col-lg-3">
    <small>{label}</small>
    <strong>{value}</strong>
    </div> 
    }
function AddStudent({ close, submit })
           { 
            return <div className="modal-backdrop-custom">
                          <form className="modal-card" onSubmit={submit}>
                            <div className="section-heading"><div>
                              <span className="small-kicker">NEW RECORD</span>
                              <h2>Add student</h2></div>
                              <button type="button" className="close-button" onClick={close}>x</button>
                              </div>
                              <label>Student ID<input name="id" required placeholder="e.g. STU001" /></label>
                              <label>Full name<input name="name" required placeholder="e.g. Riya Kapoor" /></label>
                              <label>Email address<input name="email" type="email" required placeholder="name@campus.edu" /></label>
                              <label>Password<input name="password" type="password" required placeholder="Create a password" /></label>
                              <div className="row">
                                <label className="col-6">Course<input name="course" required placeholder="BCA" /></label>
                                <label className="col-6">Class<input name="className" required placeholder="BCA - A" /></label></div>
                                <div className="row"><label className="col-6">City<input name="city" required placeholder="Pune" /></label>
                                <label className="col-6">Date of birth<input name="dob" type="date" required /></label></div>
                                <div className="modal-actions"><button type="button" className="btn btn-light rounded-pill" onClick={close}>Cancel</button>
                                <button className="btn btn-primary rounded-pill">Add student</button>
                                </div>
                            </form>
                    </div>
                   }
function StudentModal({ student, close }) 
{ 
  return <div className="modal-backdrop-custom" onClick={close}>
    
    <div className="modal-card mini" onClick={(event) => event.stopPropagation()}>
      <button className="close-button" onClick={close}>x</button>
      <Profile student={student} />
      </div>
      </div> 
}

export default App
