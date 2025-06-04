import { useContext, useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createSamples } from "../../controllers/samplesController";
import Alert from "../../Components/Alert";
import { SampleContext } from "../../contexts/SampleContext";
import { UserContext } from "../../contexts/UserContext";

// Function to generate MRN
const generateEXMRN = () => {
  const date = new Date();
  const prefix = 'EX'; // Fixed prefix
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const randomNumber = Math.floor(1000 + Math.random() * 9000); // Generates a number between 1000 and 9999

  return `${prefix}${day}${month}${year}${randomNumber}`; // Return formatted MRN
};


const Create = () => {
  // Use Sample context
  const { samples, setSamples } = useContext(SampleContext);
  const { user } = useContext(UserContext);
  // Use navigate hook
  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  // Loading state
  const [loading, setLoading] = useState(true);
  const [todaySamples, setTodaySamples] = useState([]);
  // Error state
  const [error, setError] = useState(null);

  // Form data state
  const [formData, setFormData] = useState({
    namaBayi: "",
    jenisKelamin: "",
    tanggalLahir: "",
    tanggalPemeriksaan: "",
    namaOrangTua: "",
    nikOrangTua: "",
    Alamat: "",
    Jaminan: "",
    Phone: "",
    Pemeriksaan: "",
    mrn: "",
    exmrn: "",
    faskes: user?.faskes || "",
  });

  /**
   * Handles the form submission for creating a new sample.
   * @param {Event} e The form submission event.
   */
  const handleCreate = async (e) => {
    e.preventDefault();
  
    const {
      mrn,
      namaBayi,
      jenisKelamin,
      tanggalLahir,
      tanggalPemeriksaan,
      namaOrangTua,
      nikOrangTua,
      Alamat,
      faskes,
      Jaminan,
      Phone,
      Pemeriksaan,
      exmrn,
    } = formData;
  
    if (!exmrn || !namaBayi || !mrn || !jenisKelamin || !tanggalLahir || !tanggalPemeriksaan || !namaOrangTua || !nikOrangTua || !Alamat || !Jaminan || !Phone || !Pemeriksaan || !faskes) {
      setError("Pastikan semua field wajib diisi.");
      return;
    }
  
    try {
      const data = await createSamples(formData);
      setSamples([...samples, data.sample]);
  
      // Tampilkan pop-up notifikasi sukses
      alert("Sampel berhasil dibuat!");
  
      // Reload halaman untuk memastikan data terbaru dimuat
      window.location.reload();
    } catch (error) {
      setError(error.message);
    }
  };
  
  
  /**
   * Handles input changes.
   * @param {Event} e The input change event.
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target; // Ambil name dan value dari input
    setFormData((prevState) => ({
      ...prevState, // Salin state sebelumnya
      [name]: value, // Update field berdasarkan name
    }));
  };

  /**
   * Handles the action for generating MRN.
   */
  const handleGenerateEXMRN = () => {
    const newEXMRN = generateEXMRN(); // Generate a new EXMRN
    setFormData((prevState) => ({
      ...prevState,
      exmrn: newEXMRN, // Update only the exmrn field
    }));
  };

  return (
    <section className="card">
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
                    to="/send-samples"
                    className="block py-2 px-3 hover:bg-gray-100 rounded"
                  >
                    Send Sample
                  </Link>
                  <Link
                    to="/my-sample"
                    className="block py-2 px-3 hover:bg-gray-100 rounded"
                  >
                    List Sample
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

      <h1 className="title">Daftar Sample Baru</h1>

      <button type="button" className="btn" onClick={handleGenerateEXMRN}>
          Generate EXMRN
        </button>

      <form onSubmit={handleCreate}>
        {formData.exmrn && <p>Generated EXMRN: {formData.exmrn}</p>} {/* Display the generated MRN */}
        <p>MRN:</p>
        <input
          type="text"
          name="mrn"
          placeholder=""
          className="input"
          value={formData.mrn}
          onChange={handleInputChange}
          autoFocus
        />

        <p>Nama Pasien:</p>
        <input
          type="text"
          name="namaBayi"
          placeholder=""
          className="input"
          value={formData.namaBayi}
          onChange={handleInputChange}
          
        />

        <p>Jenis Kelamin:</p>
        <select
          name="jenisKelamin"
          className="input"
          value={formData.jenisKelamin}
          onChange={handleInputChange}
        >
          <option value="">Pilih Jenis Kelamin</option>
          <option value="Laki-laki">Laki-laki</option>
          <option value="Perempuan">Perempuan</option>
        </select>

        <p>Tanggal Lahir:</p>
        <input
          type="date"
          name="tanggalLahir"
          className="input"
          value={formData.tanggalLahir}
          onChange={handleInputChange}
        />

        <p>Tanggal Pemeriksaan:</p>
        <input
          type="date"
          name="tanggalPemeriksaan"
          className="input"
          value={formData.tanggalPemeriksaan}
          onChange={handleInputChange}
        />
        <p>Nama Orang Tua :</p>

        <input
          type="text"
          name="namaOrangTua"
          placeholder=""
          className="input"
          value={formData.namaOrangTua}
          onChange={handleInputChange}
        />
        <p>NIK Orang Tua :</p>

        <input
          type="text"
          name="nikOrangTua"
          className="input"
          value={formData.nikOrangTua}
          onChange={handleInputChange}
        />
        <p>Alamat Lengkap :</p>
        <textarea
          rows="9"
          name="Alamat"
          placeholder="Alamat"
          className="input"
          value={formData.Alamat}
          onChange={handleInputChange}
        />
        <p>Faskes:</p>
<input
  type="text"
  name="faskes"
  className="input bg-gray-100 cursor-not-allowed"
  value={formData.faskes}
  readOnly
  disabled
/>
<p>Jaminan:</p>
<select
  name="Jaminan"
  className="input w-full p-2 border border-gray-300 rounded"
  value={formData.Jaminan}
  onChange={handleInputChange}
>
  <option value="">Pilih Jaminan</option>
  <option value="JKN">JKN</option>
  <option value="Pribadi">Pribadi</option>
</select>
        <p>No Telepon :</p>
        <input
          type="text"
          name="Phone"
          className="input"
          value={formData.Phone}
          onChange={handleInputChange}
        />
        <p>Pemeriksaan :</p>
        <input
          rows="9"
          name="Pemeriksaan"
          className="input"
          value={formData.Pemeriksaan}
          onChange={handleInputChange}
        ></input>

        <button className="btn">Create</button>
      </form>

      {error && <Alert msg={error} />}
    </section>
  );
};

export default Create;
