import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../../../contexts/UserContext";
import { getSamples } from "../../../controllers/samplesController";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const DashboardSA = () => {
  const { user } = useContext(UserContext);
  const [totalUsers, setTotalUsers] = useState(0);
  const [samples, setSamples] = useState([]);
  const [navOpen, setNavOpen] = useState(false);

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
          (sample) =>
            new Date(sample.tanggalPemeriksaan).getMonth() ===
            new Date().getMonth()
        );
        setSamples(filteredSamples);
      } catch (error) {
        console.error("Error fetching samples:", error);
      }
    };

    fetchTotalUsers();
    fetchSamples();
  }, []);

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  const chartData = {
    labels: ["Total Users"],
    datasets: [
      {
        label: "Total Users",
        data: [totalUsers],
        backgroundColor: "rgba(75, 192, 192, 0.6)",
        borderColor: "rgba(75, 192, 192, 1)",
        borderWidth: 1,
      },
    ],
  };

  return (
    <div
      className={`transition-all duration-300 ${
        navOpen ? "bg-white bg-opacity-40" : "bg-white"
      }`}
    >
      {/* Burger Icon */}
      <button
        onClick={openNav}
        className="fixed z-50 p-2 top-4 left-4 text-gray-700 hover:text-gray-900"
      >
        <svg
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>

      {/* Side Navigation */}
      <div
        id="mySidenav"
        className={`fixed h-full top-0 left-0 bg-white shadow-lg overflow-x-hidden transition-all duration-300 z-40
          ${navOpen ? "w-64" : "w-0"}`}
      >
        <button
          onClick={closeNav}
          className="absolute top-2 right-4 text-gray-500 hover:text-gray-700 text-3xl"
        >
          &times;
        </button>

        <div className="p-4 pt-16">
          <div className="space-y-2">
            <Link
              to="/register"
              className="block py-2 px-3 hover:bg-gray-100 rounded"
            >
              Register User
            </Link>
            <Link
              to="/edit-user"
              className="block py-2 px-3 hover:bg-gray-100 rounded"
            >
              Edit User
            </Link>
            <Link
              to="/role"
              className="block py-2 px-3 hover:bg-gray-100 rounded"
            >
              Login As Role
            </Link>
            <Link
              to="/sa-search-sample"
              className="block py-2 px-3 hover:bg-gray-100 rounded"
            >
              Search Samples
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-lg shadow-md p-6">
      <div
        id="main"
        className={`min-h-screen transition-all duration-300 ${
          navOpen ? "ml-64" : "ml-0"
        }`}
      >
        <div className="container mx-auto p-6">
          {/* Dashboard Header */}
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg rounded-lg p-6 mb-6">
            <h1 className="text-3xl font-bold">Dashboard System Admin</h1>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white shadow-lg rounded-lg p-6 text-center border-l-4 border-blue-500">
              <h5 className="text-lg font-semibold">Total Users</h5>
              <p className="text-3xl font-bold text-blue-500">{totalUsers}</p>
            </div>
            <div className="bg-white shadow-lg rounded-lg p-6 text-center border-l-4 border-green-500">
              <h5 className="text-lg font-semibold">
                Total Samples This Month
              </h5>
              <p className="text-3xl font-bold text-green-500">
                {samples.length}
              </p>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default DashboardSA;
