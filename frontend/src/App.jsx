
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api/students";

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    name: "",
    age: "",
    department: "",
    skills: "",
    city: ""
  });
  const [editId, setEditId] = useState(null);
  const [editDepartment, setEditDepartment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // READ
  const fetchStudents = async () => {
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error("Unable to fetch students");

      const data = await response.json();
      setStudents(data);
    } catch (error) {
      setMessage(error.message);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // CREATE / UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const student = {
      name: form.name,
      age: Number(form.age),
      department: editId ? editDepartment : form.department,
      skills: form.skills.split(",").map(s => s.trim()).filter(Boolean),
      city: form.city
    };

    try {
      const url = editId ? `${API}/${editId}` : API;

      const response = await fetch(url, {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(student)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Operation failed");
      }

      setMessage(data.message);
      resetForm();
      fetchStudents();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // LOAD STUDENT FOR EDITING
  const handleEdit = (student) => {
    setEditId(student.id);
    setEditDepartment(student.department);

    setForm({
      name: student.name || "",
      age: student.age || "",
      department: student.department || "",
      skills: (student.skills || []).join(", "),
      city: student.city || ""
    });

    setMessage("Editing student: " + student.name);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // DELETE
  const handleDelete = async (student) => {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      const url = `${API}/${student.id}?department=${encodeURIComponent(student.department)}`;

      const response = await fetch(url, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setMessage(data.message);
      fetchStudents();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const resetForm = () => {
    setForm({
      name: "",
      age: "",
      department: "",
      skills: "",
      city: ""
    });
    setEditId(null);
    setEditDepartment(null);
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Student Management System</h1>
        <p>Azure Cosmos DB CRUD Application</p>
      </header>

      <main className="container">
        <section className="form-card">
          <h2>{editId ? "Update Student" : "Add New Student"}</h2>

          <form onSubmit={handleSubmit}>
            <input
              name="name"
              placeholder="Student Name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <input
              name="age"
              type="number"
              placeholder="Age"
              value={form.age}
              onChange={handleChange}
              required
            />

            <input
              name="department"
              placeholder="Department"
              value={form.department}
              onChange={handleChange}
              required
              disabled={Boolean(editId)}
            />

            {editId && (
              <small>
                Department is locked because it is the Cosmos DB partition key.
              </small>
            )}

            <input
              name="skills"
              placeholder="Skills (Azure, AWS, SQL)"
              value={form.skills}
              onChange={handleChange}
            />

            <input
              name="city"
              placeholder="City"
              value={form.city}
              onChange={handleChange}
            />

            <button type="submit" disabled={loading}>
              {loading ? "Please wait..." : editId ? "Update Student" : "Add Student"}
            </button>

            {editId && (
              <button type="button" className="cancel" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </form>

          {message && <p className="message">{message}</p>}
        </section>

        <section className="table-card">
          <div className="table-heading">
            <h2>All Students</h2>
            <button onClick={fetchStudents}>Refresh</button>
          </div>

          {students.length === 0 ? (
            <p className="empty">No students found. Add a new student!</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Department</th>
                    <th>Skills</th>
                    <th>City</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>{student.age}</td>
                      <td>{student.department}</td>
                      <td>{(student.skills || []).join(", ")}</td>
                      <td>{student.city}</td>
                      <td>
                        <button
                          className="edit"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete"
                          onClick={() => handleDelete(student)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
