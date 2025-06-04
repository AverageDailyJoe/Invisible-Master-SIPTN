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
  const [expandedRows, setExpandedRows] = useState([]);
  const { user } = useContext(UserContext);
  const userEmail = user?.nama;

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const startDateParam = params.get('startDate');
    const endDateParam = params.get('endDate');
    
    if (startDateParam) setStartDate(startDateParam);
    if (endDateParam) setEndDate(endDateParam);
    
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
        setExpandedRows([]); // Reset expanded rows when new data loads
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

    const params = new URLSearchParams();
    params.set('startDate', startDate);
    params.set('endDate', endDate);
    navigate(`${location.pathname}?${params.toString()}`);
    
    fetchData(startDate, endDate);
  };

  const handleAuthorize = async (mrn) => {
    if (!mrn) return setError('ID Sampel diperlukan.');
    if (!userEmail) return setError('User tidak terautentikasi.');

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await otorisasiSamples({ mrn, authorizedBy: userEmail });
      if (response.message && response.message.includes('berhasil diotorisasi')) {
        setSuccess(`Sampel ${mrn} berhasil diotorisasi.`);
        fetchData(startDate, endDate); // Refresh data instead of page reload
      } else {
        throw new Error(response.message || 'Gagal melakukan otorisasi.');
      }
    } catch (err) {
      console.error('Authorization error:', err);
      setError(err.message || 'Gagal mengotorisasi sampel.');
    } finally {
      setLoading(false);
    }
  };

  const toggleRow = (mrn) => {
    setExpandedRows(prev => 
      prev.includes(mrn) 
        ? prev.filter(id => id !== mrn) 
        : [...prev, mrn]
    );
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
        
        <form onSubmit={handleFilter} className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex items-center gap-2">
            <label>Dari:</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <label>Sampai:</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Memuat...' : 'Filter'}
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
          <div className="text-center py-4">Memuat data...</div>
        ) : (
          <div className="space-y-4">
            {authorizeData.map((row) => (
              <div key={row.mrn} className="border rounded-lg overflow-hidden">
                {/* Summary Row */}
                <div className="grid grid-cols-12 p-4 items-center bg-gray-50 hover:bg-gray-100">
                  <div className="col-span-3 font-medium">{row.mrn}</div>
                  <div className="col-span-4">{row.namaBayi}</div>
                  <div className="col-span-3">
                    {row.hasilPemeriksaan || 'Belum ada hasil'}
                  </div>
                  <div className="col-span-2 flex justify-end space-x-2">
                    <button 
                      onClick={() => toggleRow(row.mrn)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <svg 
                        className={`w-5 h-5 transform transition-transform ${expandedRows.includes(row.mrn) ? 'rotate-180' : ''}`}
                        fill="none" 
                        viewBox="0 0 24 24" 
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    {row.authorizedBy ? (
                      <span className="bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm">
                        Sudah Diotorisasi
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          if (window.confirm(`Otorisasi sample ${row.mrn}?`)) {
                            handleAuthorize(row.mrn);
                          }
                        }}
                        className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 disabled:opacity-50"
                        disabled={loading}
                      >
                        Otorisasi
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Expanded Details */}
                {expandedRows.includes(row.mrn) && (
                  <div className="p-4 bg-white border-t">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Jenis Kelamin</p>
                        <p>{row.jenisKelamin}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Tanggal Pemeriksaan</p>
                        <p>{new Date(row.tanggalPemeriksaan).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Dikirim oleh</p>
                        <p>{row.sentBy || '-'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Diapprove oleh</p>
                        <p>{row.approvedBy || 'Rejected'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Diotorisasi oleh</p>
                        <p className={row.authorizedBy ? 'text-green-500' : 'text-red-500'}>
                          {row.authorizedBy || 'Belum diotorisasi'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {authorizeData.length === 0 && !loading && (
              <div className="text-center py-8 text-gray-500">
                Tidak ada data yang ditemukan
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Authorize;