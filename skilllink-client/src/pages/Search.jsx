import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import { Link } from "react-router-dom";

const socket = io('http://localhost:5000'); // connect to backend socket

function Search() {
  const location = useLocation();
  const query = new URLSearchParams(location.search).get('q') || '';

  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTutor, setSelectedTutor] = useState(null);
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchTutors = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`http://localhost:5000/api/users/tutors?q=${query}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTutors(res.data);
      } catch (err) {
        console.error('Error fetching tutors:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTutors();
  }, [query]);

  if (loading) return <p className="p-6">Loading tutors...</p>;
  if (tutors.length === 0) return <p className="p-6">No tutors found.</p>;

  const openForm = (tutor) => {
    setSelectedTutor(tutor);
    setTopic('');
    setMessage('');
    setShowForm(true);
  };

  const handleLessonRequest = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return alert('You must be logged in to request a lesson.');

      await axios.post(
  'http://localhost:5000/api/lessons/request',
  { tutorId: selectedTutor._id, subject: topic, message },
  { headers: { Authorization: `Bearer ${token}` } }
);


      // Emit socket event (redundant but ensures immediate update)
      socket.emit('newLessonRequest', { tutorId: selectedTutor._id });

      alert('Lesson request sent!');
      setShowForm(false);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to send lesson request.');
    }
  };

  return (
    <div className="p-6 min-h-screen bg-gray-100 dark:bg-[#101827] transition-all duration-300">
      <h2 className="text-2xl font-bold text-indigo-700 dark:text-white mb-4">
        Search Results for: <span className="italic">{query}</span>
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        

        {tutors.map((tutor) => (
          <div 
            key={tutor._id} 
            className="bg-white dark:bg-[#1e293b] text-gray-800 dark:text-gray-200 p-4 rounded shadow"
          >
            {/* Tutor Name → Clickable */}
            <h3 className="text-xl font-bold">
              <Link 
                to={`/tutor/${tutor._id}`} 
                className="text-indigo-700 dark:text-indigo-400 hover:underline"
                >
                {tutor.name}
              </Link>
            </h3>

            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{tutor.bio}</p>

            <strong>Skills:</strong>
            <ul className="list-disc ml-6 text-sm text-gray-700 dark:text-gray-400">
              {tutor.skills.map((s, i) => <li key={i}>{s}</li>)}
            </ul>

            <div className="mt-3 flex gap-2">
              {/* Request Lesson Button */}
              <button
                onClick={() => openForm(tutor)}
                className="px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700"
              >
                Request Lesson
              </button>

              {/* Chat Button (redirects to profile for now) */}
              <Link
                to={`/chat`}
                className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Chat
              </Link>
            </div>
          </div>
        ))}

      </div>

      {showForm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white dark:bg-[#1e293b] p-6 rounded shadow-lg w-96">
            <h3 className="text-lg font-bold mb-2">Request Lesson from {selectedTutor.name}</h3>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Topic (optional)"
              className="w-full mb-2 px-3 py-1 border rounded dark:bg-gray-700 dark:text-white"
            />
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Message (optional)"
              className="w-full mb-4 px-3 py-2 border rounded dark:bg-gray-700 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowForm(false)} className="px-3 py-1 bg-gray-400 text-white rounded hover:bg-gray-500">Cancel</button>
              <button onClick={handleLessonRequest} className="px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700">Send Request</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Search;
