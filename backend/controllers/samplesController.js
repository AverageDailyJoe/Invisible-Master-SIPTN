import mongoose from "mongoose";
import Sample from "../models/SampleModel.js";
import User from "../models/UserModel.js";
import calculateSchedule from "./scheduleUtils.js"

const generateRandomNumber = () => {
  return Math.floor(1000 + Math.random() * 9000); // Generates a number between 1000 and 9999
};

// Function to generate MRN
const generateEXMRN = () => {
  const date = new Date();
  const prefix = 'EX'; // Fixed prefix
  const day = String(date.getDate()).padStart(2, '0'); // Get day and pad with zero if needed
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Get month (0-11) and pad with zero
  const year = date.getFullYear(); // Get full year
  const randomNumber = generateRandomNumber(); // Generate random four-digit number

  return `${prefix}${day}${month}${year}${randomNumber}`; // Return formatted MRN
};

/************************************ Get All Sample ************************************/
const getSamples = async (req, res) => {
  try {
    // Grab all the samples from DB
    const samples = await Sample.find().sort({ createdAt: "desc" });
    res.status(200).json({ samples });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/************************************ Get User's Samples ************************************/
const getUserSamples = async (req, res) => {
  // Grab the authenticated user from request object
  const user = await User.findById(req.user._id);

  try {
    // Grab user's samples from DB
    const userSamples = await Sample.find({ user: user._id }).sort({ createdAt: "desc" });
    res.status(200).json({ userSamples, email: user.email });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/************************************ Create New Sample ************************************/
const addSamples = async (req, res) => {
  try {
    // Grab the data from request body
    const { mrn, namaBayi, jenisKelamin, tanggalLahir, tanggalPemeriksaan, namaOrangTua, nikOrangTua, Alamat, faskes, Jaminan, Phone, Pemeriksaan } = req.body;

    // Validate required fields
    const requiredFields = ['namaBayi', 'mrn', 'jenisKelamin', 'tanggalLahir', 'tanggalPemeriksaan', 'namaOrangTua', 'nikOrangTua', 'Alamat', 'faskes', 'Jaminan', 'Phone', 'Pemeriksaan'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
      return res.status(400).json({ 
        error: "Pesan Server : Harap isi semua bidang",
        missingFields: missingFields.map(field => `${field} is required`)
      });
    }

    // Generate MRN
    const exmrn = generateEXMRN();
    if (!exmrn) {
      return res.status(500).json({ error: "Failed to generate EXMRN" });
    }

    // Find the authenticated user
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    if (!user.faskes) {
      return res.status(400).json({ error: "User is not associated with a healthcare facility (faskes)" });
    }

    // Create a new sample
    const sample = await Sample.create({
      user: user._id,
      faskes: user.faskes,
      namaBayi,
      exmrn,
      mrn, 
      jenisKelamin,
      tanggalLahir,
      tanggalPemeriksaan,
      namaOrangTua,
      nikOrangTua,
      Alamat,
      faskes,
      Jaminan,
      Phone,
      Pemeriksaan
    });

    res.status(201).json({ 
      success: "Pemeriksaan Berhasil Dibuat", 
      sample,
      sampleId: sample._id,
      faskes: user.faskes,
      status: "Pending"
    });

  } catch (error) {
    console.error("Error in addSamples:", error);
    
    // Handle specific error types
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: "Validation Error",
        details: error.message,
        fields: Object.keys(error.errors)
      });
    } else if (error.name === 'MongoError' && error.code === 11000) {
      return res.status(409).json({ 
        error: "Duplicate Key Error",
        message: "A record with this identifier already exists",
        keyValue: error.keyValue
      });
    } else if (error.name === 'CastError') {
      return res.status(400).json({ 
        error: "Invalid ID format",
        message: error.message
      });
    }

    // Generic server error for unhandled cases
    res.status(500).json({ 
      error: "Internal Server Error",
      message: "An unexpected error occurred while processing your request"
    });
  }
};

/************************************ Delete Sample ************************************/
const deleteSamples = async (req, res) => {
  // Check if the ID is valid
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: "ID tidak valid" });
  }

  try {
    // Check if the sample exists
    const sample = await Sample.findById(req.params.id); // Gunakan 'Sample' untuk model
    if (!sample) {
      return res.status(404).json({ error: "Sample tidak ditemukan" });
    }

    // Check if the user owns the sample
    const user = await User.findById(req.user._id);
    if (!sample.user.equals(user._id)) {
      return res.status(401).json({ error: "Tidak diizinkan" });
    }

    // Delete the sample
    await sample.deleteOne();
    res.status(200).json({ success: "Sample berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const kirimSamples = async (req, res) => {
  try {
    const { mrn } = req.params;
    const { sentBy } = req.body;

    const sample = await Sample.findOne({ mrn });
    if (!sample) {
      return res.status(404).json({ error: "Sample tidak ditemukan" });
    }

    // Get the last scheduled sample to determine next slot
    const lastScheduledSample = await Sample.findOne({
      scheduledAt: { $exists: true }
    }).sort({ scheduledAt: -1 });

    // Calculate scheduled time
    const scheduledAt = await calculateSchedule(); // <-- pakai yang async

    // Update sample
    sample.sentBy = sentBy;
    sample.scheduledAt = scheduledAt;
    sample.status = 'Sudah dijadwalkan, menunggu sample';
    await sample.save();

    res.status(200).json({
      success: true,
      message: "Sample berhasil dikirim dan dijadwalkan",
      sample,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const otorisasiSamples = async (req, res) => {
  console.log('MRN parameter:', req.params.mrn);
  console.log('req.params:', req.params);
  
  if (!req.params.mrn) {
    console.log('MRN parameter is empty');
    return res.status(400).json({ error: "MRN tidak valid" });
  }

  // Extract authorizedBy from the request body
  const { authorizedBy } = req.body;

  if (!authorizedBy) {
    console.log('AuthorizedBy parameter is empty');
    return res.status(400).json({ error: "AuthorizedBy tidak valid" });
  }

  try {
    // Check if the sample exists
    console.log('Searching for sample with MRN:', req.params.mrn);
    const sample = await Sample.findOne({ mrn: req.params.mrn });
    console.log('Query:', Sample.findOne({ mrn: req.params.mrn })._conditions);
    console.log('Sample found:', sample);

    if (!sample) {
      console.log('Sample not found');
      return res.status(404).json({ error: "Sample tidak ditemukan" });
    }

    // Authorize sample
    console.log('Authorizing sample');
    sample.authorizedBy = authorizedBy; // Set authorizedBy to the nama value
    sample.status = "Hasil sudah diotorisasi.",
    await sample.save();
    console.log('Sample authorized');
    
    res.status(200).json({
      message: "Sample  berhasil diotorisasi",
      sample,
    });
  } catch (error) {
    console.log('Error occurred:', error);
    // Handle error
    res.status(500).json({ error: error.message });
  }
};

const approvisasiSamples = async (req, res) => {
  console.log('EXMRN parameter:', req.params.exmrn);
  console.log('req.params:', req.params);
  
  if (!req.params.exmrn) {
    console.log('EXMRN tidak boleh kosong');
    return res.status(400).json({ error: "EXMRN tidak valid" });
  }

  // Extract authorizedBy from the request body
  const { approvedBy } = req.body;

  if (!approvedBy) {
    console.log('ApprovedBy parameter is empty');
    return res.status(400).json({ error: "ApprovedBy tidak valid" });
  }

  try {
    // Check if the sample exists
    console.log('Searching for sample with MRN:', req.params.exmrn);
    const sample = await Sample.findOne({ mrn: req.params.exmrn });
    console.log('Query:', Sample.findOne({ mrn: req.params.exmrn })._conditions);
    console.log('Sample found:', sample);

    if (!sample) {
      console.log('Sample not found');
      return res.status(404).json({ error: "Sample tidak ditemukan" });
    }

    // Authorize sample
    console.log('Approving sample');
    sample.approvedBy = approvedBy; // Set authorizedBy to the email value
    sample.status = 'Sudah di approve, sedang dikerjakan.';
    await sample.save();
    console.log('Sample approved');
    
    res.status(200).json({
      message: "Sample berhasil diapprove",
      sample,
    });
  } catch (error) {
    console.log('Error occurred:', error);
    // Handle error
    res.status(500).json({ error: error.message });
  }
};

const rejectSamples = async (req, res) => {
  console.log('MRN parameter:', req.params.mrn);
  console.log('req.params:', req.params);
  
  if (!req.params.mrn) {
    console.log('MRN parameter is empty');
    return res.status(400).json({ error: "MRN tidak valid" });
  }

  // Extract authorizedBy from the request body
  const { rejectedBy } = req.body;

  if (!rejectedBy) {
    console.log('rejectBy parameter is empty');
    return res.status(400).json({ error: "RejectBy tidak valid" });
  }

  try {
    // Check if the sample exists
    console.log('Searching for sample with MRN:', req.params.mrn);
    const sample = await Sample.findOne({ mrn: req.params.mrn });
    console.log('Query:', Sample.findOne({ mrn: req.params.mrn })._conditions);
    console.log('Sample found:', sample);

    if (!sample) {
      console.log('Sample not found');
      return res.status(404).json({ error: "Sample tidak ditemukan" });
    }

    // Authorize sample
    console.log('Rejecting sample');
    sample.rejectedBy = rejectedBy; // Set rejectedBy to the email value
    sample.status = 'Ditolak, mohon kirim ulang sampel.';
    await sample.save();
    console.log('Sample rejected');
    
    res.status(200).json({
      message: "Sample  berhasil direject",
      sample,
    });
  } catch (error) {
    console.log('Error occurred:', error);
    // Handle error
    res.status(500).json({ error: error.message });
  }
};

const scheduleSample1 = async (tanggalPemeriksaan, existingSchedules) => {
  // Konfigurasi jam kerja dan kapasitas per slot
  const workHours = ["07:00", "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];
  const maxCapacity = 125;

  // Tambahkan 2 hari untuk mendapatkan tanggal mulai
  let currentDate = new Date(tanggalPemeriksaan);
  currentDate.setDate(currentDate.getDate() + 2);

  // Pastikan hanya hari kerja (Senin-Jumat)
  while (currentDate.getDay() === 6 || currentDate.getDay() === 0) {
    currentDate.setDate(currentDate.getDate() + 1);
  }

  // Cari slot yang tersedia
  for (;;) {
    const formattedDate = currentDate.toISOString().split("T")[0]; // Format: YYYY-MM-DD

    for (let hour of workHours) {
      const slotKey = `${formattedDate} ${hour}`;

      // Cek jumlah sampel dalam slot ini
      const currentCount = existingSchedules[slotKey] || 0;

      if (currentCount < maxCapacity) {
        // Slot tersedia, tambahkan 1 ke slot ini
        existingSchedules[slotKey] = currentCount + 1;

        // Kembalikan tanggal dan slot yang terjadwal
        return { scheduledDate: formattedDate, scheduledTime: hour };
      }
    }

    // Jika semua slot penuh, pindah ke hari kerja berikutnya
    currentDate.setDate(currentDate.getDate() + 1);

    // Pastikan hanya hari kerja (Senin-Jumat)
    while (currentDate.getDay() === 6 || currentDate.getDay() === 0) {
      currentDate.setDate(currentDate.getDate() + 1);
    }
  }
};


/************************************ Update Sample ************************************/
const updateSamples = async (req, res) => {
  // Grab the data from request body
  const { Pemeriksaan, AsalFaskes, TanggalPemeriksaan, HasilPemeriksaan } = req.body;

  // Check the fields are not empty
  if (!Pemeriksaan || !AsalFaskes || !TanggalPemeriksaan || !HasilPemeriksaan) {
    return res.status(400).json({ error: "Isi Semua Bidang" });
  }

  // Check the ID is valid type
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: "ID Salah" });
  }

  // Check the Sample exists
  const sample = await Sample.findById(req.params.id);
  if (!sample) {
    return res.status(400).json({ error: "Sample not found" });
  }

  // Check the user owns the Sample
  const user = await User.findById(req.user._id);
  if (!sample.user.equals(user._id)) {
    return res.status(401).json({ error: "Not authorized" });
  }

  try {
    await sample.updateOne({ Pemeriksaan, AsalFaskes, TanggalPemeriksaan, HasilPemeriksaan });
    res.status(200).json({ success: "Sample was updated.", sample });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const addSamplesResult = async (req, res) => {
  try {
    const sample = await Sample.findByIdAndUpdate(
      req.params.id,
      { 
        hasilPemeriksaan: req.body.hasilPemeriksaan,
        analyzedBy: req.user._id, // From auth middleware
        status: "Menunggu otorisasi hasil.",
      },
      { new: true }
    );

    if (!sample) {
      return res.status(404).json({ error: "Sample not found" });
    }

    res.status(200).json({
      message: "Result added successfully",
      sample
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getReportSamples = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Validate dates
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Start date and end date are required"
      });
    }

    // Create MongoDB query
    const query = {
      tanggalPemeriksaan: {
        $gte: new Date(startDate + "T00:00:00.000Z"),
        $lte: new Date(endDate + "T23:59:59.999Z")
      }
    };

    // Get samples from database
    const samples = await Sample.find(query)
      .sort({ tanggalPemeriksaan: -1 })
      .select({
        mrn: 1,
        exmrn :1,
        namaBayi: 1,
        jenisKelamin: 1,
        tanggalLahir: 1,
        tanggalPemeriksaan: 1,
        namaOrangTua: 1,
        asalFaskes: 1,
        hasilPemeriksaan: 1,
        approvedBy: 1,
        rejectedBy: 1,
        authorizedBy: 1,
        sentBy: 1,
        status: 1
      });

    res.status(200).json({
      success: true,
      data: samples,
      count: samples.length
    });

  } catch (error) {
    console.error('Error in getReportSamples:', error);
    res.status(500).json({
      success: false,
      message: "Error fetching report data",
      error: error.message
    });
  }
};

const getUserReportSamples = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.user._id; // Get the current user's ID from auth middleware

    // Validate dates
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Start date and end date are required"
      });
    }

    // Create MongoDB query
    const query = {
      userId,
      tanggalPemeriksaan: {
        $gte: new Date(startDate + "T00:00:00.000Z"),
        $lte: new Date(endDate + "T23:59:59.999Z")
      }
    };

    // Get samples from database
    const samples = await Sample.find(query)
      .sort({ tanggalPemeriksaan: -1 })
      .select({
        mrn: 1,
        namaBayi: 1,
        jenisKelamin: 1,
        tanggalLahir: 1,
        tanggalPemeriksaan: 1,
        namaOrangTua: 1,
        asalFaskes: 1,
        hasilPemeriksaan: 1,
        approvedBy: 1,
        rejectedBy: 1,
        authorizedBy: 1,
        sentBy: 1
      });

    res.status(200).json({
      success: true,
      data: samples,
      count: samples.length
    });

  } catch (error) {
    console.error('Error in getReportSamples:', error);
    res.status(500).json({
      success: false,
      message: "Error fetching report data",
      error: error.message
    });
  }
};

