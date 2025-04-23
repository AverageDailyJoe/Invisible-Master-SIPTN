import React, { useContext, useState, useEffect } from "react";
import { getSamples } from "../../../controllers/samplesController";
import { Link } from "react-router-dom";
import { SampleContext } from "../../../contexts/SampleContext";
import { UserContext } from "../../../contexts/UserContext";

const DashboardAnalis = () => {
  const { samples, setSamples } = useContext(SampleContext);

  // Loading state
  const [loading, setLoading] = useState(true);
  const [todaySamples, setTodaySamples] = useState([]);
  const [navOpen, setNavOpen] = useState(false);
  const { user } = useContext(UserContext);
  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };
  return (
    <section className="card p-6 bg-white shadow-md rounded-lg">
      {/* Menu */}
      {/* Dashboard Header */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg rounded-lg p-6 mb-6">
        <h1 className="text-3xl font-bold">Dashboard Analis</h1>
        <p className="text-lg">Selamat datang, {user.nama}!</p>
      </div>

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
              to="/result-entry"
              className="block py-2 px-3 hover:bg-gray-100 rounded"
            >
              Result Entry
            </Link>
          </div>
        </div>
      </div>

      <h1 className="title text-2xl font-bold mb-4">Today Samples</h1>
    </section>
  );
};

export default DashboardAnalis;
