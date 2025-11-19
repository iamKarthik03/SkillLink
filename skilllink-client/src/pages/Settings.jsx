import React, { useEffect, useState } from "react";
import axios from "axios";

function Settings() {
  const [formData, setFormData] = useState({ name: "", email: "" });

  useEffect(() => {
    const fetchSettings = async () => {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/settings", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFormData({ name: res.data.name, email: res.data.email });
    };
    fetchSettings();
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    await axios.put("http://localhost:5000/api/settings", formData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    alert("Settings updated!");
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-4">Settings</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block">Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          />
        </div>
        <div>
          <label className="block">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          />
        </div>
        <button className="bg-green-500 text-white px-4 py-2 rounded">
          Save
        </button>
      </form>
    </div>
  );
}

export default Settings;
