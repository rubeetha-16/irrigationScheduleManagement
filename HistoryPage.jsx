import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { getHistoryLogs, createHistoryLog, getHistoryStats } from '../services/historyService';
import { getLands } from '../services/landService';
import { getCrops } from '../services/cropService';
import { History as HistoryIcon, Plus, Droplets, Clock, CheckCircle2 } from 'lucide-react';

export const HistoryPage = () => {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [lands, setLands] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    landId: '',
    cropId: '',
    actualDurationMinutes: 45,
    actualWaterVolumeLiters: 5000,
    remarks: '',
  });

  const loadAll = async () => {
    try {
      setLoading(true);
      const [logRes, statRes, landRes, cropRes] = await Promise.all([
        getHistoryLogs(),
        getHistoryStats(),
        getLands(),
        getCrops(),
      ]);
      if (logRes.success) setLogs(logRes.data);
      if (statRes.success) setStats(statRes.data);
      if (landRes.success) setLands(landRes.data);
      if (cropRes.success) setCrops(cropRes.data);
    } catch (err) {
      console.error('[HistoryPage] Error loading logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createHistoryLog(form);
      setIsModalOpen(false);
      loadAll();
    } catch (err) {
      alert('Failed to log execution: ' + err.message);
    }
  };

  return (
    <Layout title="Irrigation Execution History & Audit Logs">
      {/* Historical Summary Stats */}
      <div className="grid-3" style={{ marginBottom: '24px' }}>
        <Card mint>
          <div className="stat-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Total Runs Executed</div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: '4px' }}>
                {stats?.totalExecutions || 0}
              </div>
            </div>
            <div className="stat-icon">
              <CheckCircle2 size={24} />
            </div>
          </div>
        </Card>

        <Card mint>
          <div className="stat-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Total Delivered Water</div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-primary-hover)', marginTop: '4px' }}>
                {(stats?.totalWaterLiters || 0).toLocaleString()} L
              </div>
            </div>
            <div className="stat-icon" style={{ background: '#F3E8FF', color: '#9333EA' }}>
              <Droplets size={24} />
            </div>
          </div>
        </Card>

        <Card mint>
          <div className="stat-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Avg Session Duration</div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: '4px' }}>
                {Math.round(stats?.avgSessionDuration || 0)} Mins
              </div>
            </div>
            <div className="stat-icon" style={{ background: '#EFF6FF', color: '#2563EB' }}>
              <Clock size={24} />
            </div>
          </div>
        </Card>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Executed Session Logs</h3>
        <Button onClick={() => setIsModalOpen(true)} disabled={lands.length === 0 || crops.length === 0}>
          <Plus size={18} /> Log Completed Session
        </Button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading history logs...</div>
      ) : logs.length === 0 ? (
        <div className="ag-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
          No historical execution records found.
        </div>
      ) : (
        <div className="ag-table-container">
          <table className="ag-table">
            <thead>
              <tr>
                <th>Execution Time</th>
                <th>Land Parcel</th>
                <th>Crop</th>
                <th>Duration</th>
                <th>Water Delivered</th>
                <th>Execution Method</th>
                <th>Status</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id}>
                  <td style={{ fontWeight: 600, color: 'var(--color-text-dark)' }}>
                    {new Date(log.executedAt).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td style={{ fontWeight: 600 }}>{log.landId?.name || 'Land'}</td>
                  <td style={{ color: 'var(--color-primary-hover)', fontWeight: 600 }}>{log.cropId?.name || 'Crop'}</td>
                  <td>{log.actualDurationMinutes} mins</td>
                  <td style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{log.actualWaterVolumeLiters.toLocaleString()} L</td>
                  <td style={{ textTransform: 'capitalize' }}>{log.executionMethod}</td>
                  <td><Badge status={log.status}>{log.status}</Badge></td>
                  <td style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{log.remarks || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Log Irrigation Execution">
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Land Parcel</label>
              <select
                className="form-select"
                value={form.landId}
                onChange={(e) => setForm({ ...form, landId: e.target.value })}
                required
              >
                <option value="">Select Land</option>
                {lands.map((l) => (
                  <option key={l._id} value={l._id}>{l.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Crop</label>
              <select
                className="form-select"
                value={form.cropId}
                onChange={(e) => setForm({ ...form, cropId: e.target.value })}
                required
              >
                <option value="">Select Crop</option>
                {crops.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Actual Duration (Minutes)</label>
              <input
                type="number"
                className="form-input"
                value={form.actualDurationMinutes}
                onChange={(e) => setForm({ ...form, actualDurationMinutes: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Actual Water Volume (Liters)</label>
              <input
                type="number"
                className="form-input"
                value={form.actualWaterVolumeLiters}
                onChange={(e) => setForm({ ...form, actualWaterVolumeLiters: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Remarks / Field Notes</label>
            <textarea
              className="form-textarea"
              rows={2}
              value={form.remarks}
              onChange={(e) => setForm({ ...form, remarks: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Log</Button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
};
