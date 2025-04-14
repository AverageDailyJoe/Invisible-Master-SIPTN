import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../../../contexts/UserContext";
import { getSamples } from "../../../controllers/samplesController";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const DashboardSA = () => {
  const { user } = useContext(UserContext);
  const [totalUsers, setTotalUsers] = useState(0);
  const [samples, setSamples] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const fetchTotalUsers = async () => {
      try {
        const response = await fetch("/api/users/total-users");
        const data = await response.json();
        setTotalUsers(data.totalUsers);
      } catch (error) {
        console.error("Error fetching total users:", error);
      }
    };

    const fetchSamples = async () => {
      try {
        const data = await getSamples();
        const filteredSamples = data.samples.filter(
          (sample) => new Date(sample.tanggalPemeriksaan).getMonth() === new Date().getMonth()
        );
        setSamples(filteredSamples);
      } catch (error) {
        console.error("Error fetching samples:", error);
      }
    };

    fetchTotalUsers();
    fetchSamples();
  }, []);

  const chartData = {
    labels: ['Total Users'],
    datasets: [
      {
        label: 'Total Users',
        data: [totalUsers], // Menggunakan totalUsers yang diambil dari database
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="container mx-auto p-6">
      {/* Dashboard Header */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg rounded-lg p-6 mb-6">
        <h1 className="text-3xl font-bold">Dashboard System Admin</h1>
        <p className="text-lg">Selamat datang, {user.nama}!</p>
      </div>

      {/* Menu Dropdown */}
      <div className="relative mb-6">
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
            <Link to="/register" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Register User</Link>
            <Link to="/edit-user" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Edit User</Link>
            <Link to="/role" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Login as role</Link>

          </div>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white shadow-lg rounded-lg p-6 text-center border-l-4 border-blue-500">
          <h5 className="text-lg font-semibold">Total Users</h5>
          <p className="text-3xl font-bold text-blue-500">{totalUsers}</p> 
        </div>
        <div className="bg-white shadow-lg rounded-lg p-6 text-center border-l-4 border-green-500">
          <h5 className="text-lg font-semibold">Total Samples This Month</h5>
          <p className="text-3xl font-bold text-green-500">{samples.length}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="mt-8 bg-white shadow-lg rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">User Statistics</h2>
        <Bar data={chartData} />
      </div>
    </div>
  );
};

export default DashboardSA;
