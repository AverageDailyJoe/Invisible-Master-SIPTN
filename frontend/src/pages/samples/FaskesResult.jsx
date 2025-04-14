import React, { useState } from 'react';
import { Link } from "react-router-dom"; // Import Link for navigation
import { getSamplesReport } from '../../controllers/samplesController';
import * as XLSX from 'xlsx';
import axios from 'axios';

const FaskesResult = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFilter = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      setError('Please select both start and end dates');
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
      setError('Start date must be before end date');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await getSamplesReport(startDate, endDate);
      if (response.success) {
        setReportData(response.data);
        if (response.data.length === 0) {
          setError('No data found for the selected date range');
        }
      } else {
        console.error('Error:', error); // Log error secara keseluruhan
        setError('Frontend Report.jsx 35 : Failed to fetch report data');
      }
    } catch (error) {
      console.error('Error:', error); // Log error secara keseluruhan
      setError(error.response?.data?.message || 'Report 37 :Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (reportData.length === 0) {
      setError('No data to export');
      return;
    }

    // Format data for export
    const exportData = reportData.map(row => ({
      'Nama Bayi': row.namaBayi,
      'Jenis Kelamin': row.jenisKelamin,
      'Tanggal Lahir': new Date(row.tanggalLahir).toLocaleDateString(),
      'Tanggal Pemeriksaan': new Date(row.tanggalPemeriksaan).toLocaleDateString(),
      'Nama Orang Tua': row.namaOrangTua,
      'Asal Faskes': row.asalFaskes,
      'Hasil Pemeriksaan': row.hasilPemeriksaan,
      'Di approve oleh': row.approvedBy,
      'Diotorasi oleh': row.authorizedBy
    }));

    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Report');
    
    // Generate file name with date range
    const fileName = `Sample_Report_${startDate}_to_${endDate}.xlsx`;
    
    // Save file
    XLSX.writeFile(wb, fileName);
  };

  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="bg-white rounded-lg p-4 mb-4">
        <div className="flex space-x-4">
          <Link
            to="/faskes-dashboard"
            className="font-calibri px-4 py-2 text-sm font-semibold text-black-700 bg-white-100 rounded-md hover:bg-gray-200 fa-solid fa-arrow-left"
          >    
          </Link>
        </div>
      </div>
        <h1 className="text-2xl font-bold mb-6">Hasil Pemeriksaan Sample</h1>
        
        <p>Pilih Tanggal Pemeriksaan:</p>

        <form onSubmit={handleFilter} className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <span>to</span>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Filter
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={reportData.length === 0}
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Export to Excel
          </button>
        </form>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-4">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className='border px-4 py-2 text-left'>MRN</th>
                  {/*<th className='border px-4 py-2 text-left'>EXMRN</th>*/}
                  <th className="border px-4 py-2 text-left">Nama Bayi</th>
                  <th className="border px-4 py-2 text-left">Jenis Kelamin</th>
                  <th className="border px-4 py-2 text-left">Tanggal Lahir</th>
                  <th className="border px-4 py-2 text-left">Tanggal Pemeriksaan</th>
                  <th className="border px-4 py-2 text-left">Hasil Pemeriksaan</th>
                  <th className="border px-4 py-2 text-left">Diotorasi oleh</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className='border px-4 py-2'>{row.mrn}</td>
                    <td className="border px-4 py-2">{row.namaBayi}</td>
                    {/*<td className='border px-4 py-2'>{row.exmrn}</td>*/}
                    <td className="border px-4 py-2">{row.jenisKelamin}</td>
                    <td className="border px-4 py-2">{new Date(row.tanggalLahir).toLocaleDateString()}</td>
                    <td className="border px-4 py-2">{new Date(row.tanggalPemeriksaan).toLocaleDateString()}</td>
                    <td className="border px-4 py-2">{row.hasilPemeriksaan}</td>
                    <td className="border px-4 py-2">{row.authorizedBy || 'Sedang diproses'}</td>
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

export default FaskesResult;