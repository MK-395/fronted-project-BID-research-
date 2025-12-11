import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Download, Maximize2, X } from "lucide-react";
import { LineChart, Line, BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export function ChartFrame({ data, type = "line", title, xKey = "x", yKey = "y", yKey2, xLabel, yLabel }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  // local selection so user can change chart type at runtime
  const [selectedType, setSelectedType] = useState(type);

  // keep local selection in sync if caller changes `type` prop
  useEffect(() => setSelectedType(type), [type]);

  const renderChart = () => {
    if (!data || data.length === 0) {
      return (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          minHeight: '300px',
          color: '#5a6c7d'
        }}>
          No data available
        </div>
      );
    }

    const commonProps = {
      data,
      margin: { top: 20, right: 30, left: 20, bottom: 20 },
    };

    switch (selectedType) {
      case "bar":
        return (
          <ResponsiveContainer width="100%" height="100%" minHeight={300}>
            <BarChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis
                dataKey={Object.keys(data[0])[0]}
                stroke="#5a6c7d"
                style={{ fontSize: '14px' }}
                label={{ value: xLabel || Object.keys(data[0])[0], position: 'insideBottom', offset: -5, style: { fontSize: '14px', fontWeight: 600, fill: '#2c3e50' } }}
              />
              <YAxis
                stroke="#5a6c7d"
                style={{ fontSize: '14px' }}
                label={{ value: yLabel || Object.keys(data[0])[1], angle: -90, position: 'insideLeft', style: { fontSize: '14px', fontWeight: 600, fill: '#2c3e50', textAnchor: 'middle' } }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "2px solid #66BB6A",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                }}
              />
              <Bar dataKey={Object.keys(data[0])[1]} fill="#66BB6A" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      case "scatter":
        return (
          <ResponsiveContainer width="100%" height="100%" minHeight={300}>
            <ScatterChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis
                dataKey={Object.keys(data[0])[0]}
                stroke="#5a6c7d"
                style={{ fontSize: '14px' }}
                label={{ value: xLabel || Object.keys(data[0])[0], position: 'insideBottom', offset: -5, style: { fontSize: '14px', fontWeight: 600, fill: '#2c3e50' } }}
              />
              <YAxis
                dataKey={Object.keys(data[0])[1]}
                stroke="#5a6c7d"
                style={{ fontSize: '14px' }}
                label={{ value: yLabel || Object.keys(data[0])[1], angle: -90, position: 'insideLeft', style: { fontSize: '14px', fontWeight: 600, fill: '#2c3e50', textAnchor: 'middle' } }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "2px solid #66BB6A",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                }}
              />
              <Scatter name="Data Points" data={data} fill="#66BB6A" />
            </ScatterChart>
          </ResponsiveContainer>
        );

      case "line":
      default:
        const keys = Object.keys(data[0]);
        const dataKey1 = keys[1];
        const dataKey2 = keys[2];

        return (
          <ResponsiveContainer width="100%" height="100%" minHeight={300}>
            <LineChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis
                dataKey={keys[0]}
                stroke="#5a6c7d"
                style={{ fontSize: '14px' }}
                label={{ value: xLabel || keys[0], position: 'insideBottom', offset: -5, style: { fontSize: '14px', fontWeight: 600, fill: '#2c3e50' } }}
              />
              <YAxis
                stroke="#5a6c7d"
                style={{ fontSize: '14px' }}
                label={{ value: yLabel || (dataKey1 || 'Value'), angle: -90, position: 'insideLeft', style: { fontSize: '14px', fontWeight: 600, fill: '#2c3e50', textAnchor: 'middle' } }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "2px solid #66BB6A",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                }}
              />
              <Line type="monotone" dataKey={dataKey1} stroke="#66BB6A" strokeWidth={3} dot={{ fill: "#66BB6A", r: 5 }} />
              {dataKey2 && <Line type="monotone" dataKey={dataKey2} stroke="#2E7D32" strokeWidth={3} dot={{ fill: "#2E7D32", r: 5 }} />}
            </LineChart>
          </ResponsiveContainer>
        );
    }
  };

  const chartRef = useRef(null);
  const captureRef = useRef(null);

  useEffect(() => {
    if (!isFullscreen) return;

    // lock background scroll and setup keyboard handler for Escape
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };

    window.addEventListener("keydown", onKey);

    // focus the modal content for keyboard users
    setTimeout(() => chartRef.current?.focus(), 0);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isFullscreen]);

  const chartContent = (
    <div
      className={isFullscreen ? "bg-white rounded-xl p-6 shadow-2xl flex flex-col" : "bg-white rounded-xl transition-all"}
      style={
        isFullscreen
          ? { width: '90vw', height: '90vh', maxHeight: '90vh' }
          : {
            width: '100%',
            border: '2px solid #C8E6C9',
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
            background: '#ffffff',
            padding: '24px',
          }
      }
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
          flexShrink: 0,
          paddingBottom: '24px',
          marginBottom: '20px',
          borderBottom: '2px solid #E8E8E8'
        }}
      >
        {/* Title Section */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          {/* decorative accent */}
          <div style={{ width: 5, height: 48, background: 'linear-gradient(180deg,var(--deep-forest,#2E7D32),var(--forest-dark,#1B5E20))', borderRadius: 4, flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 className="text-[#2c3e50]" style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              lineHeight: 1.3,
              marginBottom: 6,
              wordBreak: 'break-word'
            }}>
              {title}
            </h3>
            <p className="text-sm text-[#5a6c7d]" style={{ margin: 0 }}>Interactive data visualization</p>
          </div>
        </div>

        {/* Controls Section */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          paddingTop: '20px',
          borderTop: '1px solid #EFEFEF'
        }}>
          {/* Chart Type Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <label htmlFor="chart-type-select" style={{
              fontSize: 14,
              fontWeight: 500,
              color: '#5a6c7d',
              whiteSpace: 'nowrap'
            }}>
              Chart type:
            </label>
            <select
              id="chart-type-select"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              style={{
                height: 38,
                borderRadius: 8,
                padding: '8px 12px',
                border: '1.5px solid #e0e0e0',
                background: '#fff',
                color: '#2c3e50',
                fontSize: 14,
                fontWeight: 500,
                cursor: 'pointer',
                minWidth: '120px',
                transition: 'all 0.2s ease',
              }}
              onMouseOver={(e) => e.target.style.borderColor = '#66BB6A'}
              onMouseOut={(e) => e.target.style.borderColor = '#e0e0e0'}
              aria-label="Select chart type"
            >
              <option value="line">Line Chart</option>
              <option value="bar">Bar Chart</option>
              <option value="scatter">Scatter Plot</option>
            </select>
          </div>

          {/* Fullscreen Button */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            style={{
              height: 38,
              padding: '0 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: '#F1F8F4',
              border: '1.5px solid #C8E6C9',
              borderRadius: 8,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontSize: 14,
              fontWeight: 500,
              color: '#2E7D32',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = '#E8F5E9';
              e.currentTarget.style.borderColor = '#66BB6A';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = '#F1F8F4';
              e.currentTarget.style.borderColor = '#C8E6C9';
            }}
            title={isFullscreen ? "Exit fullscreen" : "View fullscreen"}
          >
            {isFullscreen ? (
              <>
                <X className="w-4 h-4" />
                <span>Exit</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4" />
                <span>Fullscreen</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Chart */}
      <div
        ref={captureRef}
        style={{
          width: '100%',
          height: isFullscreen ? 'calc(90vh - 240px)' : '420px',
          minHeight: isFullscreen ? '400px' : '320px',
          flex: isFullscreen ? '1 1 auto' : 'none',
          position: 'relative',
          marginBottom: '24px',
          padding: '20px',
          border: '1px solid #E8E8E8',
          borderRadius: '12px',
          background: '#FAFAFA'
        }}
      >
        {renderChart()}
      </div>

      {/* Download Buttons */}
      <div
        style={{
          flexShrink: 0,
          display: 'flex',
          gap: '12px',
          paddingTop: '24px',
          borderTop: '2px solid #E8E8E8',
          justifyContent: 'flex-start',
        }}
      >
        <button
          onClick={() => {
            // Download data as CSV
            if (!data || data.length === 0) {
              alert('No data to download');
              return;
            }

            const headers = Object.keys(data[0]);
            const csvContent = [
              headers.join(','),
              ...data.map(row => headers.map(h => JSON.stringify(row[h] ?? '')).join(','))
            ].join('\n');

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `${title.replace(/[^a-z0-9]/gi, '_')}_data.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }}
          style={{
            backgroundColor: '#2E7D32',
            color: '#ffffff',
            border: 'none',
            lineHeight: 1,
            height: 42,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            paddingLeft: 20,
            paddingRight: 20,
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = '#1B5E20';
            e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = '#2E7D32';
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
          }}
          aria-label="Download data"
        >
          <Download className="w-4 h-4" />
          <span>Download Data</span>
        </button>
        <button
          onClick={() => {
            // Download chart as image using html2canvas
            const chartElement = captureRef.current;
            if (!chartElement) {
              alert('Chart not found');
              return;
            }

            // Import html2canvas dynamically
            import('html2canvas').then(({ default: html2canvas }) => {
              html2canvas(chartElement, {
                backgroundColor: '#ffffff',
                scale: 2
              }).then(canvas => {
                const link = document.createElement('a');
                link.download = `${title.replace(/[^a-z0-9]/gi, '_')}_chart.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();
              });
            }).catch(() => {
              alert('Unable to download chart. Please try again.');
            });
          }}
          style={{
            backgroundColor: '#2E7D32',
            color: '#ffffff',
            border: 'none',
            lineHeight: 1,
            height: 42,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            paddingLeft: 20,
            paddingRight: 20,
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = '#1B5E20';
            e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = '#2E7D32';
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
          }}
          aria-label="Download figure"
        >
          <Download className="w-4 h-4" />
          <span>Download Figure</span>
        </button>
      </div>
    </div>
  );

  if (isFullscreen) {
    return createPortal(
      <div
        className="fixed inset-0 z-50 bg-black bg-opacity-75 flex items-center justify-center p-8"
        role="dialog"
        aria-modal="true"
        onClick={(e) => {
          // if user clicked on the overlay (not the inner chart), close
          if (e.target === e.currentTarget) setIsFullscreen(false);
        }}
      >
        <div tabIndex={-1} ref={chartRef}>
          {chartContent}
        </div>
      </div>,
      document.body,
    );
  }

  return chartContent;
}
