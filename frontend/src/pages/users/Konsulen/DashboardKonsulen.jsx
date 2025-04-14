import { useContext, useEffect, useState } from "react";
import { SampleContext } from "../../../contexts/SampleContext"; // Adjust the import path as necessary
import { getSamples } from "../../../controllers/samplesController"; // Adjust the import path as necessary
import { UserContext } from "../../../contexts/UserContext";
import { Link } from "react-router-dom"; // Ensure Link is imported

const DashboardKonsulen = () => {
  const { samples, setSamples } = useContext(SampleContext);
  const { user } = useContext(UserContext);
  
  const [loading, setLoading] = useState(true);
  const [todaySamples, setTodaySamples] = useState([]);
  const [error, setError] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const fetchSamples = async () => {
      setLoading(true);
      setError(null); // Reset error state before fetching
      try {
        const data = await getSamples();
        const today = new Date().toISOString().split("T")[0];

        const filteredSamples = data.samples.filter(sample => {
          const sampleDate = new Date(sample.tanggalPemeriksaan).toISOString().split("T")[0];
          return sampleDate === today;
        });

        setTodaySamples(filteredSamples);
        setSamples(data.samples);
      } catch (error) {
        console.error("Error fetching samples:", error);
        setError("Failed to load samples. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchSamples();
  }, [setSamples]);

  return (
    <section className="card p-6 bg-white shadow-md rounded-lg">
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg rounded-lg p-6 mb-6">
        <h1 className="text-3xl font-bold">Dashboard Konsulen</h1>
        <p className="text-lg">Selamat datang, {user.nama}!</p>
      </div>  
      <h1 className="title text-2xl font-bold mb-4">Sample Hari ini</h1>

      {/* Menu Dropdown */}
      <div className="relative mb-6">
        <button
          className="bg-white shadow-md rounded-lg px-4 py-2 flex items-center justify-between w-56 text-gray-700 font-semibold hover:bg-gray-100"
          onClick={() => setIsOpen(!isOpen)}
          aria-haspopup="true"
          aria-expanded={isOpen}
        >
          Sample Management
          <svg className="ml-2 h-5 w-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
          </svg>
        </button>
        {isOpen && (
          <div className="absolute left-0 mt-2 w-56 bg-white shadow-md rounded-lg z-10">
            <Link to="/authorize" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Authorize</Link>
            <Link to="/konsulen-report" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Report</Link>
          </div>
        )}
      </div>

      {loading && (
        <div className="text-center">
          <i className="fa-solid fa-spinner animate-spin text-3xl"></i>
          <p>Loading samples...</p>
        </div>
      )}

      {error && <p className="text-red-500 text-center">{error}</p>}

      {!loading && todaySamples.length === 0 && <p className="text-center text-gray-500">No samples available for today.</p>}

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

export default DashboardKonsulen;