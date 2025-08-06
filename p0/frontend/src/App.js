import React, { useEffect, useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

function App() {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState({ name: "", roll_no: "", subject_id: "" });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStudents();
    axios
      .get("http://localhost:5000/api/subjects")
      .then((res) => setSubjects(res.data))
      .catch(() => setSubjects([]));
  }, []);

  const fetchStudents = () => {
    axios
      .get("http://localhost:5000/api/students")
      .then((res) => setStudents(res.data))
      .catch(() => setStudents([]));
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();


    if (!form.name.trim()) {
      setError("Student name is required.");
      return;
    }
    if (form.name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }
    if (!form.roll_no.trim()) {
      setError("Roll Number is required.");
      return;
    }
    if (!/^\d+$/.test(form.roll_no.trim())) {
      setError("Roll Number must be numeric.");
      return;
    }
    if (!form.subject_id) {
      setError("Please select a subject.");
      return;
    }
    // --- End Validation ---

    setError("");
    setLoading(true);

    if (editingId) {
      axios
        .put(`http://localhost:5000/api/students/${editingId}`, form)
        .then(() => {
          setForm({ name: "", roll_no: "", subject_id: "" });
          setEditingId(null);
          fetchStudents();
        })
        .catch(() => setError("Failed to update student. Please try again."))
        .finally(() => setLoading(false));
    } else {
      axios
        .post("http://localhost:5000/api/students", form)
        .then(() => {
          setForm({ name: "", roll_no: "", subject_id: "" });
          fetchStudents();
        })
        .catch(() => setError("Failed to add student. Please try again."))
        .finally(() => setLoading(false));
    }
  };

  const handleEdit = (student) => {
    setForm({
      name: student.name,
      roll_no: student.roll_no,
      subject_id: student.subject_id,
    });
    setEditingId(student.id);
    setError("");
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this student?")) {
      setLoading(true);
      axios
        .delete(`http://localhost:5000/api/students/${id}`)
        .then(() => fetchStudents())
        .finally(() => setLoading(false));
    }
  };

  const handleCancel = () => {
    setForm({ name: "", roll_no: "", subject_id: "" });
    setEditingId(null);
    setError("");
  };

  return (
    <div className="container mt-5">
      <h2 className="mb-4 text-primary">Student CRUD App</h2>
      <form className="p-3 mb-4 border rounded shadow" style={{ maxWidth: "500px" }} onSubmit={handleSubmit}>
        <h4>{editingId ? "Edit Student" : "Add Student"}</h4>
        {error && <div className="alert alert-danger">{error}</div>}

        <div className="form-group mb-2">
          <label>Name</label>
          <input
            className="form-control"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            minLength={2}
            disabled={loading}
          />
        </div>
        <div className="form-group mb-2">
          <label>Roll No. (numeric)</label>
          <input
            className="form-control"
            name="roll_no"
            value={form.roll_no}
            onChange={handleChange}
            required
            pattern="\d+"
            disabled={loading}
          />
        </div>
        <div className="form-group mb-2">
          <label>Subject</label>
          <select
            className="form-control"
            name="subject_id"
            value={form.subject_id}
            onChange={handleChange}
            required
            disabled={loading}
          >
            <option value="">Select Subject</option>
            {subjects.length === 0 && <option disabled>No subjects found</option>}
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} (ID: {s.id})
              </option>
            ))}
          </select>
        </div>
        <button className="btn btn-primary mt-2 me-2" type="submit" disabled={loading}>
          {editingId ? "Update" : "Add"}
        </button>
        {editingId && (
          <button className="btn btn-secondary mt-2" type="button" onClick={handleCancel} disabled={loading}>
            Cancel
          </button>
        )}
      </form>

      <h4>Student List</h4>
      <table className="table table-striped mt-2">
        <thead className="table-dark">
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Roll No</th>
            <th>Subject ID</th>
            <th>Subject Name</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.length === 0 && (
            <tr>
              <td colSpan="6" className="text-center">
                No students found.
              </td>
            </tr>
          )}
          {students.map((stu) => (
            <tr key={stu.id}>
              <td>{stu.id}</td>
              <td>{stu.name}</td>
              <td>{stu.roll_no}</td>
              <td>{stu.subject_id}</td>
              <td>{stu.subject || "-"}</td>
              <td>
                <button
                  className="btn btn-sm btn-warning me-2"
                  onClick={() => handleEdit(stu)}
                  disabled={loading}
                >
                  Edit
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => handleDelete(stu.id)}
                  disabled={loading}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
