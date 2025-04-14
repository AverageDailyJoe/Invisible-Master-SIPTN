import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../../contexts/UserContext';

const roles = ['SA', 'Administrasi', 'Analis', 'Faskes', 'Konsulen'];

const Gate = () => {
  const navigate = useNavigate();
  const { setUser  } = useContext(UserContext);

  const handleRoleSelect = (role) => {
    setUser ((prevUser ) => ({ ...prevUser , role: role.toLowerCase() }));
    navigate(`/${role.toLowerCase()}-dashboard`); // Navigate to the corresponding dashboard
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <h1 className="text-3xl font-bold mb-4">Select Your Role</h1>
      <div className="flex flex-col space-y-2">
        {roles.map((role) => (
          <button
            key={role}
            onClick={() => handleRoleSelect(role)}
            className="bg-blue-500 text-white p-2 rounded"
          >
            {role}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Gate;