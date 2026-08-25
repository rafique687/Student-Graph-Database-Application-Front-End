import Metric from '../components/Metric.jsx'
import StudentRows from '../components/StudentRows.jsx'

export default function Overview({ admin, students, go }) {
  return <div className="container-fluid px-0">
    <div className="row g-4 mb-4">
      <div className="col-md-4"><Metric label={admin ? 'Total students' : 'Your course'} value={admin ? students.length : 'BCA'} detail={admin ? '+12% from last month' : 'Bachelor of Computer Applications'} color="coral" /></div>
      <div className="col-md-4"><Metric label={admin ? 'Active today' : 'Your class'} value={admin ? '86%' : 'BCA - A'} detail={admin ? 'students checked in this week' : '24 classmates in your cohort'} color="blue" /></div>
      <div className="col-md-4"><Metric label="Potential matches" value={admin ? '48' : '12'} detail="people share your interests" color="gold" /></div>
    </div>
    <div className="row g-4">
      <div className="col-lg-7">
        <section className="panel welcome-panel"><div><span className="small-kicker">QUICK ACCESS</span><h2>{admin ? 'Keep your student directory fresh.' : 'Your campus circle is waiting.'}</h2><p>{admin ? 'Manage records and help students find the right people to connect with.' : 'Find classmates who share your class, city, course, or birthday.'}</p></div><button className="btn btn-dark rounded-pill" onClick={() => go(admin ? 'students' : 'matches')}>{admin ? 'Manage students' : 'Explore matches'} -&gt;</button></section>
        <section className="panel mt-4"><div className="section-heading"><div><span className="small-kicker">RECENTLY JOINED</span><h2>New to the campus</h2></div><button className="text-button" onClick={() => go('students')}>View all -&gt;</button></div><StudentRows students={students.slice(-3).reverse()} /></section>
      </div>
      <div className="col-lg-5">
        <section className="panel match-preview"><div className="section-heading"><div><span className="small-kicker">DISCOVER</span><h2>Match by what matters</h2></div><span className="spark">+</span></div>{['Same class', 'Same city', 'Same course', 'Same date of birth'].map((item, index) => <button className="match-row" key={item} onClick={() => go('matches')}><b>0{index + 1}</b><span>{item}</span><span className="ms-auto">-&gt;</span></button>)}</section>
        <section className="quote-panel mt-4"><strong>“</strong><p>Every connection starts with something you already share.</p><small>studently community note</small></section>
      </div>
    </div>
  </div>
}
