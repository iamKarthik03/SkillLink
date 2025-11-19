import React, { useEffect, useState } from "react";
import axios from "axios";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        // fetch dashboard
        const res = await axios.get("http://localhost:5000/api/users/dashboard", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setDashboard(res.data);
        setUser({ name: res.data.name, email: res.data.email });
      } catch (err) {
        console.error("Error loading dashboard:", err);
      }
    };

    fetchData();
  }, []);

  if (!user || !dashboard)
    return <div className="p-6 text-lg">Loading dashboard...</div>;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4 ext-gray-900 dark:text-white">
        Welcome back, <span className="text-blue-600">{user.name}</span> 👋
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white shadow rounded-lg p-4">
          <h2 className="text-lg font-semibold">Credits</h2>
          <p className="text-2xl">{dashboard.credits}</p>
        </div>
        <div className="bg-white shadow rounded-lg p-4">
          <h2 className="text-lg font-semibold">Lessons Learned</h2>
          <p className="text-2xl">{dashboard.lessonsLearned}</p>
        </div>
        <div className="bg-white shadow rounded-lg p-4">
          <h2 className="text-lg font-semibold">Lessons Taught</h2>
          <p className="text-2xl">{dashboard.lessonsTaught}</p>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-4">
        <h2 className="text-lg font-semibold mb-2">Recent Activity</h2>
        {dashboard.activity.length === 0 ? (
          <p className="text-gray-500">No activity yet.</p>
        ) : (
          <ul className="list-disc pl-5 space-y-1">
            {dashboard.activity.map((act, idx) => (
              <li key={idx}>{act}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
