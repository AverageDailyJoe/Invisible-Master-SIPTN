import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom"; // Import Link for navigation
import { SampleContext } from "../../../contexts/SampleContext";
import { getSamples } from "../../../controllers/samplesController";
import { UserContext } from "../../../contexts/UserContext";

const DashboardAdministrasi = () => {
  // Use sample and user context
  const { samples, setSamples } = useContext(SampleContext);
  const { user } = useContext(UserContext);
  // Loading state
  const [loading, setLoading] = useState(true);
  const [todaySamples, setTodaySamples] = useState([]);
  // Set open menu state
  const [navOpen, setNavOpen] = useState(false);

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  // Grab all the samples on page load
  useEffect(() => {
    const fetchSamples = async () => {
      try {
        // Grab all samples
        const data = await getSamples();
        // Filter samples for today
        const today = new Date().toISOString().split("T")[0]; // Get today's date in YYYY-MM-DD format
        const filteredSamples = data.samples.filter(
          (sample) => sample.tanggalPemeriksaan === today
        );
        // Update state with today's samples
        setTodaySamples(filteredSamples);
        setSamples(data.samples); // Keep the original samples if needed
      } catch (error) {
        console.error("Error fetching samples:", error);
      } finally {
        // Remove the loading
        setLoading(false);
      }
    };

    fetchSamples();
  }, [setSamples]);

  return (
    <section className="card p-6 bg-white shadow-md rounded-lg">
      {/* Dashboard Header */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg rounded-lg p-6 mb-6">
        <h1 className="text-3xl font-bold">Dashboard Administrasi</h1>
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
              to="/approve-samples"
              className="block py-2 px-3 hover:bg-gray-100 rounded"
            >
              Approve Samples
            </Link>
            <Link
              to="/search-sample"
              className="block py-2 px-3 hover:bg-gray-100 rounded"
            >
              Search Sample
            </Link>
          </div>
        </div>
      </div>

      {/* Today Samples Section */}
      <h1 className="title text-2xl font-bold mb-4">Today Samples</h1>

      {loading && (
        <i className="fa-solid fa-spinner animate-spin text-3xl text-center block"></i>
      )}

      {!loading && todaySamples.length === 0 && (
        <p className="text-center text-gray-500">Belum ada sampel hari ini</p>
      )}

      {todaySamples.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-300">
            <thead>
              <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
                <th className="py-3 px-6 text-left">Nama Bayi</th>
                <th className="py-3 px-6 text-left">MRN</th>
                <th className="py-3 px-6 text-left">Tanggal Lahir</th>
                <th className="py-3 px-6 text-left">Nama Orang Tua</th>
                <th className="py-3 px-6 text-left">Asal Faskes</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm font-light">
              {todaySamples.map((sample) => (
                <tr
                  key={sample._id}
                  className="border-b border-gray-200 hover:bg-gray-100"
                >
                  <td className="py-3 px-6">{sample.namaBayi}</td>
                  <td className="py-3 px-6">{sample.mrn}</td>
                  <td className="py-3 px-6">{sample.tanggalLahir}</td>
                  <td className="py-3 px-6">{sample.namaOrangTua}</td>
                  <td className="py-3 px-6">{sample.asalFaskes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default DashboardAdministrasi;
