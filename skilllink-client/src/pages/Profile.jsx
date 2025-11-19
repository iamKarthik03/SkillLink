import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { UploadCloud, CheckCircle2 } from 'lucide-react';

function Profile() {
  const [user, setUser] = useState(null);
  const [bio, setBio] = useState('');
  const [isTutor, setIsTutor] = useState(false);
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [profilePic, setProfilePic] = useState(null);

  // Fetch user profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const res = await axios.get('http://localhost:5000/api/users/me', {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = res.data;
        setUser(data);
        setBio(data.bio || '');
        setIsTutor(data.isTutor || false);
        setSkills(data.skills || []);
        setProfilePic(data.profilePic || null);
      } catch (err) {
        console.error('Error fetching profile:', err);
      }
    };
    fetchProfile();
  }, []);

  // Add new skill
  const handleSkillAdd = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  // Update profile (send to backend)
  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        'http://localhost:5000/api/users/me',
        { bio, isTutor, skills, profilePic },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Profile updated ✅');
    } catch (err) {
      console.error('Error updating profile:', err);
      alert('Failed to update profile');
    }
  };

  // Profile image preview
  const handleProfileImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePic(URL.createObjectURL(file));
    }
  };

  if (!user) return <p className="p-6">Loading Profile...</p>;

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white dark:bg-gradient-to-br dark:from-[#1f2937] dark:to-[#111827] rounded-md shadow-lg mt-8 transition-all duration-300">
      <h2 className="text-2xl font-bold mb-4 text-indigo-700 dark:text-indigo-400">
        My Profile
      </h2>

      {/* Avatar upload */}
      <div className="flex flex-col items-center mb-6">
        {profilePic ? (
          <img
            src={profilePic}
            alt="Avatar"
            className="w-24 h-24 rounded-full mb-2 object-cover ring-2 ring-indigo-500"
          />
        ) : (
          <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center mb-2">
            <UploadCloud className="text-gray-500 dark:text-white" />
          </div>
        )}
        <input
          type="file"
          accept="image/*"
          onChange={handleProfileImageChange}
          className="text-sm dark:text-gray-300"
        />
      </div>

      {/* Name and Email */}
      <div className="mb-4">
        <p className="text-gray-800 dark:text-gray-200">
          <strong>Name:</strong> {user.name}
        </p>
        <p className="text-gray-800 dark:text-gray-200">
          <strong>Email:</strong> {user.email}
        </p>
      </div>

      {/* Short Bio */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-white mb-1">
          Short Bio
        </label>
        <input
          type="text"
          placeholder="Short bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
        />
      </div>

      {/* Tutor Mode */}
      <div className="flex items-center mb-6">
        <input
          id="tutorToggle"
          type="checkbox"
          className="mr-2 w-4 h-4 accent-indigo-600"
          checked={isTutor}
          onChange={(e) => setIsTutor(e.target.checked)}
        />
        <label htmlFor="tutorToggle" className="text-gray-800 dark:text-gray-200 font-medium">
          Enable Tutor Mode
        </label>
      </div>

      {/* Teaching Skills */}
      {isTutor && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-indigo-600 dark:text-indigo-300 mb-2">
            Add Your Teaching Skills
          </h3>
          <div className="flex items-center gap-2 mb-2">
            <input
              type="text"
              placeholder="Enter a skill (e.g., JavaScript)"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              className="px-3 py-1 border rounded-md dark:bg-gray-800 dark:text-white"
            />
            <button
              onClick={handleSkillAdd}
              className="bg-indigo-600 text-white px-4 py-1 rounded hover:bg-indigo-700 transition"
            >
              Add
            </button>
          </div>
          <ul className="mt-2 list-disc ml-6 text-gray-700 dark:text-gray-300">
            {skills.map((skill, index) => (
              <li key={index} className="flex items-center gap-1">
                <CheckCircle2 size={16} className="text-green-500" /> {skill}
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        onClick={handleSave}
        className="bg-indigo-600 text-white px-6 py-2 rounded-md shadow hover:bg-indigo-700 transition"
      >
        Save Profile
      </button>
    </div>
  );
}

export default Profile;
