import { useContext } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";

import { UserContext } from "../contexts/UserContext";

const Layout = () => {
  // Use navigate hook
  const navigate = useNavigate();

  // Grab the User global state
  const { user, setUser } = useContext(UserContext);

  // Handle logout
  const handleLogout = () => {
    if (confirm("Confirm Logout?")) {
      // Reset the User state
      setUser({ email: null, posts: [] });
      // Remove the items from local storage
      localStorage.removeItem("email");
      localStorage.removeItem("token");
      // Navigate to Home page
      navigate("/");
    }
  };

  return (
    <>
    {/* Header Sebelah Kiri */}
      <header className="bg-green-500 text-white">
        <nav className="flex items-center justify-between p-4">
          <Link
            title=""
            
            className=""
          ></Link>

          {user.email ? (
            <div className="flex items-center gap-6">
              <Link
                title="Profile"
                to="/profile"
                className=""
              >Profile</Link>
              <button
                title="Logout"
                onClick={handleLogout}
                className=""
              >Log Out</button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                title="Login"
                to="/login"
                className=""
              >Login</Link>
              <Link
                title=""
              className=""
              ></Link>
            </div>
          )}
        </nav>
      </header>

      <main className="p-0">
        <Outlet />
      </main>
    </>
  );
};

export default Layout;
