import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

function Splash() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const timer = setTimeout(() => {
      // Redirect only if on root path
      if (location.pathname === '/') {
        navigate('/login');
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigate, location]);

  return (
    <div className="h-screen flex justify-center items-center bg-gradient-to-br from-indigo-200 to-purple-300 dark:from-gray-800 dark:to-gray-900">
      <h1 className="text-5xl font-bold text-indigo-700 dark:text-white animate-pulse">
        SkillLink
      </h1>
    </div>
  );
}

export default Splash;
