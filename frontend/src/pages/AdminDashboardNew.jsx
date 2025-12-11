import { useState, useEffect } from "react";
import { Upload, FileText, BarChart3, Plus, LogOut, FileSpreadsheet, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import styles from "../styles/pages.module.css";
import * as XLSX from "xlsx";
import { ChartFrame } from "../components/ChartFrame";
import api from "../lib/api";

export function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("authors");
  const { logout, user, isAdmin } = useAuth();
  const navigate = useNavigate();

  // Redirect if not admin
  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
    }
  }, [isAdmin, navigate]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className={styles.adminContainer}>
      {/* Sidebar */}
      <aside className={styles.adminSidebar}>
        <div>
          <h2 className={styles.adminTitle}>Admin Panel</h2>
          <p style={{ padding: "0 1.5rem", color: "var(--text-secondary)", marginBottom: "1.5rem", fontSize: "0.875rem", opacity: 0.8 }}>
            Welcome, {user?.username || "Admin"}
          </p>
        </div>

        <nav className={styles.adminNav}>
          <button
            onClick={() => setActiveSection("authors")}
            className={`${styles.adminNavButton} ${activeSection === "authors" ? styles.adminNavButtonActive : ""
              }`}
          >
            <FileText size={20} />
            <span>Manage Authors</span>
          </button>
          <button
            onClick={() => setActiveSection("changelog")}
            className={`${styles.adminNavButton} ${activeSection === "changelog" ? styles.adminNavButtonActive : ""
              }`}
          >
            <BarChart3 size={20} />
            <span>Activity Log</span>
          </button>
          <button
            onClick={() => setActiveSection("upload")}
            className={`${styles.adminNavButton} ${activeSection === "upload" ? styles.adminNavButtonActive : ""
              }`}
          >
            <Upload size={20} />
            <span>Upload Research</span>
          </button>
          <button
            onClick={() => setActiveSection("manage")}
            className={`${styles.adminNavButton} ${activeSection === "manage" ? styles.adminNavButtonActive : ""
              }`}
          >
            <FileSpreadsheet size={20} />
            <span>Manage Studies</span>
          </button>
        </nav>

        <div style={{ padding: "1rem", marginTop: "auto" }}>
          <button onClick={handleLogout} className={styles.logoutButtonFull}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={styles.adminMain}>
        {activeSection === "upload" && <UploadSection />}
        {activeSection === "manage" && <ManageSection />}
        {activeSection === "authors" && <AuthorManagementSection />}
        {activeSection === "changelog" && <ChangeLogSection key={activeSection} />}
      </main>
    </div>
  );
}

