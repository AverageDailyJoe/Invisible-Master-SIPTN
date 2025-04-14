import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom"; // Import Link
import { registerUser } from "../../../controllers/usersController";
import { UserContext } from "../../../contexts/UserContext";
import Alert from "../../../Components/Alert";

const Register = () => {
  const { setUser } = useContext(UserContext);
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    nama: "",
    faskes: "",
    email: "",
    password: "",
    passwordConfirm: "",
    role: "",
  });

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      await registerUser(
        formData.nama,
        formData.faskes,
        formData.email,
        formData.password,
        formData.passwordConfirm,
        formData.role
      );
      setUser({ email: formData.email, posts: [] });
      setSuccess("Registration successful! You can now log in.");
      navigate('/register');
    } catch (error) {
      setError(error.message);
      setSuccess(null);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* User Management Dropdown (Top-Left) */}
      <div className="fixed top-0 left-0 p-4">
        <div className="relative">
          <button
            className="bg-white shadow-md rounded-lg px-4 py-2 flex items-center justify-between w-56 text-gray-700 font-semibold hover:bg-gray-100"
            onClick={() => setIsOpen(!isOpen)}
          >
            User Management
            <svg className="ml-2 h-5 w-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
            </svg>
          </button>
          {isOpen && (
            <div className="absolute left-0 mt-2 w-56 bg-white shadow-md rounded-lg z-10">
              <Link to="/sa-dashboard" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Dashboard</Link>
              <Link to="/edit-user" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Edit User</Link>
            </div>
          )}
        </div>
      </div>

      {/* Registration Form (Centered) */}
      <div className="flex-grow flex justify-center items-center">
        <section className="card w-1/2">
          <h1 className="title text-center">Create a new account</h1>
          <form onSubmit={handleRegister} className="p-4">
            <input
              type="text"
              placeholder="Nama"
              className="input block w-full"
              value={formData.nama}
              onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
              autoFocus
            />
            <input
              type="text"
              placeholder="Faskes"
              className="input block w-full"
              value={formData.faskes}
              onChange={(e) => setFormData({ ...formData, faskes: e.target.value })}
            />
            <input
              type="email"
              placeholder="Email Address"
              className="input block w-full"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password"
              className="input block w-full"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
            <input
              type="password"
              placeholder="Confirm Password"
              className="input block w-full"
              value={formData.passwordConfirm}
              onChange={(e) => setFormData({ ...formData, passwordConfirm: e.target.value })}
            />
            <input
              type="text"
              placeholder="Role"
              className="input block w-full"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            />
            <button className="btn w-full">Register</button>
          </form>
          {error && <Alert msg={error} />}
          {success && <Alert msg={success} type="success" />}
        </section>
      </div>
    </div>
  );
};

export default Register;