import React, { useState, useContext, useEffect } from 'react';
import { getSamplesReport, otorisasiSamples } from '../../controllers/samplesController';
import { UserContext } from '../../contexts/UserContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';

const Authorize = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [authorizeData, setAuthorizeData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { user } = useContext(UserContext);
  const userEmail = user?.email;

  // Parse URL parameters on component mount
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const startDateParam = params.get('startDate');
    const endDateParam = params.get('endDate');
    
    if (startDateParam) setStartDate(startDateParam);
    if (endDateParam) setEndDate(endDateParam);
    
    // If both dates exist in URL, automatically fetch data
    if (startDateParam && endDateParam) {
      fetchData(startDateParam, endDateParam);
    }
  }, [location.search]);

  const fetchData = async (start, end) => {
    if (!start || !end) return;
    
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await getSamplesReport(start, end);
      if (response.success) {
        setAuthorizeData(response.data);
        if (response.data.length === 0) {
          setError('Tidak ada data ditemukan untuk rentang tanggal ini.');
        }
      } else {
        throw new Error('Gagal mengambil data laporan.');
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.response?.data?.message || 'Gagal mengambil data.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      return setError('Pilih kedua tanggal terlebih dahulu.');
    }
    if (new Date(startDate) > new Date(endDate)) {
      return setError('Tanggal mulai harus sebelum tanggal akhir.');
    }

    // Update URL parameters
    const params = new URLSearchParams();
    params.set('startDate', startDate);
    params.set('endDate', endDate);
    navigate(`${location.pathname}?${params.toString()}`);
    
    // Fetch data
    fetchData(startDate, endDate);
  };

  const handleAuthorize = async (mrn) => {
    if (!mrn) return setError('ID Sampel diperlukan.');
    if (!userEmail) return setError('User  tidak terautentikasi.');

    setLoading(true);
    setError('');
    setSuccess('');

    try {
        const response = await otorisasiSamples({ mrn, authorizedBy: userEmail });
        console.log('Response:', response); // Log the response for debugging

        // Check if the response has a message indicating success
        if (response.message && response.message.includes('berhasil diotorisasi')) {
            setSuccess(`Sampel ${mrn} berhasil diotorisasi.`);
            
            // Update the current URL with a timestamp parameter to force a refresh
            const params = new URLSearchParams(location.search);
            params.set('t', Date.now()); // Add timestamp to force refresh
            
            // Perform a full page reload after a brief delay to show success message
            setTimeout(() => {
                window.location.href = `${location.pathname}?${params.toString()}`;
            }, 1000);
        } else {
            // Handle the case where the message indicates failure
            throw new Error(response.message || 'Gagal melakukan otorisasi.');
        }
    } catch (err) {
        console.error('Authorization error:', err);
        setError(err.message || 'Gagal mengotorisasi sampel.');
    } finally {
        setLoading(false);
    }
};

  // Function to manually refresh data without changing the URL
  const refreshData = () => {
    if (startDate && endDate) {
      fetchData(startDate, endDate);
    }
  };

  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex space-x-4">
          <Link
            to="/konsulen-dashboard"
            className="font-calibri px-4 py-2 text-sm font-semibold text-black-700 bg-white-100 rounded-md hover:bg-gray-200 fa-solid fa-arrow-left"
          >    
          </Link>
        </div>
        <h1 className="text-2xl font-bold mb-6">Otorisasi Hasil Pemeriksaan</h1>
        
        <div className="flex justify-between items-center mb-4">
          <p>Pilih Tanggal Pemeriksaan:</p>
          <button
            onClick={refreshData}
            className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors"
            type="button"
          >
            <span className="mr-1">↻</span> Refresh Data
          </button>
        </div>

        <form onSubmit={handleFilter} className="flex flex-wrap items-center gap-4 mb-6">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <span>to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Filter'}
          </button>
        </form>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            {success}
          </div>
        )}

        {loading ? (
          <div className="text-center py-4">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border px-4 py-2 text-left">MRN</th>
                  <th className="border px-4 py-2 text-left">Nama Bayi</th>
                  <th className="border px-4 py-2 text-left">Jenis Kelamin</th>
                  <th className="border px-4 py-2 text-left">Tanggal Lahir</th>
                  <th className="border px-4 py-2 text-left">Tanggal Pemeriksaan</th>
                  <th className="border px-4 py-2 text-left">Nama Orang Tua</th>
                  <th className="border px-4 py-2 text-left">Asal Faskes</th>
                  <th className="border px-4 py-2 text-left">Hasil Pemeriksaan</th>
                  <th className="border px-4 py-2 text-left">Diapprove oleh</th>
                  <th className="border px-4 py-2 text-left">Diotorisasi oleh</th>
                  <th className="border px-4 py-2 text-left">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {authorizeData.map((row) => (
                  <tr key={row.mrn} className="hover:bg-gray-50">
                    <td className="border px-4 py-2">{row.mrn}</td>
                    <td className="border px-4 py-2">{row.namaBayi}</td>
                    <td className="border px-4 py-2">{row.jenisKelamin}</td>
                    <td className="border px-4 py-2">{new Date(row.tanggalLahir).toLocaleDateString()}</td>
                    <td className="border px-4 py-2">{new Date(row.tanggalPemeriksaan).toLocaleDateString()}</td>
                    <td className="border px-4 py-2">{row.namaOrangTua}</td>
                    <td className="border px-4 py-2">{row.asalFaskes}</td>
                    <td className="border px-4 py-2">{row.hasilPemeriksaan}</td>
                    <td className="border px-4 py-2">{row.approvedBy}</td>
                    <td className="border px-4 py-2">
                      {row.authorizedBy ? (
                        <span className="text-green-500 font-medium">{row.authorizedBy}</span>
                      ) : (
                        <span className="text-red-500">Belum diotorisasi</span>
                      )}
                    </td>
                    <td className="border px-4 py-2">
                      {row.authorizedBy ? (
                        <span className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md inline-block">Sudah Diotorisasi</span>
                      ) : (
                        <button
                          onClick={() => {
                            if (window.confirm(`Apakah Anda yakin ingin otorisasi sample ${row.mrn}?`)) {
                              handleAuthorize(row.mrn);
                            }
                          }}
                          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
                          disabled={loading}
                        >
                          {loading ? 'Processing...' : 'Otorisasi'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Authorize;