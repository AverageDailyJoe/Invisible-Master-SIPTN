import User from "../models/UserModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import "dotenv/config.js";

/************************************ Creating JWT token ************************************/
const createToken = (_id) => {
  // Creating a new signature
  return jwt.sign({ _id }, process.env.SECRET, { expiresIn: "10d" });
};

/************************************ Register User ************************************/
const registerUser = async (req, res) => {
  // Grab data from request body
  const { nama, faskes, email, password, role } = req.body;

  // Check the fields are not empty
  if (!nama || !faskes|| !email || !password || !role ) {
    return res.status(400).json({ error: "Back All fields are required." });
  }

  // Check if email already exist
  const exist = await User.findOne({ email });
  if (exist) {
    return res.status(400).json({ error: "Email is already taken" });
  }

  // Hash the password
  const salt = await bcrypt.genSalt();
  const hashed = await bcrypt.hash(password, salt);

  try {
    // Register the user
    const user = await User.create({ nama, faskes, email, role, password: hashed });
    // Create the JsonWebToken
    const token = createToken(user._id)
    // Send the response
    res.status(200).json({ email, token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/************************************ Login User ************************************/
const loginUser = async (req, res) => {
  // Grab data from request body
  const { email, password } = req.body;

  // Check the fields are not empty
  if (!email || !password) {
    return res.status(400).json({ error: "Isi Semua Bidang" });
  }

  // Check if email already exist
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(400).json({ error: "Email atau Kata Sandi Salah." });
  }

  // Check password
  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(400).json({ error: "Email atau Kata Sandi Salah." });
  }

  try {
    // Create the JsonWebToken
    const token = createToken(user._id)

    // Get the user's name, faskes, and role
    const { nama, faskes, role } = user;

    res.status(200).json({ email, nama, faskes, role, token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/************************************ Delete User ************************************/
const deleteUser = async (req, res) => {
  const id = req.params.id;

  try {
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json({ message: "User deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/************************************ Update User ************************************/
const changeRoleUser = async (req, res) => {
  const id = req.params.id;
  const { role } = req.body;

  try {
    const user = await User.findByIdAndUpdate(id, { role }, { new: true });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const changeName = async (req, res) => {
  const id = req.params.id;
  const { nama } = req.body;

  try {
    const user = await User.findByIdAndUpdate(id, { nama }, { new: true });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const searchUser = async (req, res) => {
  const { email } = req.query;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const showUser = async () => {
  return await User.find({}, { 
    Email: 1, 
    Password: 1, 
    Faskes: 1, 
    Role: 1 
  }).lean();
};

const changePassword = async (req, res) => {
  const id = req.params.id;
  const { password } = req.body;

  try {
    const user = await User.findByIdAndUpdate(id, { password }, { new: true });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const changeEmail = async (req, res) => {
  const id = req.params.id;
  const { email } = req.body;

  try {
    const user = await User.findByIdAndUpdate(id, { email }, { new: true });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/************************************ Get User ************************************/
const getUser = async (req, res) => {
  try {
    // Grab all the User from DB
    const samples = await User.find().sort({ createdAt: "desc" });
    res.status(200).json({ samples });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const searchUserByEmail = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    return res.json(user); // ✅ kirim data user sebagai response
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateUser = async (req, res) => {
try {
  const { id } = req.params;
  const { nama, email, password, faskes, role } = req.body;
  const currentUser = req.user;

  // Hanya SA atau user sendiri yang bisa update
  if (currentUser.role !== 'admin' && currentUser._id.toString() !== id) {
    return res.status(403).json({
      success: false,
      message: 'Unauthorized to update this user'
    });
  }

  const updateData = { nama, email, faskes };
  
  // Hanya SA bisa update role
  if (currentUser.role === 'SA' && role) {
    updateData.role = role;
  }

  // Jika update password
  if (password) {
    updateData.password = password;
  }

  const user = await User.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  res.status(200).json({
    success: true,
    data: user
  });
} catch (error) {
  res.status(500).json({
    success: false,
    message: 'Error updating user',
    error: error.message
  });
}
};

export { registerUser, loginUser, getUser, changeRoleUser, changePassword, deleteUser, showUser, changeEmail, searchUser, searchUserByEmail, changeName, updateUser };