/**
 * Approves samples within the specified date range.
 *
 * This function takes a request containing a start date, end date, and approver's name,
 * validates the input, and updates the samples in the database that fall within the
 * specified date range and have not been previously approved. The approved samples are
 * marked with the provided approver's name.
 *
 * @param {Object} req - The request object, containing the request body with startDate, endDate, and approvedBy.
 * @param {Object} res - The response object used to send the HTTP response.
 *
 * @returns {Object} - A JSON response indicating the success or failure of the operation,
 *                     and the number of samples approved if successful.
 *
 * @throws {Error} - If there is an error during the process, an error message is returned in the response.
 */

const approveSamples = async (req, res) => {
  try {
    const { startDate, endDate, approvedBy } = req.body;

    // Validate inputs
    if (!startDate || !endDate || !approvedBy) {
      return res.status(400).json({
        success: false,
        message: "Start date, end date, and approver name are required."
      });
    }

    // Query to find samples in the given range
    const query = {
      tanggalPemeriksaan: {
        $gte: new Date(startDate + "T00:00:00.000Z"),
        $lte: new Date(endDate + "T23:59:59.999Z")
      },
      approvedBy: { $exists: false } // Ensure only unapproved samples are processed
    };

    // Update matching samples
    const result = await Sample.updateMany(query, { $set: { approvedBy } });

    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} samples approved.`,
    });
  } catch (error) {
    console.error("Error in approveSamples:", error);
    res.status(500).json({
      success: false,
      message: "Error approving samples",
      error: error.message
    });
  }
};

/**
 * Authorizes samples within the specified date range.
 *
 * This function takes a request containing a start date, end date, and authorizer's name,
 * validates the input, and updates the samples in the database that fall within the
 * specified date range and have not been previously authorized. The authorized samples are
 * marked with the provided authorizer's name.
 *
 * @param {Object} req - The request object, containing the request body with startDate, endDate, and authorizedBy.
 * @param {Object} res - The response object used to send the HTTP response.
 *
 * @returns {Object} - A JSON response indicating the success or failure of the operation,
 *                     and the number of samples authorized if successful.
 *
 * @throws {Error} - If there is an error during the process, an error message is returned in the response.
 */
/**const authorizeSamples = async (req, res) => {
  const { authorizedBy } = req.body; // Mendapatkan authorizedBy dari request body
  const { sampleIdsampleId } = req.params;   // Mengambil sampleId dari parameter URL

  // Validasi input: pastikan authorizedBy ada dan valid
  if (!authorizedBy) {
    return res.status(400).json({ success: false, message: 'Authorized By is required' });
  }

  try {
    // Cari sampel berdasarkan sampleId
    const sample = await Sample.findById(sampleId);
    
    // Jika sampel tidak ditemukan
    if (!sample) {
      return res.status(404).json({ success: false, message: 'Sample not found' });
    }

    // Cek apakah sampel sudah diotorisasi sebelumnya
    if (sample.authorizedBy) {
      return res.status(400).json({ success: false, message: 'Sample already authorized' });
    }

    // Lakukan otorisasi dengan memperbarui kolom authorizedBy
    sample.authorizedBy = authorizedBy;

    // Simpan perubahan ke database
    await sample.save();

    // Kirimkan respons sukses
    res.status(200).json({
      success: true,
      message: 'Sample successfully authorized',
      data: sample // Kembalikan data sampel yang telah diperbarui
    });
  } catch (error) {
    // Tangani error yang terjadi
    console.error('Error authorizing sample:', error);
    res.status(500).json({ success: false, message: 'Error authorizing sample' });
  }
};**/

const updateAuthorize = async (req, res) => {
  // Grab the data from request body
  const { mrn, namaBayi, jenisKelamin, tanggalLahir, namaOrangTua, approvedBy, authorizedBy } = req.body;

  // Check the fields are not empty
  if (!mrn || !namaBayi || !jenisKelamin || !tanggalLahir || !namaOrangTua, !approvedBy, !authorizedBy) {
    return res.status(400).json({ error: "All fields are required" });
  }

  // Check the ID is valid type
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: "Incorrect ID" });
  }

  // Check the sample exists
  const sample = await Sample.findById(req.params.id);
  if (!sample) {
    return res.status(400).json({ error: "Sample not found" });
  }

  // Check the user owns the sample
  const user = await User.findById(req.user._id);
  if (!sample.user.equals(user._id)) {
    return res.status(401).json({ error: "Not authorized" });
  }

  try {
    await sample.updateOne({ mrn, namaBayi, jenisKelamin, tanggalLahir, namaOrangTua, approvedBy, authorizedBy });
    res.status(200).json({ success: "Terotorisasi.", sample });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getSampleById = async (req, res) => {
  let { id } = req.params;

  // Hapus whitespace atau newline jika ada
  id = id.trim();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid Sample ID" });
  }

  try {
    const sample = await Sample.findById(id);
    if (!sample) {
      return res.status(404).json({ error: "Sample not found" });
    }
    res.status(200).json(sample);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Fungsi untuk penjadwalan otomatis
const scheduleSample = async (sampleId) => {
  try {
    // Ambil tanggal hari ini dan tambahkan 2 hari
    const today = new Date();
    today.setDate(today.getDate() + 2);

    // Jam kerja: 7 pagi - 4 sore
    const workingHours = [
      "07:00-08:00",
      "08:00-09:00",
      "09:00-10:00",
      "10:00-11:00",
      "11:00-12:00",
      "13:00-14:00",
      "14:00-15:00",
      "15:00-16:00",
    ];

    // Iterasi hari hingga menemukan slot kosong
    let scheduledDate = today;
    let scheduledSlot = null;

    while (!scheduledSlot) {
      for (let slot of workingHours) {
        const [startTime, endTime] = slot.split("-");
        const start = new Date(scheduledDate);
        const end = new Date(scheduledDate);

        start.setHours(...startTime.split(":").map(Number));
        end.setHours(...endTime.split(":").map(Number));

        // Hitung jumlah sampel yang sudah terjadwal di slot tersebut
        const sampleCount = await Sample.countDocuments({
          scheduledDate: scheduledDate.toISOString().split("T")[0],
          scheduledSlot: slot,
        });

        if (sampleCount < 125) {
          scheduledSlot = slot;

          // Update database dengan jadwal
          await Sample.findByIdAndUpdate(sampleId, {
            scheduledDate: scheduledDate.toISOString().split("T")[0],
            scheduledSlot: slot,
          });
          break;
        }
      }

      // Jika semua slot penuh, pindah ke hari berikutnya
      if (!scheduledSlot) {
        scheduledDate.setDate(scheduledDate.getDate() + 1);
      }
    }

    console.log(`Sample ${sampleId} scheduled on ${scheduledDate} at ${scheduledSlot}`);
  } catch (error) {
    console.error("Error scheduling sample:", error);
  }
};

const getSampleByExmrn = async (req, res) => {
  try {
    const sample = await Sample.findOne({ exmrn: req.params.exmrn })
    .populate('user', 'faskes');
    if (!sample) {
      return res.status(404).json({ message: "Sample not found" });
    }
    res.status(200).json(sample);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getSampleByMrn = async (req, res) => {
  try {
    const sample = await Sample.findOne({ mrn: req.params.mrn })
    .populate('user', 'faskes');
    if (!sample) {
      return res.status(404).json({ message: "Sample not found" });
    }
    res.status(200).json(sample);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Backend controller (Node.js/Express)
const getUserSamplesByDate = async (req, res) => {
  try {
    const samples = await Sample.find({
      user: req.query.userId, // Filter by user ID
      tanggalPemeriksaan: {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate)
      }
    });

    res.status(200).json({ success: true, data: samples });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// In your controller (backend)
const getFaskesSamples = async (req, res) => {
  try {
    console.log('[DEBUG] Headers:', req.headers); // Periksa header request
    console.log('[DEBUG] User from auth:', req.user); // Pastikan user terautentikasi benar

    const { faskes, startDate, endDate } = req.query;
    const userId = req.user._id;

    console.log('[DEBUG] Received params:', { 
      faskes, 
      startDate, 
      endDate,
      userId 
    });
    debugger;
    const query = { 
      user: userId,
      faskes: faskes 
    };

    if (startDate && endDate) {
      query.tanggalPemeriksaan = {
        $gte: new Date(startDate),
        $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
      };
    }

    console.log('[DEBUG] Final query:', JSON.stringify(query, null, 2));

    const samples = await Sample.find(query)
      .sort({ tanggalPemeriksaan: -1 })
      .lean(); // Gunakan lean() untuk plain JavaScript object

    console.log('[DEBUG] Found samples count:', samples.length);
    console.log('[DEBUG] First sample (if any):', samples[0]);

    res.status(200).json({
      success: true,
      data: samples,
      count: samples.length
    });
  } catch (error) {
    console.error('[ERROR] in getFaskesSamples:', error);
    res.status(500).json({ 
      success: false,
      message: "Error fetching user's samples",
      error: error.message 
    });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    const totalScheduled = await Sample.countDocuments({ status: 'scheduled' });
    const totalApproved = await Sample.countDocuments({ status: 'approved' });
    const totalRejected = await Sample.countDocuments({ status: 'rejected' });
    const totalFilled = await Sample.countDocuments({ hasil: { $ne: null } });
    const totalAwaiting = await Sample.countDocuments({ status: 'approved', authorized: false });
    res.json({
      scheduled: totalScheduled,
      approved: totalApproved,
      rejected: totalRejected,
      filled: totalFilled,
      awaitingAuthorization: totalAwaiting,
    });

    const [scheduledToday, approved, rejected, withResults, awaitingAuthorization] = await Promise.all([
      Sample.countDocuments({
        scheduledAt: { $gte: todayStart, $lte: todayEnd }
      }),
      Sample.countDocuments({ status: /approve/i }),
      Sample.countDocuments({ status: /ditolak/i }),
      Sample.countDocuments({ hasilPemeriksaan: { $exists: true, $ne: null } }),
      Sample.countDocuments({ status: /menunggu otorisasi/i })
    ]);

    if (error) {
      res.status(400).json({ message: "error msg" });
      return; // <== penting
    }

    res.json({
      scheduledToday,
      approved,
      rejected,
      withResults,
      awaitingAuthorization
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    res.status(500).json({ error: 'Gagal mengambil data statistik' });
    
  }  
  
};

const getSampleStatsByDate = async (req, res) => {
 try {
    const { start, end } = req.query;

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({ message: 'Tanggal tidak valid' });
    }

    const total = await Sample.countDocuments({
      createdAt: { $gte: startDate, $lte: endDate },
    });

    res.json({ total });
  } catch (error) {
    console.error('Error getting stats:', error);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }
};


export { getSamples, getUserSamples, addSamples, deleteSamples, updateSamples, otorisasiSamples, addSamplesResult, generateEXMRN, generateRandomNumber, scheduleSample1,  getReportSamples, approveSamples, updateAuthorize, getSampleById, scheduleSample, approvisasiSamples, kirimSamples, getSampleByExmrn, getUserSamplesByDate, getUserReportSamples, rejectSamples, getSampleByMrn, getFaskesSamples, getDashboardStats, getSampleStatsByDate };