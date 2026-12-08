import { useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import apiClient from '../../services/apiClient';
import { CITIZEN_NAV } from './CitizenDashboard';

export default function AssistantPage() {
  const [question, setQuestion] = useState('');
  const [language, setLanguage] = useState('en');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAsk = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await apiClient.post('/ai/assistant', { question, language });
      setResponse(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="CivicTrack Citizen Assistant (English / தமிழ்)" navItems={CITIZEN_NAV}>
      <div className="ct-card p-4" style={{ maxWidth: 720 }}>
        <form onSubmit={handleAsk}>
          <div className="mb-3">
            <label className="form-label fw-medium">Language</label>
            <select className="form-select" style={{ maxWidth: 220 }} value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="en">English</option>
              <option value="ta">தமிழ் (Tamil)</option>
            </select>
          </div>
          <div className="mb-3">
            <label className="form-label fw-medium">Ask a question about reporting or tracking</label>
            <textarea
              className="form-control"
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., How do I report a streetlight outage or reopen a resolved complaint?"
              required
            />
          </div>
          <button type="submit" className="btn btn-ct-teal" disabled={loading}>
            {loading ? 'Thinking...' : 'Ask Assistant'}
          </button>
        </form>

        {response && (
          <div className="mt-4 p-3 bg-light rounded border">
            <div className="small text-muted mb-1">Source: {response.source}</div>
            <p className="mb-0">{response.reply}</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
