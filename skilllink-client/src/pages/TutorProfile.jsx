import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

function TutorProfile() {
  const { id } = useParams(); // tutorId from URL
  const [tutor, setTutor] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTutor = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/users/${id}`);
        setTutor(res.data);
      } catch (err) {
        console.error("Error fetching tutor", err);
      }
    };
    fetchTutor();
  }, [id]);

  if (!tutor) return <div>Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h2 className="text-2xl font-bold">{tutor.name}</h2>
      <p className="text-gray-600">{tutor.email}</p>
      <p className="mt-2">Skills: {tutor.skills?.join(", ")}</p>

      <div className="mt-4 flex gap-2">
        {/* Send Request */}
        <button
          onClick={() => navigate(`/request/${tutor._id}`)}
          className="px-4 py-2 bg-green-600 text-white rounded"
        >
          Send Request
        </button>

        {/* Start Chat (only if request accepted) */}
        <button
          onClick={async () => {
            try {
              const token = localStorage.getItem("token");
              const res = await axios.post(
                `http://localhost:5000/api/chats/start/${tutor._id}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
              );
              navigate(`/chat?chatId=${res.data._id}`);
            } catch (err) {
              console.error("Error starting chat", err);
              alert("You can only chat after your request is accepted.");
            }
          }}
          className="px-4 py-2 bg-indigo-600 text-white rounded"
        >
          Chat Now
        </button>
      </div>
    </div>
  );
}

export default TutorProfile;
