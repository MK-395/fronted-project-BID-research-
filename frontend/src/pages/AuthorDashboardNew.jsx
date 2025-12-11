import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Upload, FileText, BarChart3, History, LogOut } from "lucide-react";
import api from "../lib/api";
import styles from "../styles/pages.module.css";

export function AuthorDashboardNew() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("datasets");
  const [datasets, setDatasets] = useState([]);
  const [researchContent, setResearchContent] = useState([]);
  const [graphs, setGraphs] = useState([]);
  const [changeLogs, setChangeLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  // Redirect if not authenticated or not author
  useEffect(() => {
    if (!user || user.role !== 'author') {
      navigate('/author-login');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (activeTab === 'datasets') {
      fetchDatasets();
    } else if (activeTab === 'content') {
      fetchResearchContent();
    } else if (activeTab === 'graphs') {
      fetchGraphs();
    } else if (activeTab === 'changelog') {
      fetchChangeLogs();
    }
  }, [activeTab]);

  const fetchDatasets = async () => {
    try {
      setLoading(true);
      const data = await api.listDatasets();
      setDatasets(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching datasets:', err);
      setDatasets([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchResearchContent = async () => {
    try {
      setLoading(true);
      const data = await api.listResearchContent();
      setResearchContent(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching research content:', err);
      setResearchContent([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchGraphs = async () => {
    try {
      setLoading(true);
      const data = await api.listGraphConfigs();
      setGraphs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching graphs:', err);
      setGraphs([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchChangeLogs = async () => {
    try {
      setLoading(true);
      const data = await api.getAuthorChangeLogs(user._id);
      setChangeLogs(data?.entries || []);
    } catch (err) {
      console.error('Error fetching changelogs:', err);
      setChangeLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleDeleteDataset = async (id) => {
    if (confirm('Are you sure you want to delete this dataset?')) {
      try {
        await api.deleteDataset(id);
        fetchDatasets();
        alert('Dataset deleted successfully');
      } catch (err) {
        alert('Error deleting dataset: ' + err.message);
      }
    }
  };

  const handleDeleteContent = async (id) => {
    if (confirm('Are you sure you want to delete this content?')) {
      try {
        await api.deleteResearchContent(id);
        fetchResearchContent();
        alert('Content deleted successfully');
      } catch (err) {
        alert('Error deleting content: ' + err.message);
      }
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5', padding: '20px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <div>
            <h1 style={{ margin: '0 0 8px 0', fontSize: '28px', fontWeight: 'bold' }}>
              Author Dashboard
            </h1>
            <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
              Welcome, {user?.username}
            </p>
          </div>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              backgroundColor: '#e8f4f0',
              color: 'var(--deep-forest)',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', borderBottom: '1px solid #ddd' }}>
          {[
            { id: 'datasets', label: 'Datasets', icon: Upload },
            { id: 'content', label: 'Research Content', icon: FileText },
            { id: 'graphs', label: 'Graphs', icon: BarChart3 },
            { id: 'changelog', label: 'Activity Log', icon: History },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '12px 16px',
                  backgroundColor: 'transparent',
                  color: activeTab === tab.id ? 'var(--deep-forest)' : '#666',
                  border: 'none',
                  borderBottom: activeTab === tab.id ? '3px solid var(--deep-forest)' : 'none',
                  cursor: 'pointer',
                  fontWeight: activeTab === tab.id ? 600 : 400,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div>
          {loading && <p style={{ textAlign: 'center', color: '#999' }}>Loading...</p>}

          {!loading && activeTab === 'datasets' && (
            <DatasetsSection datasets={datasets} onDelete={handleDeleteDataset} onRefresh={fetchDatasets} />
          )}

          {!loading && activeTab === 'content' && (
            <ResearchContentSection content={researchContent} onDelete={handleDeleteContent} onRefresh={fetchResearchContent} />
          )}

          {!loading && activeTab === 'graphs' && (
            <GraphsSection graphs={graphs} onRefresh={fetchGraphs} />
          )}

          {!loading && activeTab === 'changelog' && (
            <ChangeLogSection entries={changeLogs} />
          )}
        </div>
      </div>
    </div>
  );
}

function DatasetsSection({ datasets, onDelete, onRefresh }) {
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!title || !csvText) {
      alert('Please fill in title and CSV data');
      return;
    }

    try {
      setUploading(true);
      await api.createDataset(
        title,
        description,
        tags ? tags.split(',').map(t => t.trim()) : [],
        csvText
      );
      alert('Dataset uploaded successfully');
      setShowUploadForm(false);
      setTitle("");
      setDescription("");
      setTags("");
      setCsvText("");
      onRefresh();
    } catch (err) {
      alert('Error uploading dataset: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <button
        onClick={() => setShowUploadForm(!showUploadForm)}
        style={{
          padding: '10px 16px',
          backgroundColor: 'var(--deep-forest)',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontWeight: 500,
          marginBottom: '20px',
        }}
      >
        {showUploadForm ? 'Cancel' : '+ Upload Dataset'}
      </button>

      {showUploadForm && (
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
          <h3 style={{ marginTop: 0 }}>Upload CSV Dataset</h3>
          <form onSubmit={handleUpload}>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: 500 }}>Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                required
              />
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: 500 }}>Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: 500 }}>Tags (comma-separated)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: 500 }}>CSV Data *</label>
              <textarea
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder="name,age,value&#10;John,25,100&#10;Jane,30,200"
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  minHeight: '200px',
                  fontFamily: 'monospace',
                }}
                required
              />
            </div>
            <button
              type="submit"
              disabled={uploading}
              style={{
                padding: '10px 20px',
                backgroundColor: 'var(--deep-forest)',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: uploading ? 'not-allowed' : 'pointer',
                fontWeight: 500,
              }}
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gap: '12px' }}>
        {datasets.length === 0 ? (
          <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>No datasets yet. Upload one to get started.</p>
        ) : (
          datasets.map(ds => (
            <div key={ds._id} style={{ backgroundColor: 'white', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ margin: '0 0 4px 0' }}>{ds.title}</h4>
                <p style={{ margin: 0, fontSize: '13px', color: '#666' }}>
                  {ds.description || 'No description'}
                </p>
                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#999' }}>
                  {ds.csvData?.length || 0} rows • Uploaded {new Date(ds.createdAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => onDelete(ds._id)}
                style={{
                  padding: '8px 12px',
                  backgroundColor: '#fee',
                  color: '#c33',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ResearchContentSection({ content, onDelete, onRefresh }) {
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [summary, setSummary] = useState("");
  const [tags, setTags] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!title || !body) {
      alert('Please fill in title and body');
      return;
    }

    try {
      setUploading(true);
      await api.createResearchContent(
        title,
        body,
        summary,
        tags ? tags.split(',').map(t => t.trim()) : [],
        [],
        []
      );
      alert('Research content created successfully');
      setShowUploadForm(false);
      setTitle("");
      setBody("");
      setSummary("");
      setTags("");
      onRefresh();
    } catch (err) {
      alert('Error creating content: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <button
        onClick={() => setShowUploadForm(!showUploadForm)}
        style={{
          padding: '10px 16px',
          backgroundColor: 'var(--deep-forest)',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontWeight: 500,
          marginBottom: '20px',
        }}
      >
        {showUploadForm ? 'Cancel' : '+ Create Content'}
      </button>

      {showUploadForm && (
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
          <h3 style={{ marginTop: 0 }}>Create Research Content</h3>
          <form onSubmit={handleUpload}>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: 500 }}>Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                required
              />
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: 500 }}>Content *</label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your research content here..."
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  minHeight: '200px',
                }}
                required
              />
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: 500 }}>Summary</label>
              <input
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: 500 }}>Tags (comma-separated)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </div>
            <button
              type="submit"
              disabled={uploading}
              style={{
                padding: '10px 20px',
                backgroundColor: 'var(--deep-forest)',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: uploading ? 'not-allowed' : 'pointer',
                fontWeight: 500,
              }}
            >
              {uploading ? 'Creating...' : 'Create'}
            </button>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gap: '12px' }}>
        {content.length === 0 ? (
          <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>No research content yet. Create one to get started.</p>
        ) : (
          content.map(c => (
            <div key={c._id} style={{ backgroundColor: 'white', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                  <h4 style={{ margin: 0 }}>{c.title}</h4>
                  <span style={{ backgroundColor: '#e8f4f0', color: 'var(--deep-forest)', padding: '2px 6px', borderRadius: '3px', fontSize: '11px', fontWeight: 500 }}>
                    {c.category}
                  </span>
                </div>
                <p style={{ margin: '4px 0', fontSize: '13px', color: '#666' }}>
                  {c.body.substring(0, 100)}...
                </p>
                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#999' }}>
                  Created {new Date(c.createdAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => onDelete(c._id)}
                style={{
                  padding: '8px 12px',
                  backgroundColor: '#fee',
                  color: '#c33',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  marginLeft: '12px',
                  whiteSpace: 'nowrap',
                }}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function GraphsSection({ graphs, onRefresh }) {
  return (
    <div>
      <div style={{ display: 'grid', gap: '12px' }}>
        {graphs.length === 0 ? (
          <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>
            No graphs yet. Upload a dataset to auto-generate graph suggestions.
          </p>
        ) : (
          graphs.map(g => (
            <div key={g._id} style={{ backgroundColor: 'white', padding: '16px', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 4px 0' }}>{g.title}</h4>
              <p style={{ margin: '4px 0', fontSize: '13px', color: '#666' }}>
                Type: <strong>{g.type}</strong> • X: <strong>{g.xField}</strong> • Y: <strong>{g.yField?.join(', ')}</strong>
              </p>
              {g.datasetId && (
                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#999' }}>
                  Dataset: {typeof g.datasetId === 'object' ? g.datasetId.title : 'Unknown'}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ChangeLogSection({ entries }) {
  return (
    <div>
      <div style={{ display: 'grid', gap: '8px' }}>
        {entries.length === 0 ? (
          <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>No activity yet.</p>
        ) : (
          entries.map(entry => (
            <div key={entry._id} style={{ backgroundColor: 'white', padding: '12px', borderRadius: '6px', fontSize: '13px' }}>
              <p style={{ margin: 0 }}>
                <strong>{entry.actionType}</strong> on {entry.targetType} • {new Date(entry.createdAt).toLocaleString()}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