function UploadSection() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    authors: "",
    year: new Date().getFullYear().toString(),
    abstract: "",
    category: "genetics",
    tags: "",
    chartJson: "",
    xLabel: "",
    yLabel: "",
  });
  const [parsedChartData, setParsedChartData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");

  // const [showAddCategory, setShowAddCategory] = useState(false); // Removed as per request

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/categories');
      const data = await res.json();
      if (Array.isArray(data)) {
        setCategories(data);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    try {
      const res = await fetch('http://localhost:4000/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: newCategory.trim() }),
      });
      if (res.ok) {
        const category = await res.json();
        setCategories([...categories, category]);
        setFormData({ ...formData, category: category.name });
        setNewCategory("");
        setShowAddCategory(false);
        alert("Category added successfully!");
      } else {
        const err = await res.json();
        alert(err.message || "Failed to add category");
      }
    } catch (error) {
      console.error("Error adding category:", error);
      alert("Error adding category");
    }
  };

  // Update parsedChartData whenever chartJson string changes
  useEffect(() => {
    try {
      if (formData.chartJson) {
        const parsed = JSON.parse(formData.chartJson);
        setParsedChartData(parsed);
      } else {
        setParsedChartData(null);
      }
    } catch (e) {
      // Invalid JSON, ignore for preview until valid
    }
  }, [formData.chartJson]);

  const handleJsonUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const raw = event.target?.result;
        if (!raw) throw new Error("Empty file");

        const parsed = JSON.parse(raw);

        // Handle provided dataset template shape: { dataset: { ... }, columns: [ ... ] }
        if (parsed && typeof parsed === "object" && parsed.dataset) {
          const ds = parsed.dataset || {};
          const cols = Array.isArray(parsed.columns) ? parsed.columns : [];

          const tagsFromColumns = cols
            .map((c) => c && c.column_name)
            .filter(Boolean)
            .join(", ");

          // Preserve existing chart data if already loaded from CSV
          let existingChartData = null;
          let hasExistingChart = false;
          try {
            if (formData.chartJson) {
              const existing = JSON.parse(formData.chartJson);
              existingChartData = existing.chart || existing;
              hasExistingChart = !!(existingChartData && existingChartData.data);
            }
          } catch (e) {
            // ignore parse error
          }

          // VALIDATION: Check if JSON columns match CSV columns
          if (hasExistingChart && existingChartData?.data && Array.isArray(existingChartData.data) && existingChartData.data.length > 0) {
            const csvColumnNames = Object.keys(existingChartData.data[0]);
            const jsonColumnNames = cols.map(c => c.column_name).filter(Boolean);

            // Check if columns match
            const columnsMatch =
              jsonColumnNames.length === csvColumnNames.length &&
              jsonColumnNames.every(col => csvColumnNames.includes(col));

            if (!columnsMatch) {
              const confirmMerge = window.confirm(
                `⚠️ COLUMN MISMATCH WARNING\n\n` +
                `JSON columns: [${jsonColumnNames.join(', ')}]\n` +
                `CSV columns: [${csvColumnNames.join(', ')}]\n\n` +
                `These files may not be related. The column names don't match!\n\n` +
                `Do you want to continue anyway?\n` +
                `- Click OK to use JSON metadata and keep CSV chart data\n` +
                `- Click Cancel to keep everything as is`
              );

              if (!confirmMerge) {
                // User cancelled - don't update anything
                alert("JSON upload cancelled. Existing data preserved.");
                return;
              }
            }
          }

          // Merge: keep chart if exists, otherwise use parsed chart if available
          const mergedJson = {
            dataset: ds,
            columns: cols,
            chart: existingChartData || parsed.chart || {}
          };

          setFormData(prev => ({
            ...prev,
            title: prev.title ||
              (ds.citation && ds.citation.title) ||
              ds.table_name ||
              ds.source_name ||
              "",
            authors: prev.authors ||
              (Array.isArray(ds?.citation?.authors)
                ? ds.citation.authors.join(", ")
                : (ds?.citation?.authors || "")),
            year: prev.year ||
              (ds?.citation?.year && String(ds.citation.year)) ||
              new Date().getFullYear().toString(),
            abstract: prev.abstract || ds.description || "",
            tags: prev.tags || tagsFromColumns,
            chartJson: JSON.stringify(mergedJson, null, 2),
          }));

          e.target.value = "";
          alert("Dataset metadata loaded from JSON and merged with existing data!");
          return;
        }

        // Support different JSON shapes: a single research object, an array,
        // or an object with a nested `research` field.
        let json = parsed;
        if (Array.isArray(parsed)) {
          json = parsed[0] || {};
        } else if (parsed && typeof parsed === "object" && parsed.research) {
          json = parsed.research;
        }

        // Find chart config in common fields: chartData, chartJson, chart, or data-only.
        let chartConfig = json.chartData || json.chartJson || json.chart || null;

        // If backend stored chartJson as a string, parse it first
        if (typeof chartConfig === "string") {
          try {
            chartConfig = JSON.parse(chartConfig);
          } catch {
            // leave as-is if it is not valid JSON
          }
        }

        if (!chartConfig && Array.isArray(json.data)) {
          chartConfig = { type: "line", data: json.data };
        }
        if (Array.isArray(chartConfig)) {
          chartConfig = { type: "line", data: chartConfig };
        }

        setFormData({
          title: json.title || "",
          authors: Array.isArray(json.authors) ? json.authors.join(", ") : json.authors || "",
          year: (json.year && String(json.year)) || new Date().getFullYear().toString(),
          abstract: json.abstract || "",
          category: json.category || "genetics",
          tags: Array.isArray(json.tags) ? json.tags.join(", ") : json.tags || "",
          chartJson: chartConfig ? JSON.stringify(chartConfig, null, 2) : "",
        });

        // Allow selecting the same file again if needed.
        e.target.value = "";
        alert("Research details loaded from JSON!");
      } catch (error) {
        console.error("Error parsing JSON:", error);
        alert("Invalid JSON file.");
      }
    };
    reader.readAsText(file);
  };

  // Helper to ensure category exists backend side if needed
  const ensureCategory = async (categoryName) => {
    // Check if it already exists in our list
    const exists = categories.find(c => c.name.toLowerCase() === categoryName.toLowerCase());
    if (!exists) {
      try {
        const res = await fetch('http://localhost:4000/api/categories', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ name: categoryName }),
        });
        if (res.ok) {
          const newCat = await res.json();
          setCategories(prev => [...prev, newCat]);
        }
      } catch (e) {
        console.error("Failed to auto-create category from JSON", e);
      }
    }
  };

  // New handler for "Upload Chart CSV" specific logic
  const handleChartCsvUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const workbook = XLSX.read(event.target.result, { type: "binary" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        // raw data as objects
        const rawData = XLSX.utils.sheet_to_json(sheet);
        if (!rawData || rawData.length === 0) {
          alert("File appears to be empty.");
          return;
        }

        // Get headers
        const headers = Object.keys(rawData[0]);
        if (headers.length === 0) {
          alert("Could not detect columns.");
          return;
        }

        // generate columns metadata
        const columns = headers.map(header => {
          const sampleVal = rawData[0][header];
          const isNumber = !isNaN(Number(sampleVal)) && sampleVal !== '';
          return {
            column_name: header,
            data_type: isNumber ? "number" : "string",
            description: "",
            unit: null,
            is_processed: false
          };
        });

        // Heuristic: First column is X, others are Y
        const xField = headers[0];
        const yFields = headers.slice(1);

        // Preserve existing dataset and columns metadata if already loaded from JSON
        let existingDataset = null;
        let existingColumns = null;
        let hasExistingMetadata = false;
        try {
          if (formData.chartJson) {
            const existing = JSON.parse(formData.chartJson);
            existingDataset = existing.dataset;
            existingColumns = existing.columns;
            hasExistingMetadata = !!(existingDataset || existingColumns);
          }
        } catch (e) {
          // ignore parse error
        }

        // VALIDATION: Check if CSV columns match JSON columns
        if (hasExistingMetadata && existingColumns && Array.isArray(existingColumns)) {
          const jsonColumnNames = existingColumns.map(c => c.column_name).filter(Boolean);
          const csvColumnNames = headers;

          // Check if columns match
          const columnsMatch =
            jsonColumnNames.length === csvColumnNames.length &&
            jsonColumnNames.every(col => csvColumnNames.includes(col));

          if (!columnsMatch) {
            const confirmMerge = window.confirm(
              `⚠️ COLUMN MISMATCH WARNING\n\n` +
              `CSV columns: [${csvColumnNames.join(', ')}]\n` +
              `JSON columns: [${jsonColumnNames.join(', ')}]\n\n` +
              `These files may not be related. The column names don't match!\n\n` +
              `Do you want to continue anyway?\n` +
              `- Click OK to use CSV columns and replace JSON metadata\n` +
              `- Click Cancel to keep existing JSON metadata`
            );

            if (!confirmMerge) {
              // User cancelled - keep existing metadata, don't update
              alert("CSV upload cancelled. Existing metadata preserved.");
              return;
            } else {
              // User wants to proceed - clear existing metadata and use CSV
              existingDataset = null;
              existingColumns = null;
            }
          }
        }

        // Construct the full JSON template, merging with existing data
        const generatedJson = {
          dataset: existingDataset || {
            table_name: file.name.replace(/\.[^/.]+$/, ""), // remove extension
            source_name: "User Upload",
            source_url: "",
            description: "Uploaded via Admin Dashboard",
            last_updated: new Date().toISOString(),
            raw_data_file: file.name,
            processed_data_file: "",
            citation: {
              authors: "",
              title: "",
              journal: "",
              year: "",
              doi: "",
              url: ""
            }
          },
          columns: existingColumns || columns,
          chart: {
            type: "line", // default type (line, bar, or scatter supported)
            x: xField,
            y: yFields,
            data: rawData
          }
        };

        // For preview compatibility with existing ChartFrame
        // existing logic uses `parsedChartData` which expects { type, data }
        // We ensure our `chart` object fits this or we adapt the preview.
        // The existing effect `parsed = JSON.parse(formData.chartJson)` handles the string.

        setFormData(prev => ({
          ...prev,
          // Pre-fill fields if empty
          title: prev.title || generatedJson.dataset.table_name,
          chartJson: JSON.stringify(generatedJson, null, 2),
          // Auto-fetch axis labels from column names
          xLabel: prev.xLabel || xField,
          yLabel: prev.yLabel || (yFields.length > 0 ? yFields.join(', ') : ''),
        }));

        alert("CSV chart data loaded and merged with existing metadata!");

      } catch (error) {
        console.error("Error parsing data file:", error);
        alert("Error parsing CSV/Excel file: " + error.message);
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleDataUpload = (e) => {
    // Legacy handler - keeping if needed, but UI will direct to new handler
    handleChartCsvUpload(e);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const parsedChart = formData.chartJson && formData.chartJson.trim()
        ? JSON.parse(formData.chartJson)
        : null;

      // Extract chart part if it's our new structure
      const chartPayload = parsedChart?.chart || (parsedChart?.data ? parsedChart : null);

      const payload = {
        title: formData.title.trim(),
        authors: formData.authors
          .split(",")
          .map(a => a.trim())
          .filter(Boolean),
        year: Number(formData.year),
        abstract: formData.abstract.trim(),
        category: formData.category,
        tags: formData.tags
          .split(",")
          .map(t => t.trim())
          .filter(Boolean),
        // Send only chart data (not raw JSON blob)
        chart: chartPayload,
        axisLabels: {
          xLabel: formData.xLabel.trim(),
          yLabel: formData.yLabel.trim(),
        },
      };

      await api.createResearch(payload);
      {
        alert("Research uploaded successfully!");
        setFormData({
          title: "",
          authors: "",
          year: new Date().getFullYear().toString(),
          abstract: "",
          category: "genetics",
          tags: "",
          chartJson: "",
          xLabel: "",
          yLabel: "",
        });
        navigate("/research");
      }
    } catch (error) {
      console.error("Error uploading research:", error);
      alert(`Failed to upload research: ${error.message}`);
    } finally {
      // Ensure category exists if it was from JSON/Text input and not in list
      if (formData.category) {
        await ensureCategory(formData.category);
      }
      setLoading(false);
    }
  };

  return (
    <div>
      <div className={styles.adminHeader}>
        <h1 className={styles.adminPageTitle}>Upload New Research</h1>
        <p className={styles.adminPageSubtitle}>
          Add a new research paper to the Biology in Data database.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
        {/* Left Column: Form */}
        <div>
          {/* File Upload Buttons */}
          <div className={styles.uploadButtonsRow}>
            <label className={styles.fileUploadButton}>
              <FileSpreadsheet size={18} />
              <span>Upload Chart CSV (New)</span>
              <input type="file" accept=".csv, .xlsx, .xls" onChange={handleChartCsvUpload} style={{ display: "none" }} />
            </label>
            <label className={styles.fileUploadButton}>
              <Upload size={18} />
              <span>Load JSON</span>
              <input type="file" accept=".json" onChange={handleJsonUpload} style={{ display: "none" }} />
            </label>
            {/* hidden legacy button if needed, or removed */}
          </div>

          <form onSubmit={handleSubmit} className={styles.adminForm}>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className={styles.formInput}
                placeholder="Enter research paper title"
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Authors *</label>
              <input
                type="text"
                required
                value={formData.authors}
                onChange={(e) => setFormData({ ...formData, authors: e.target.value })}
                className={styles.formInput}
                placeholder="Dr. Jane Smith, Dr. John Doe (comma separated)"
              />
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Year *</label>
                <input
                  type="number"
                  required
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                  className={styles.formInput}
                  placeholder="2024"
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Category *</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className={styles.formInput}
                    placeholder="Enter category"
                  />
                </div>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Abstract *</label>
              <textarea
                required
                value={formData.abstract}
                onChange={(e) => setFormData({ ...formData, abstract: e.target.value })}
                rows={6}
                className={styles.formTextarea}
                placeholder="Enter the research abstract..."
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Tags</label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className={styles.formInput}
                placeholder="CRISPR, gene editing, plant biology (comma separated)"
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Chart Data (JSON)</label>
              <textarea
                value={formData.chartJson}
                onChange={(e) => setFormData({ ...formData, chartJson: e.target.value })}
                rows={6}
                className={styles.formTextarea}
                placeholder='{"type": "line", "data": [...]}'
                style={{ fontFamily: "monospace", fontSize: "0.875rem" }}
              />
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>X-Axis Label</label>
                <input
                  type="text"
                  value={formData.xLabel}
                  onChange={(e) => setFormData({ ...formData, xLabel: e.target.value })}
                  className={styles.formInput}
                  placeholder="Auto-fetched from data (e.g., Year, Time)"
                />
                <small style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem', display: 'block' }}>
                  Leave empty to use column name
                </small>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Y-Axis Label</label>
                <input
                  type="text"
                  value={formData.yLabel}
                  onChange={(e) => setFormData({ ...formData, yLabel: e.target.value })}
                  className={styles.formInput}
                  placeholder="Auto-fetched from data (e.g., Value, Count)"
                />
                <small style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem', display: 'block' }}>
                  Leave empty to use column name
                </small>
              </div>
            </div>

            <div className={styles.formActions}>
              <button type="submit" className={styles.primaryButton} disabled={loading}>
                <Upload size={20} />
                {loading ? "Uploading..." : "Upload Research"}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Preview */}
        <div>
          <h3 className={styles.sectionSubtitle} style={{ marginBottom: "1rem" }}>Chart Preview</h3>
          {parsedChartData ? (
            <ChartFrame
              data={parsedChartData.chart ? parsedChartData.chart.data : parsedChartData.data}
              type={parsedChartData.chart ? parsedChartData.chart.type : (parsedChartData.type || "line")}
              title={formData.title || "Chart Preview"}
              xLabel={formData.xLabel}
              yLabel={formData.yLabel}
            />
          ) : (
            <div style={{
              background: "white",
              borderRadius: "0.75rem",
              border: "2px solid #E0E0E0",
              padding: "2rem",
              minHeight: "400px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--text-muted)",
              gap: "1rem"
            }}>
              <BarChart3 size={48} style={{ opacity: 0.2 }} />
              <p>Enter valid chart JSON or upload a data file to see a preview.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ManageSection() {
  const [researchList, setResearchList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [authorPassword, setAuthorPassword] = useState("");
  const [creatingAuthor, setCreatingAuthor] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.listResearch();
        setResearchList(data);
      } catch (err) {
        console.error("Error fetching research:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleCreateAuthor = async () => {
    if (!authorName.trim() || !authorEmail.trim() || !authorPassword) {
      alert('Please provide name, email and password for the author');
      return;
    }
    setCreatingAuthor(true);
    try {
      await api.createAuthor(authorName.trim(), authorEmail.trim(), authorPassword);
      alert('Author created successfully');
      setAuthorName(''); setAuthorEmail(''); setAuthorPassword('');
    } catch (err) {
      console.error('Error creating author:', err);
      alert(err.message || 'Failed to create author');
    } finally {
      setCreatingAuthor(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this research?")) return;

    try {
      await api.deleteResearch(id);
      setResearchList(researchList.filter(r => r._id !== id));
    } catch (err) {
      console.error("Error deleting research:", err);
      alert("Failed to delete research");
    }
  };

  return (
    <div>
      <div className={styles.adminHeader} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: '1rem' }}>
        <div>
          <h1 className={styles.adminPageTitle}>Manage Studies</h1>
          <p className={styles.adminPageSubtitle}>
            View, edit, or remove research papers from the database.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <input type="text" placeholder="Author name" value={authorName} onChange={e => setAuthorName(e.target.value)} className={styles.formInput} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <input type="email" placeholder="Author email" value={authorEmail} onChange={e => setAuthorEmail(e.target.value)} className={styles.formInput} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <input type="password" placeholder="Password" value={authorPassword} onChange={e => setAuthorPassword(e.target.value)} className={styles.formInput} />
          </div>
          <div>
            <button onClick={handleCreateAuthor} className={styles.primaryButton} disabled={creatingAuthor}>
              {creatingAuthor ? 'Creating...' : 'Create Author'}
            </button>
          </div>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.adminTable}>
          <thead>
            <tr>
              <th className={styles.adminTh}>Title</th>
              <th className={styles.adminTh}>Category</th>
              <th className={styles.adminTh}>Year</th>
              <th className={styles.adminTh}>Authors</th>
              <th className={styles.adminTh}>Uploaded By</th>
              <th className={styles.adminTh} style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr className={styles.adminTr}><td colSpan="6" className={styles.adminTd} style={{ textAlign: "center" }}>Loading...</td></tr>
            ) : researchList.length === 0 ? (
              <tr className={styles.adminTr}><td colSpan="6" className={styles.adminTd} style={{ textAlign: "center" }}>No research found.</td></tr>
            ) : (
              researchList.map((research) => (
                <tr key={research._id} className={styles.adminTr}>
                  <td className={styles.adminTd} style={{ fontWeight: 500 }}>
                    {research.title}
                  </td>
                  <td className={styles.adminTd}>
                    <span className={styles.categoryTag} style={{
                      background: (research.category && research.category.toLowerCase() === "genetics") ? "#E8F5E9" : "#E3F2FD",
                      color: (research.category && research.category.toLowerCase() === "genetics") ? "#2E7D32" : "#1565C0"
                    }}>
                      {research.category || '-'}
                    </span>
                  </td>
                  <td className={styles.adminTd} style={{ color: "var(--text-secondary)" }}>{research.year || '-'}</td>
                  <td className={styles.adminTd} style={{ color: "var(--text-secondary)", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {(research.authors || []).join(", ")}
                  </td>
                  <td className={styles.adminTd}>
                    {research.user ? (research.user.email || research.user.username) : '-'}
                  </td>
                  <td className={styles.adminTd} style={{ textAlign: "right" }}>
                    <button
                      onClick={() => handleDelete(research._id)}
                      className={styles.deleteButton}
                      title="Delete Research"
                    >
                      <LogOut size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AuthorManagementSection() {
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [authorPassword, setAuthorPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [creatingAuthor, setCreatingAuthor] = useState(false);

  useEffect(() => {
    fetchAuthors();
  }, []);

  const fetchAuthors = async () => {
    try {
      setLoading(true);
      const data = await api.listAuthors();
      setAuthors(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching authors:', err);
      setAuthors([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAuthor = async () => {
    if (!authorName.trim() || !authorEmail.trim() || !authorPassword) {
      alert('Please provide name, email and password for the author');
      return;
    }
    setCreatingAuthor(true);
    try {
      await api.createAuthor(authorName.trim(), authorEmail.trim(), authorPassword);
      alert('Author created successfully');
      setAuthorName('');
      setAuthorEmail('');
      setAuthorPassword('');
      fetchAuthors();
    } catch (err) {
      console.error('Error creating author:', err);
      alert(err.body?.message || 'Failed to create author');
    } finally {
      setCreatingAuthor(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      await api.updateAuthorStatus(id, newStatus);
      fetchAuthors();
    } catch (err) {
      alert('Error updating author status: ' + err.message);
    }
  };

  const handleResetPassword = async (id) => {
    const newPassword = prompt('Enter new password:');
    if (!newPassword) return;
    try {
      await api.resetAuthorPassword(id, newPassword);
      alert('Password reset successfully');
    } catch (err) {
      alert('Error resetting password: ' + err.message);
    }
  };

  return (
    <div>
      <div className={styles.adminHeader}>
        <div>
          <h1 className={styles.adminPageTitle}>Manage Authors</h1>
          <p className={styles.adminPageSubtitle}>
            Create, manage, and deactivate author accounts.
          </p>
        </div>
      </div>

      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
        <h3 style={{ marginTop: 0 }}>Create New Author</h3>
        <div style={{ display: 'grid', gap: '10px', gridTemplateColumns: 'auto auto auto auto 1fr' }}>
          <input
            type="text"
            placeholder="Name"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className={styles.formInput}
            style={{ minWidth: '150px' }}
          />
          <input
            type="email"
            placeholder="Email"
            value={authorEmail}
            onChange={(e) => setAuthorEmail(e.target.value)}
            className={styles.formInput}
            style={{ minWidth: '200px' }}
          />
          <div style={{ position: 'relative', minWidth: '150px' }}>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={authorPassword}
              onChange={(e) => setAuthorPassword(e.target.value)}
              className={styles.formInput}
              style={{ paddingRight: '40px' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '8px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
                color: 'var(--text-muted)',
              }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <button
            onClick={handleCreateAuthor}
            disabled={creatingAuthor}
            className={styles.primaryButton}
          >
            {creatingAuthor ? 'Creating...' : 'Create'}
          </button>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.adminTable}>
          <thead>
            <tr>
              <th className={styles.adminTh}>Name</th>
              <th className={styles.adminTh}>Email</th>
              <th className={styles.adminTh}>Status</th>
              <th className={styles.adminTh}>Created</th>
              <th className={styles.adminTh} style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr className={styles.adminTr}><td colSpan="5" className={styles.adminTd} style={{ textAlign: "center" }}>Loading...</td></tr>
            ) : authors.length === 0 ? (
              <tr className={styles.adminTr}><td colSpan="5" className={styles.adminTd} style={{ textAlign: "center" }}>No authors found.</td></tr>
            ) : (
              authors.map((author) => (
                <tr key={author._id} className={styles.adminTr}>
                  <td className={styles.adminTd}>{author.username}</td>
                  <td className={styles.adminTd}>{author.email}</td>
                  <td className={styles.adminTd}>
                    <span style={{
                      display: 'inline-block',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 500,
                      backgroundColor: author.status === 'active' ? '#e8f5e9' : '#ffebee',
                      color: author.status === 'active' ? '#2e7d32' : '#c62828',
                    }}>
                      {author.status || 'active'}
                    </span>
                  </td>
                  <td className={styles.adminTd}>{new Date(author.createdAt).toLocaleDateString()}</td>
                  <td className={styles.adminTd} style={{ textAlign: "right" }}>
                    <button
                      onClick={() => handleToggleStatus(author._id, author.status)}
                      style={{
                        padding: '6px 12px',
                        marginRight: '8px',
                        backgroundColor: author.status === 'active' ? '#ffebee' : '#e8f5e9',
                        color: author.status === 'active' ? '#c62828' : '#2e7d32',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 500,
                      }}
                    >
                      {author.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      onClick={() => handleResetPassword(author._id)}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#e3f2fd',
                        color: '#1565c0',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 500,
                      }}
                    >
                      Reset Pass
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ChangeLogSection() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authorFilter, setAuthorFilter] = useState("");
  const [actionTypeFilter, setActionTypeFilter] = useState("");
  const [targetTypeFilter, setTargetTypeFilter] = useState("");
  const [authors, setAuthors] = useState([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchAuthors();
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [authorFilter, actionTypeFilter, page]);

  const fetchAuthors = async () => {
    try {
      const data = await api.listAuthors();
      console.log('Fetched authors for filter:', data);
      setAuthors(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching authors:', err);
    }
  };

  const fetchLogs = async () => {
    try {
      setLoading(true);
      console.log('Fetching activity logs with filters:', { authorFilter, actionTypeFilter, page });
      const data = await api.listAuthorActivityLogs(authorFilter || undefined, undefined, undefined, actionTypeFilter || undefined, page, 50);
      console.log('Activity logs response:', data);
      setLogs(data?.entries || []);
    } catch (err) {
      console.error('Error fetching activity logs:', err);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };



  return (
    <div>
      <div className={styles.adminHeader}>
        <div>
          <h1 className={styles.adminPageTitle}>Activity Log</h1>
          <p className={styles.adminPageSubtitle}>
            View all author activities and changes.
          </p>
        </div>
      </div>

      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px', fontWeight: 500 }}>Filter by Author</label>
          <select
            value={authorFilter}
            onChange={(e) => { setAuthorFilter(e.target.value); setPage(1); }}
            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          >
            <option value="">All Authors</option>
            {authors.map(a => (
              <option key={a._id} value={a._id}>{a.username}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px', fontWeight: 500 }}>Filter by Action</label>
          <select
            value={actionTypeFilter}
            onChange={(e) => { setActionTypeFilter(e.target.value); setPage(1); }}
            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          >
            <option value="">All Actions</option>
            <option value="LOGIN">Login</option>
            <option value="CREATE_DATASET">Create Dataset</option>
            <option value="UPDATE_DATASET">Update Dataset</option>
            <option value="DELETE_DATASET">Delete Dataset</option>
            <option value="CREATE_CONTENT">Create Content</option>
            <option value="UPDATE_CONTENT">Update Content</option>
            <option value="DELETE_CONTENT">Delete Content</option>
            <option value="CREATE_GRAPH">Create Graph</option>
            <option value="UPDATE_GRAPH">Update Graph</option>
            <option value="DELETE_GRAPH">Delete Graph</option>
          </select>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.adminTable}>
          <thead>
            <tr>
              <th className={styles.adminTh}>Author</th>
              <th className={styles.adminTh}>Action</th>
              <th className={styles.adminTh}>Target Type</th>
              <th className={styles.adminTh}>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr className={styles.adminTr}><td colSpan="4" className={styles.adminTd} style={{ textAlign: "center" }}>Loading...</td></tr>
            ) : logs.length === 0 ? (
              <tr className={styles.adminTr}><td colSpan="4" className={styles.adminTd} style={{ textAlign: "center" }}>No activity found.</td></tr>
            ) : (
              logs.map((log) => (
                <tr key={log._id} className={styles.adminTr}>
                  <td className={styles.adminTd}>
                    {log.authorName || (typeof log.authorId === 'object' ? log.authorId.username : 'Unknown')}
                  </td>
                  <td className={styles.adminTd}>
                    <span style={{ fontSize: '12px', fontWeight: 500 }}>{log.action || log.actionType}</span>
                  </td>
                  <td className={styles.adminTd}>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 6px',
                      borderRadius: '3px',
                      fontSize: '11px',
                      backgroundColor: '#e8f4f0',
                      color: 'var(--deep-forest)',
                    }}>
                      {log.targetType}
                    </span>
                  </td>
                  <td className={styles.adminTd}>{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
