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
  const [isOpen, setIsOpen] = useState(false);


  // Grab all the samples on page load
  useEffect(() => {
    const fetchSamples = async () => {
      try {
        // Grab all samples
        const data = await getSamples();
        // Filter samples for today
        const today = new Date().toISOString().split("T")[0]; // Get today's date in YYYY-MM-DD format
        const filteredSamples = data.samples.filter(sample => sample.tanggalPemeriksaan === today);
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

      {/* Menu Dropdown */}
      <div className="relative mb-6">
        <button
          className="bg-white shadow-md rounded-lg px-4 py-2 flex items-center justify-between w-56 text-gray-700 font-semibold hover:bg-gray-100"
          onClick={() => setIsOpen(!isOpen)}
        >
          Sample Management
          <svg className="ml-2 h-5 w-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
          </svg>
        </button>
        {isOpen && (
          <div className="absolute left-0 mt-2 w-56 bg-white shadow-md rounded-lg z-10">
            <Link to="/approve-samples" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Approve Samples</Link>
            <Link to="/search-sample" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Search Samples</Link>
          </div>
        )}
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
                <tr key={sample._id} className="border-b border-gray-200 hover:bg-gray-100">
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