import axios from "axios";

/**************************** Login User  **********************************/
const loginUser = async (email, password) => {
  if (!email || !password) {
    throw Error("All fields are required");
  }

  const res = await fetch("/api/users/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw Error(data.error);
  }

  localStorage.setItem("token", data.token);
  localStorage.setItem("email", data.email);
  localStorage.setItem("faskes", data.faskes); // Add this line
  localStorage.setItem("nama", data.nama); // Add this line

  console.log("Token disimpan:", localStorage.getItem("token"));
  
  return data;
};


const registerUser  = async (nama, faskes, email, password, passwordConfirm, role) => {
  console.log("Registering user with data:", { nama, faskes, email, password, passwordConfirm, role });

  if (!nama || !faskes || !email || !password || !passwordConfirm || !role ) {
    console.error("Error: All fields are required");
    throw Error("All fields are required");
  }

  if (password !== passwordConfirm) {
    console.error("Error: Passwords do not match");
    throw Error("Passwords do not match");
  }

  const res = await fetch('/api/users/register', {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ nama, faskes, email, password, role }),
  })

  console.log("Received response from server:", res);

  const data = await res.json()

  console.log("Parsed response data:", data);

  if (!res.ok) {
    console.error("Error:", data.error);
    throw Error(data.error);
  }

  console.log("User registered successfully. Setting local storage items...");

  localStorage.setItem("token", data.token);
  localStorage.setItem("email", data.email);
  localStorage.setItem("faskes", data.faskes);
  localStorage.setItem("nama", data.nama);
  localStorage.setItem("role", data.role);

  console.log("Local storage items set successfully.");

  return data;
};

const changeName = async (id, nama) => {
  const res = await fetch(`/api/users/changename/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify({ id, nama }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw Error(data.error || 'Failed to change name');
  }

  return data;
};

const changeEmail = async (id, email) => {
  const res = await fetch(`/api/users/changeemail/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify({ id, email }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw Error(data.error || 'Failed to change email');
  }

  return data;
};

const changePassword = async (id, password) => {
  const res = await fetch(`/api/users/changepassword/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify({ id, password }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw Error(data.error || 'Failed to change password');
  }

  return data;
};

const changeRoleUser = async (id, role) => {
  const res = await fetch(`/api/users/changerole/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify({ id, role }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw Error(data.error || 'Failed to change role');
  }

  return data;
};


const updateUser = async (id, nama, faskes, email, role) => {
  console.log("Updating user:", id, nama, faskes, email, role);

  const res = await fetch(`/api/users/update/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ nama, faskes, email, role }),
  });

  console.log("Received response from server:", res);

  const data = await res.json();

  console.log("Parsed response data:", data);

  if (!res.ok) {
    console.error("Error:", data.error);
    throw Error(data.error);
  }

  console.log("User updated successfully. Setting local storage items...");

  localStorage.setItem("email", data.email);

  console.log("Local storage items set successfully.");

  return data;
};

const deleteUser = async (id) => {
  console.log("Deleting user:", id);

  const res = await fetch(`/api/users/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });

  console.log("Received response from server:", res);

  const data = await res.json();

  console.log("Parsed response data:", data);

  if (!res.ok) {
    console.error("Error:", data.error);
    throw Error(data.error);
  }

  console.log("User deleted successfully. Setting local storage items...");

  localStorage.removeItem("token");
  localStorage.removeItem("email");

  console.log("Local storage items set successfully.");

  return data;
};

const searchUserByEmail = async (email) => {
  try {
    const response = await fetch(`/api/users/search-user/${email}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // Include auth token if your API requires it
       'Authorization': `Bearer ${localStorage.getItem("token")}`
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to search for user');
    }

    return await response.json();
  } catch (error) {
    console.error('Error in searchUserByEmail:', error);
    throw error;
  }
};

export const getUserRole = async (email) => {
  try {
    const response = await fetch(`/api/users/role?email=${email}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user role');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching user role:', error);
    throw error;
  }
};

export const getUserById = async (id) => {
  try {
    const response = await fetch(`/api/users/search${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user by id');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching user by id:', error);
    throw error;
  }
};

export const getUserByNama = async (nama) => {
  try {
    const response = await fetch(`/api/users?nama=${nama}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user by nama');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching user by nama:', error);
    throw error;
  }
};

export const updateUserNew = async (userId, userData, token) => {
  try {
    const response = await fetch(`/api/users/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.message || 'Failed to update user');
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
};

export { loginUser, registerUser, updateUser, deleteUser, searchUserByEmail };