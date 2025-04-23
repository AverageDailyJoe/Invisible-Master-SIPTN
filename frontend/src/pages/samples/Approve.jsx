import React, { useState, useContext } from 'react'; 
import { getSamplesReport, approvisasiSamples, rejectSamples } from '../../controllers/samplesController'; 
import { UserContext } from '../../contexts/UserContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';

const Approve = () => { 
  const [startDate, setStartDate] = useState(''); 
  const location = useLocation();
  const navigate = useNavigate();
  const [endDate, setEndDate] = useState(''); 
  const [approveData, setApproveData] = useState([]); 
  const [loading, setLoading] = useState(false); 
  const [error, setError] = useState(''); 
  const [success, setSuccess] = useState(''); 
  const { user } = useContext(UserContext);
  const [navOpen, setNavOpen] = useState(false);
  const userNama = user?.nama;

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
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

  const refreshData = () => {
    if (startDate && endDate) {
      fetchData(startDate, endDate);
    }
  };

  const fetchData = async (start, end) => {
    if (!start || !end) return;
    
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await getSamplesReport(start, end);
      if (response.success) {
        setApproveData(response.data);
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

  const handleApprove = async (mrn) => { 
    if (!mrn) return setError('Sample ID is required'); 
    if (!userNama) return setError('User  not authenticated');

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await approvisasiSamples({ mrn, approvedBy: userNama });
      console.log('Response:', response);

      // Check if the response has a message indicating success
      if (response.message && response.message.includes('berhasil diapprove')) {
        setSuccess(`Sampel ${mrn} berhasil diapprove.`);

        // Update the current URL with a timestamp parameter to force a refresh
        const params = new URLSearchParams(location.search);
        // Perform a full page reload after a brief delay to show success message
        params.set('t', Date.now());
        setTimeout(() => {
          window.location.href = `${location.pathname}?${params.toString()}`;
        }, 1000);

        // Handle the case where the message indicates failure
      } else {
        throw new Error(response.message || 'Gagal melakukan approve.');
      }
    } catch (err) {
      console.error('Approval error:', err);
      setError(err.message || 'Gagal approve sampel.');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (mrn) => {
    if (!mrn) return setError('ID Sampel diperlukan.');
    if (!userNama) return setError('User  tidak terautentikasi.');

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await rejectSamples({ mrn, rejectedBy: userNama });
      console.log('Response:', response); // Log the response for debugging

      // Check if the response has a message indicating success
      if (response.message && response.message.includes('berhasil direject')) {
        setSuccess(`Sampel ${mrn} berhasil direject.`);
        
        // Update the current URL with a timestamp parameter to force a refresh
        const params = new URLSearchParams(location.search);
        params.set('t', Date.now()); // Add timestamp to force refresh
        
        // Perform a full page reload after a brief delay to show success message
        setTimeout(() => {
          window.location.href = `${location.pathname}?${params.toString()}`;
        }, 1000);
      } else {
        // Handle the case where the message indicates failure
        throw new Error(response.message || 'Gagal melakukan reject.');
      }
    } catch (err) {
      console.error('Rejection error:', err);
      setError(err.message || 'Gagal reject sampel.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow-md p-6">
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
                       to="/administrasi-dashboard"
                       className="block py-2 px-3 hover:bg-gray-100 rounded"
                     >
                       Dashboard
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
        
        <h1 className="text-2xl font-bold mb-6">Approve Samples</h1>
        <p>Pilih Tanggal Pemeriksaan:</p>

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
                  <th className="border px-4 py-2 text-left">Diapprove oleh</th>
                  <th className="border px-4 py-2 text-left">Direject oleh</th>
                  <th className="border px-4 py-2 text-left">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {approveData.map((row) => (
                  <tr key={row.mrn} className="hover:bg-gray-50">
                    <td className='border px-4 py-2'>{row.mrn}</td>
                    <td className="border px-4 py-2">{row.namaBayi}</td>
                    <td className="border px-4 py-2">{row.jenisKelamin}</td>
                    <td className="border px-4 py-2">{new Date(row.tanggalLahir).toLocaleDateString()}</td>
                    <td className="border px-4 py-2">{new Date(row.tanggalPemeriksaan).toLocaleDateString()}</td>
                    <td className="border px-4 py-2">{row.namaOrangTua}</td>
                    <td className="border px-4 py-2">{row.asalFaskes}</td>
                    <td className="border px-4 py-2 text-green-500">{row.approvedBy || ''}</td>
                    <td className="border px-4 py-2 text-red-500">{row.rejectedBy || ''}</td>
                    <td className="border px-4 py-2">
                      {row.approvedBy ? (
                        <span className="text-green-500">Sudah diapprove</span>
                      ) : (
                        !row.rejectedBy && (
                          <>
                            <button
                              onClick={() => {
                                if (window.confirm(`Apakah Anda yakin ingin approve sample ${row.mrn}?`)) {
                                  handleApprove(row.mrn);
                                }
                              }}
                              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
                              disabled={loading}
                            >
                              {loading ? 'Processing...' : 'Approve'}
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Apakah Anda yakin ingin reject sample ${row.mrn}?`)) {
                                  handleReject(row.mrn);
                                }
                              }}
                              className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 ml-2"
                              disabled={loading}
                            >
                              {loading ? 'Processing...' : 'Reject'}
                            </button>
                          </>
                        )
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

export default Approve;