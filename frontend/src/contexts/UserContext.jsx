/* eslint-disable react/prop-types */
import { createContext, useState, useEffect } from "react";

// User context to be used in useContext hook
export const UserContext = createContext();

const UserProvider = ({ children }) => {
  // User global state
  const [user, setUser] = useState({
    email: localStorage.getItem("email"),
    faskes: localStorage.getItem("faskes"),
    nama: localStorage.getItem("nama"),
    role: localStorage.getItem("role"),
    samples: [],
  });
  useEffect(() => {
    const email = localStorage.getItem("email");
    const nama = localStorage.getItem("nama");
    const faskes = localStorage.getItem("faskes");
    const role = localStorage.getItem("role");
  
    if (email && nama && faskes && role) {
      setUser({ email, nama, faskes, role });
    }
  }, []);
  

  console.log("User state:", user);

  // Return a custom component to expose User state to the children components
  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
