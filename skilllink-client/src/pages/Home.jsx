import React from 'react';

function Home() {
  return (
    <div className="p-6 min-h-screen bg-gray-50 dark:bg-gradient-to-br dark:from-gray-900 dark:to-gray-800">
      <h1 className="text-3xl font-bold text-indigo-700 dark:text-indigo-300 mb-4">
        Welcome to SkillLink
      </h1>
      <p className="text-gray-600 dark:text-gray-300">
        Discover top-rated tutors, trending skills, and earn credits for sharing your knowledge.
      </p>
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gradient-to-br dark:from-gray-800 dark:via-gray-700 dark:to-gray-900 shadow-md rounded-lg p-4 transition">
          <h2 className="font-bold text-lg text-indigo-600 dark:text-indigo-200">Top Viewed: ReactJS</h2>
          <p className="text-sm text-gray-600 dark:text-gray-300">by John Doe</p>
        </div>
        <div className="bg-white dark:bg-gradient-to-br dark:from-gray-800 dark:via-gray-700 dark:to-gray-900 shadow-md rounded-lg p-4 transition">
          <h2 className="font-bold text-lg text-indigo-600 dark:text-indigo-200">Top Liked: Python Basics</h2>
          <p className="text-sm text-gray-600 dark:text-gray-300">by Jane Smith</p>
        </div>
        <div className="bg-white dark:bg-gradient-to-br dark:from-gray-800 dark:via-gray-700 dark:to-gray-900 shadow-md rounded-lg p-4 transition">
          <h2 className="font-bold text-lg text-indigo-600 dark:text-indigo-200">Trending: UI/UX Design</h2>
          <p className="text-sm text-gray-600 dark:text-gray-300">by Emily Rose</p>
        </div>
      </div>
    </div>
  );
}

export default Home;
