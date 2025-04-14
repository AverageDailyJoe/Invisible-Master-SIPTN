import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../../contexts/UserContext";
import { registerUser , updateUser , deleteUser , searchUserByEmail } from "../../../controllers/usersController";

const UserManagement = () => {
  const { setUser  } = useContext(UserContext);
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [searchEmail, setSearchEmail] = useState("");
  const [form, setForm] = useState({
    nama: "",
    faskes: "",
    email: "",
    password: "",
    passwordConfirm: "", // Added for password confirmation
    role: ""
  });

  useEffect(() => {
    // Fetch users on component mount
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      const data = await res.json();
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const handleSearch = async () => {
    try {
      const data = await searchUserByEmail(searchEmail);
      setUsers(data);
    } catch (error) {
      console.error("Error searching user:", error);
    }
  };

  const handleCreate = async () => {
    try {
      // Ensure all required fields are filled
      if (!form.nama || !form.faskes || !form.email || !form.password || !form.passwordConfirm || !form.role) {
        setError("All fields are required.");
        return;
      }

      // Call registerUser  with all required parameters
      await registerUser (form.nama, form.faskes, form.email, form.password, form.passwordConfirm, form.role);
      fetchUsers();
      setForm({ nama: "", faskes: "", email: "", password: "", passwordConfirm: "", role: "" }); // Reset form
      setError(null); // Clear any previous errors
    } catch (error) {
      console.error("Error creating user:", error);
      setError(error.message); // Set error message to display
    }
  };

  const handleUpdate = async (id) => {
    try {
      await updateUser (id, form.nama, form.faskes, form.email, form.role);
      fetchUsers();
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await deleteUser (id);
      fetchUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  return (
    <div className="container mx-auto p-5">
      <h1 className="text-2xl font-bold mb-4">User  Management</h1>
      
      {/* Error Message */}
      {error && <div className="text-red-500 mb-4">{error}</div>}

      {/* Search Bar */}
      <div className="mb-4 flex items-center">
        <input
          type="text"
          placeholder="Search by email"
          value={searchEmail}
          onChange={(e) => setSearchEmail(e.target.value)}
          className="border border-gray-300 rounded-md p-2 mr-2 w-full"
        />
        <button onClick={handleSearch} className="bg-blue-500 text-white rounded-md p-2">Search</button>
      </div>

      {/* Create User Form */}
      <div className="bg-white shadow-md rounded-lg p-4 mb-4">
        <h2 className="text-lg font-semibold mb-2">Create User</h2>
        <input
          type="text"
          placeholder="Name"
          value={form.nama}
          onChange={(e) => setForm({ ...form, nama: e.target.value })}
          className="border border-gray-300 rounded-md p-2 mb-2 w-full"
        />
        <input
          type="text"
          placeholder="Faskes"
          value={form.faskes}
          onChange={(e) => setForm({ ...form, faskes: e.target.value })}
          className="border border-gray-300 rounded-md p-2 mb-2 w-full"
        />
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="border border-gray-300 rounded-md p-2 mb-2 w-full"
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="border border-gray-300 rounded-md p-2 mb-2 w-full"
        />
        <input
          type="password"
          placeholder="Confirm Password"
          value={form.passwordConfirm}
          onChange={(e) => setForm({ ...form, passwordConfirm: e.target.value })}
          className="border border-gray-300 rounded-md p-2 mb-2 w-full"
        />
        <input
          type="text"
          placeholder="Role"
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
          className="border border-gray-300 rounded-md p-2 mb-2 w-full"
        />
        <button onClick={handleCreate} className="bg-green-500 text-white rounded-md p-2">Create</button>
      </div>

      {/* User List */}
      <div className="bg-white shadow-md rounded-lg p-4">
        <h2 className="text-lg font-semibold mb-2">User  List</h2>
        {users.map((u) => (
          <div key={u._id} className="flex justify-between items-center border-b border-gray-200 py-2">
            <span className="text-gray-700">{u.email}</span>
            <div>
              <button onClick={() => handleUpdate(u._id)} className="bg-yellow-500 text-white rounded-md p-1 mr-2">Update</button>
              <button onClick={() => handleDelete(u._id)} className="bg-red-500 text-white rounded-md p-1">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserManagement;