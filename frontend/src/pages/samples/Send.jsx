import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { getSamplesReport, kirimSamples } from '../../controllers/samplesController';
import { UserContext } from '../../contexts/UserContext';

const Send = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sendData, setSendData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [success, setSuccess] = useState('');
  const [selectedMrn, setSelectedMrn] = useState(null);
  const { user } = useContext(UserContext);
  const userFaskes = user?.faskes;

  const handleFilter = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      return setError('Please select both start and end dates');
    }
    if (new Date(startDate) > new Date(endDate)) {
      return setError('Start date must be before end date');
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await getSamplesReport(startDate, endDate);
      if (response.success) {
        setSendData(response.data);
        if (response.data.length === 0) {
          setError('No data found for the selected date range');
        }
      } else {
        throw new Error('Failed to fetch report data');
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.response?.data?.message || 'Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  const openConfirmationDialog = (mrn) => {
    if (!userFaskes) {
      setError('User not authenticated');
      return;
    }
    setSelectedMrn(mrn);
    setIsConfirmationOpen(true);
  };

  /**
   * Handles sending a sample to the server, given the selected sample ID and the
   * user's facility ID. If the sample is sent successfully, updates the UI to show
   * the sample as sent and redirects to the same page with the same date range.
   *
   * @function
   * @private
   * @returns {undefined}
   */
  const handleSend = async () => {
    if (!selectedMrn) return setError('Sample ID is required');
    if (!userFaskes) return setError('User not authenticated');
    
    setLoading(true);
    setError('');
    setSuccess('');
    setIsConfirmationOpen(false);
  
    try {
      const response = await kirimSamples({ mrn: selectedMrn, sentBy: userFaskes });
      if (response.success) {
        setSuccess(`Sample ${selectedMrn} successfully sent`);
        // Update the local state instead of refreshing the page
        setSendData(prevData =>
          prevData.map(item =>
            item.mrn === selectedMrn ? { ...item, sentBy: userFaskes } : item
          )
        );
      } else {
        throw new Error(response?.message || 'Authorization failed');
      }
    } catch (err) {
      console.error('Sending error:', err);
      setError(err.message || 'Failed to Send sample');
    } finally {
      setLoading(false);
      setSelectedMrn(null);
    }
  };
  
  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        {/* Menu */}
        <div className="bg-white rounded-lg p-4 mb-4">
        <div className="flex space-x-4">
          <Link
            to="/faskes-dashboard"
            className="font-calibri px-4 py-2 text-sm font-semibold text-black-700 bg-white-100 rounded-md hover:bg-gray-200 fa-solid fa-arrow-left"
          >    
          </Link>
        </div>
        </div>
        
        <h1 className="text-2xl font-bold mb-6">Kirim Sample</h1>
        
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
        
        {/* Confirmation Dialog */}
        {isConfirmationOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h2 className="text-lg font-semibold mb-4">Konfirmasi</h2>
              <p>Apakah Anda yakin ingin mengirim sample {selectedMrn}?</p>
              <div className="flex gap-2 mt-4">
                <button
                  className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                  onClick={handleSend}
                >
                  Ya
                </button>
                <button
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                  onClick={() => setIsConfirmationOpen(false)}
                >
                  Tidak
                </button>
              </div>
            </div>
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
                  <th className="border px-4 py-2 text-left">Dikirim oleh</th>
                  <th className="border px-4 py-2 text-left">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {sendData.map((row) => (
                  <tr key={row.mrn} className="hover:bg-gray-50">
                    <td className='border px-4 py-2'>{row.mrn}</td>
                    <td className="border px-4 py-2">{row.namaBayi}</td>
                    <td className="border px-4 py-2">{row.sentBy || 'Belum dikirim'}</td>
                    <td className="border px-4 py-2">
                    {row.sentBy ? (
                      <span className="text-green-500">Sudah dikirim</span>
                    ) : (
                      <button
                        onClick={() => openConfirmationDialog(row.mrn)}
                        className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
                        disabled={loading}
                      >
                        {loading ? 'Processing...' : 'Kirim'}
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

export default Send;
