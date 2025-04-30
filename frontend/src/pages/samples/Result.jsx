import React, { useState, useContext } from "react";
import { SampleContext } from "../../contexts/SampleContext";
import { Link } from "react-router-dom";
import {
  addSamplesResult,
  searchSampleByExmrn,
} from "../../controllers/samplesController";

const Result = () => {
  const { samples } = useContext(SampleContext);
  const [hasilPemeriksaan, setHasilPemeriksaan] = useState("");
  const [searchExmrn, setSearchExmrn] = useState("");
  const [selectedSample, setSelectedSample] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);

  const handleSearch = async () => {
    try {
      if (!searchExmrn) {
        alert("Please enter EXMRN");
        return;
      }

      const foundSample = await searchSampleByExmrn(searchExmrn);
      setSelectedSample(foundSample);

      // Jika hasil pemeriksaan sudah ada, set hasilnya
      if (foundSample.hasilPemeriksaan) {
        setHasilPemeriksaan(foundSample.hasilPemeriksaan);
      }
    } catch (error) {
      alert(error.message || "Error searching sample");
      setSelectedSample(null);
    }
  };

  const handleResultSubmit = async () => {
    try {
      await addSamplesResult({
        id: selectedSample._id,
        result: hasilPemeriksaan,
      });

      alert("Success!");
      setHasilPemeriksaan("");
      setSearchExmrn("");
      setSelectedSample(null);
      setIsConfirmationOpen(false);
    } catch (error) {
      alert(error.message || "Submission failed");
    }
  };

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  const openConfirmationDialog = () => {
    if (!hasilPemeriksaan) {
      alert("Please enter a result before submitting");
      return;
    }
    setIsConfirmationOpen(true);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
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
              to="/analis-dashboard"
              className="block py-2 px-3 hover:bg-gray-100 rounded"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="result-page p-4 bg-white shadow-md rounded-lg w-full max-w-5xl">
        <h1 className="text-2xl font-bold mb-4">Input Hasil Pemeriksaan</h1>

        {/* Search Section */}
        <label className="block mb-2">Cari Sampel berdasarkan EXMRN:</label>
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            className="border p-1 rounded w-2/3"
            placeholder="Masukkan EXMRN"
            value={searchExmrn}
            onChange={(e) => setSearchExmrn(e.target.value)}
          />
          <button
            className="bg-blue-500 text-white p-1 rounded hover:bg-blue-600"
            onClick={handleSearch}
          >
            Cari
          </button>
        </div>

        {/* Sample Details */}
        {selectedSample && (
          <div className="border p-3 rounded mb-4 text-left">
            <h2 className="text-lg font-semibold mb-2">Detail Sampel</h2>
            <p>
              <strong>EXMRN:</strong> {selectedSample.exmrn}
            </p>
            <p>
              <strong>Nama Pasien:</strong> {selectedSample.namaBayi}
            </p>
            <p>
              <strong>Tanggal Lahir:</strong>{" "}
              {new Date(selectedSample.tanggalLahir).toLocaleDateString()}
            </p>
            <p>
              <strong>Faskes:</strong> {selectedSample.sentBy}
            </p>
          </div>
        )}

        {/* Result Input Section */}
        {selectedSample && (
          <div className="p-2 bg-white shadow-md rounded-lg">
            <label className="block text-sm font-semibold mb-1">
              Hasil Pemeriksaan : mIU/L
            </label>
            <input
              type="text"
              className="border border-gray-300 p-1 rounded-md w-half mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder=""
              value={hasilPemeriksaan}
              onChange={(e) => setHasilPemeriksaan(e.target.value)}
              disabled={selectedSample.isAuthorized} // Disable input jika sudah diotorisasi
            />
            <p></p>
            <button
              className={`p-1 rounded-md w-half transition duration-200 ${
                selectedSample.isAuthorized
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-500 hover:bg-blue-600 text-white"
              }`}
              onClick={openConfirmationDialog}
              disabled={selectedSample.isAuthorized} // Disable tombol jika sudah diotorisasi
            >
              Enter Result
            </button>
          </div>
        )}

        {/* Confirmation Dialog */}
        {isConfirmationOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h2 className="text-lg font-semibold mb-4">Konfirmasi</h2>
              <p>Apakah anda yakin dengan hasil pemeriksaan ini?</p>
              <div className="flex gap-2 mt-4">
                <button
                  className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                  onClick={handleResultSubmit}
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
      </div>
    </div>
  );
};

export default Result;