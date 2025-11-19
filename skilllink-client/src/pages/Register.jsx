import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email)) {
      alert('Please enter a valid email address.');
      return;
    }

    try {
      const res = await axios.post('http://localhost:5000/api/users/register', {
        name,
        email,
        password
      });

      if (res.status === 201) {
        alert('Registration successful! You can now log in.');
        navigate('/login');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-gray-900 dark:to-gray-800">
      <form onSubmit={handleRegister} className="bg-white dark:bg-gray-900 p-6 rounded shadow-md w-full max-w-sm border dark:border-gray-700">
        <h2 className="text-2xl font-bold mb-6 text-center text-indigo-700 dark:text-white">
          Register for <span className="text-purple-600 dark:text-purple-400">SkillLink</span>
        </h2>

        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full mb-3 p-2 border rounded dark:bg-gray-800 dark:text-white dark:border-gray-600 focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full mb-3 p-2 border rounded dark:bg-gray-800 dark:text-white dark:border-gray-600 focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full mb-4 p-2 border rounded dark:bg-gray-800 dark:text-white dark:border-gray-600 focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          className="w-full bg-indigo-600 text-white p-2 rounded hover:bg-indigo-700"
        >
          Register
        </button>

        <p className="text-sm text-center text-gray-600 dark:text-gray-300 mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-600 hover:underline dark:text-indigo-400">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
