import Avatar from "../components/Avatar.jsx";

export default function Students({ students, loading = false, add, remove, select }) {
  if (loading) return <p>Loading students...</p>;

  return (
    <div className="panel directory">
      <div className="section-heading">
        <div>
          <span className="small-kicker">DIRECTORY</span>
          <h2>
            All students <small className="count-pill">{students.length}</small>
          </h2>
        </div>

        <button className="btn btn-primary rounded-pill" onClick={add}>
          + Add student
        </button>
      </div>

      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Student</th>
              <th>Course / class</th>
              <th>City</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {students.map((student) => (
              <tr key={student.id || student._id}>
                <td>
                  <button
                    className="student-cell"
                    onClick={() => select(student)}
                  >
                    <Avatar
                      value={student.avatar}
                      color={student.color}
                    />
                    <span>
                      <strong>{student.name}</strong>
                      <small>{student.email}</small>
                    </span>
                  </button>
                </td>

                <td>
                  <strong>{student.course}</strong>
                  <small>{student.className}</small>
                </td>

                <td>{student.city}</td>

                <td>
                  <span className="status">
                    <i></i>Active
                  </span>
                </td>

                <td>
                  <button
                    className="delete-button"
                    onClick={() => remove(student.id || student._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}