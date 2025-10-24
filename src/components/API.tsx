import React, { useState } from "react";
import axios from "axios";

const ReportEvent = () => {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  // Your hosted AI API endpoint (Cloud Run / Render)
  const AI_API_URL = "https://shashankktiwarii-model-aws.amazon.com/classify";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1️⃣ Send the report text to AI model
      const aiRes = await axios.post(AI_API_URL, { text: description });
      const { label, confidence } = aiRes.data;

      // 2️⃣ Store event + AI results in Firestore
      const docRef = await addDoc(collection(db, "events"), {
        description,
        category: label,
        aiConfidence: confidence,
        timestamp: new Date(),
        verified: false,
        source: "user",
      });

      setResult({
        id: docRef.id,
        category: label,
        confidence: (confidence * 100).toFixed(1),
      });

      setDescription("");
    } catch (error) {
      console.error("Error submitting report:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-4 bg-white rounded-xl shadow-md">
      <h2 className="text-xl font-semibold mb-3 text-center">Report an Event</h2>

      <form onSubmit={handleSubmit}>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe what you observed..."
          className="w-full p-3 border rounded-md focus:outline-none"
          rows="4"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="mt-3 w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition"
        >
          {loading ? "Processing..." : "Submit Report"}
        </button>
      </form>

      {result && (
        <div className="mt-4 p-3 border rounded-md bg-gray-50">
          <h3 className="font-semibold text-green-700 mb-1">AI Analysis</h3>
          <p>
            Category: <strong>{result.category}</strong> <br />
            Confidence: <strong>{result.confidence}%</strong>
          </p>
          <p className="text-sm text-gray-500 mt-2">Event saved to Firestore ✅</p>
        </div>
      )}
    </div>
  );
};

export default ReportEvent;
