import axios from "axios";
import moment from "moment";
/**Format YYYY-MM-DD */
const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toISOString().split("T")[0]; // Returns YYYY-MM-DD
};

/************************************ Get All Sample ************************************/
const getSamples = async () => {
  const res = await fetch("/api/samples");
  const data = await res.json();

  if (!res.ok) {
    throw Error(data.error);
  }

  // Format the tanggalPemeriksaan field using Moment.js
  const formattedSamples = data.samples.map(sample => ({
    ...sample,
    tanggalPemeriksaan: moment(sample.tanggalPemeriksaan).format('YYYY-MM-DD'), // Format to YYYY-MM-DD
  }));

  return { ...data, samples: formattedSamples }; // Return the formatted samples
};

/**************************** Get user samples  ******************************/
const getUserSamples = async () => {
  const res = await fetch("/api/samples/user", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw Error(data.error);
  }

  // Format the tanggalPemeriksaan field using Moment.js
  const formattedSamples = data.samples.map(sample => ({
    ...sample,
    tanggalPemeriksaan: moment(sample.tanggalPemeriksaan).format('YYYY-MM-DD'), // Format to YYYY-MM-DD
  }));

  return { ...data, samples: formattedSamples }; // Return the formatted samples
};
/************************************ Create New Sample ************************************/
const createSamples = async (formData) => {
  // Validasi semua field dalam formData
  for (const [key, value] of Object.entries(formData)) {
    if (!value) {
      console.error(`${key} is empty`); // Log field yang kosong
    }
  }

  if (Object.values(formData).some((field) => !field)) {
    throw Error("Pesan Client: Isi Semua Bidang"); // Pesan error jika ada field kosong
  }

  try {
    // Kirim data ke server
    const res = await fetch("/api/samples", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`, // Token untuk autentikasi
      },
      body: JSON.stringify(formData), // Kirim formData sebagai body
    });

    const data = await res.json();

    if (!res.ok) {
      throw Error(data.error); // Tangani error dari server
    }

    // Pesan sukses dan jadwal
    console.log("Sample berhasil didaftarkan dan dijadwalkan:");
    console.log(`Tanggal Jadwal: ${data.scheduledDate}`);
    console.log(`Slot Waktu: ${data.scheduledSlot}`);

    return data; // Kembalikan data dari server (termasuk jadwal)
  } catch (error) {
    console.error("Pesan Client:", error.message); // Log error di sisi client
    throw error; // Lempar kembali error agar dapat ditangani di UI
  }
};

// controllers/samplesController.js (frontend)
const kirimSamples = async ({ mrn, sentBy }) => {
  try {
    const response = await axios.put(
      `/api/samples/${mrn}/send`,
      { sentBy },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error sending sample:", {
      message: error.message,
      response: error.response?.data,
      config: error.config
    });
    throw error.response?.data || error.message;
  }
};

const otorisasiSamples = async ({ mrn, authorizedBy }) => {
  try {
    const response = await axios.put(
      `/api/samples/${mrn}/authorize`,
      { authorizedBy },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error saat mengotorisasi sampel:", error.response?.data || error.message);
    throw error.response?.data || error.message;
  }
};


const approvisasiSamples = async ({ mrn, approvedBy }) => {
  try {
    const response = await axios.put(
      `/api/samples/${mrn}/approve`,
      { approvedBy },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error saat mengotorisasi sampel:", error.response?.data || error.message);
    throw error.response?.data || error.message;
  }
};

const rejectSamples = async ({ mrn, rejectedBy }) => {
  try {
    const response = await axios.put(
      `/api/samples/${mrn}/reject`,
      { rejectedBy },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error saat reject sampel:", error.response?.data || error.message);
    throw error.response?.data || error.message;
  }
};

const getSamplesReport = async (startDate, endDate) => {
  try {
    const response = await axios.get(`api/report`, {
      params: {
        startDate,
        endDate
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

const getUserSamplesReport = async (startDate, endDate) => {
  try {    
    const response = await axios.get(`/api/report/user`, {
      params: {
        startDate,
        endDate
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

const getFilteredSamples = async (startDate, endDate) => {
  try {
    const response = await axios.get(`api/samples`, {
      params: {
        startDate,
        endDate
      }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// samplesController.js
const addSamplesResult = async ({ id, result }) => {
  try {
    const response = await axios.patch( // Changed to PATCH to match backend route
      `/api/samples/${id}/result`,
      { hasilPemeriksaan: result },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
    throw error.response?.data || error.message;
  }
};
const searchSampleByExmrn = async (exmrn) => {
  try {
    const response = await axios.get(`/api/samples/search/${exmrn}`, { // Added leading slash
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      }
    });
    return response.data;
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
    throw error.response?.data || error.message;
  }
};

const searchSampleByMrn = async (mrn) => {
  try {
    const response = await axios.get(`/api/samples/search/mrn/${mrn}`, { // Added leading slash
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      }
    });
    return response.data;
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
    throw error.response?.data || error.message;
  }
};


const getUserSamplesByDate = async (startDate, endDate) => {
  try {
    // Get current user from localStorage
    const user = JSON.parse(localStorage.getItem("user"));
    
    const response = await axios.get(`api/report`, {
      params: {
        startDate,
        endDate,
        userId: user._id // Add user ID to the request
      },
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// In samplesController.js (frontend)
export const getFacilitySamples = async (faskes, startDate, endDate) => {
  try {
    console.log('[FRONTEND] Calling API with:', { 
      faskes, 
      startDate, 
      endDate 
    });

    const params = {
      faskes: encodeURIComponent(faskes)
    };

    if (startDate && endDate) {
      params.startDate = startDate;
      params.endDate = endDate;
    }

    const response = await axios.get(`/api/samples/facility-samples`, {
      params,
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    });

    console.log('[FRONTEND] API Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('[FRONTEND] API Error:', {
      message: error.message,
      response: error.response?.data
    });
    throw error.response?.data || error.message;
  }
};

export const getDashboardStats = async (token) => {
  
  try {
    const response = await fetch('/api/samples/sample-dashboard', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Gagal mengambil data dashboard');
    }

    return await response.json();
  } catch (err) {
    throw err;
  }
};

// Ambil statistik berdasarkan tanggal tertentu
export const getSampleStatsByDate = async (date) => {
  const response = await fetch('/api/samples/stats-samplebydate', {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    params: {
      date: date.toISOString(),
    },
  });
  return response.data;
};



export { getSamples, getUserSamples, approvisasiSamples, createSamples, getSamplesReport, getFilteredSamples, otorisasiSamples, addSamplesResult, kirimSamples, searchSampleByExmrn, getUserSamplesByDate, getUserSamplesReport, rejectSamples, searchSampleByMrn };