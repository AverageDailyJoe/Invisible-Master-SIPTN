import React, { useState, useEffect, useContext } from "react";
import { getFacilitySamples } from "../../controllers/samplesController";
import { UserContext } from "../../contexts/UserContext";
import { Link } from "react-router-dom";
import * as XLSX from "xlsx";

const ListSamFask = () => {
  const [samples, setSamples] = useState([]);
  const [filteredSamples, setFilteredSamples] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { user } = useContext(UserContext);
  const [expandedRows, setExpandedRows] = useState([]);
  const [navOpen, setNavOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [attempt, setAttempt] = useState(0);

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  // Ganti useEffect dengan ini:
  useEffect(() => {
    debugger;
    const fetchSamples = async () => {
      try {
        console.log("[COMPONENT] Starting fetch...");
        setLoading(true);
        setError("");

        if (!user?.faskes) {
          console.warn("[COMPONENT] No facility associated");
          throw new Error("Your account is not associated with any facility");
        }

        console.log("[COMPONENT] Fetching with:", {
          faskes: user.faskes,
          startDate,
          endDate,
        });

        const response = await getFacilitySamples(
          user.faskes,
          startDate,
          endDate
        );

        console.log("[COMPONENT] Received response:", {
          success: response.success,
          count: response.count,
          firstItem: response.data[0],
        });

        if (response.success) {
          setSamples(response.data);
          setFilteredSamples(response.data);
        } else {
          throw new Error(response.message || "Failed to fetch samples");
        }
      } catch (err) {
        console.error("[COMPONENT] Fetch error:", {
          error: err,
          stack: err.stack,
        });
        setError(
          err.response?.data?.error || err.message || "Error loading samples"
        );
      } finally {
        console.log("[COMPONENT] Fetch completed");
        setLoading(false);
      }
    };

    fetchSamples();
  }, [user?.faskes, startDate, endDate]);

  const handleExport = () => {
    if (filteredSamples.length === 0) {
      setError("Tidak ada data untuk diekspor.");
      return;
    }

    const exportData = filteredSamples.map((row) => ({
      MRN: row.mrn,
      "Nama Bayi": row.namaBayi,
      "Jenis Kelamin": row.jenisKelamin,
      "Tanggal Lahir": new Date(row.tanggalLahir).toLocaleDateString(),
      "Tanggal Pemeriksaan": new Date(
        row.tanggalPemeriksaan
      ).toLocaleDateString(),
      "Hasil Pemeriksaan (mIU/L)": row.hasilPemeriksaan,
      "Status": row.status || "Pending",
      "Sample di Approve oleh": row.approvedBy || "-",
      "Sample di Tolak oleh":row.rejectedBy || "-",
      "Diotorasi oleh": row.authorizedBy || "-",
      Faskes: row.sentBy || user.faskes,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");

    const fileName = `Laporan_${user.faskes}_${startDate}_to_${endDate}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  const toggleRow = (mrn) => {
    setExpandedRows((prev) =>
      prev.includes(mrn) ? prev.filter((id) => id !== mrn) : [...prev, mrn]
    );
  };

  if (!user?.faskes) {
    const timer = setTimeout(() => {
      // Maksimal 3x refresh attempt
      if (attempt < 3) {
        window.location.reload();
        setAttempt((prev) => prev + 1);
      }
    }, 1000); // Delay 1 detik sebelum refresh

    return () => clearTimeout(timer);
  }
  [user, attempt];

  if (!user?.faskes) {
    return (
      <div className="p-6">
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <h2 className="text-xl font-semibold mb-4">
            Loading Facility Data...
          </h2>
          <p>Please wait while we load your facility information.</p>
          {attempt >= 3 && (
            <p className="text-red-500 mt-2">
              Failed to load. Please try logging in again.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        {/* Burger Icon and Side Navigation (keep existing code) */}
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
                to="/faskes-dashboard"
                className="block py-2 px-3 hover:bg-gray-100 rounded"
              >
                Dashboard
              </Link>

              <Link
                to="/register-samples"
                className="block py-2 px-3 hover:bg-gray-100 rounded"
              >
                Register Samples
              </Link>

              <Link
                to="/send-samples"
                className="block py-2 px-3 hover:bg-gray-100 rounded"
              >
                Send Sample
              </Link>

              <Link
                to="/faskes-result"
                className="block py-2 px-3 hover:bg-gray-100 rounded"
              >
                Result Sample
              </Link>

              <Link
                to="/faskes-report"
                className="block py-2 px-3 hover:bg-gray-100 rounded"
              >
                Rekap Laporan
              </Link>
            </div>
          </div>
        </div>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">My Facility Samples</h1>
          <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-md">
            Facility: {user.faskes}
          </div>
        </div>

        {/* Date Filter Section */}
        {/* Ganti bagian filter dengan ini: */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h2 className="text-lg font-semibold mb-3">
            Filter by Examination Date
          </h2>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label>From:</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border rounded-md p-2"
                max={endDate || undefined}
              />
            </div>
            <div className="flex items-center gap-2">
              <label>To:</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border rounded-md p-2"
                min={startDate || undefined}
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExport}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Export to Excel
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-8">Loading samples...</div>
        ) : (
          <div className="space-y-4">
            {filteredSamples.length === 0 && samples.length > 0 ? (
              <div className="text-center py-8 text-gray-500">
                {startDate && endDate
                  ? "No samples found for the selected date range"
                  : "Please select a date range to view samples"}
              </div>
            ) : filteredSamples.length === 0 && samples.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No samples found for your facility
              </div>
            ) : (
              filteredSamples.map((sample) => (
                <div
                  key={sample.mrn}
                  className="border rounded-lg overflow-hidden"
                >
                  {/* Bagian row yang bisa diklik */}
                  <div
                    className="grid grid-cols-12 p-4 items-center bg-gray-50 hover:bg-gray-100 cursor-pointer"
                    onClick={() => toggleRow(sample.mrn)}
                  >
                    <div className="col-span-3 font-medium">{sample.mrn}</div>
                    <div className="col-span-4">{sample.namaBayi}</div>
                    <div className="col-span-3">
                      {new Date(sample.tanggalPemeriksaan).toLocaleDateString()}
                    </div>
                    <div className="col-span-2">
                      {sample.hasilPemeriksaan || "-"} mIU/L.{" "}
                    </div>
                  </div>

                  {expandedRows.includes(sample.mrn) && (
                    <div className="p-4 bg-white border-t">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-500">Tanggal Lahir</p>
                          <p>
                            {new Date(sample.tanggalLahir).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Jenis Kelamin</p>
                          <p>{sample.jenisKelamin}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Status</p>
                          <p>{sample.status || "Pending"}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Diotorsisasi Oleh</p>
                          <p>{sample.authorizedBy || "-"}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">
                            Update Terakhir
                          </p>
                          <p>{new Date(sample.updatedAt).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-t00">Jadwal</p>
                          <p>{new Date(sample.scheduledAt).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ListSamFask;
