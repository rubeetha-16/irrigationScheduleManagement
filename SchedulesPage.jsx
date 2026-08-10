import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { getSchedules, createManualSchedule, generateAutoSchedules, updateScheduleStatus, deleteSchedule } from '../services/scheduleService';
import { getLands } from '../services/landService';
import { getCrops } from '../services/cropService';
import { CalendarDays, Cpu, Plus, CheckCircle2, XCircle, Trash2, SlidersHorizontal } from 'lucide-react';

export const SchedulesPage = () => {
  const [schedules, setSchedules] = useState([]);
  const [lands, setLands] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isAutoModalOpen, setIsAutoModalOpen] = useState(false);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);

  // Auto generator form state (INTERNAL DB DATA ONLY)
  const [autoForm, setAutoForm] = useState({
    landId: '',
    cropId: '',
    daysAhead: 14,
  });

  // Manual form state
  const [manualForm, setManualForm] = useState({
    landId: '',
    cropId: '',
    scheduledDate: new Date().toISOString().split('T')[0],
    startTime: '06:00 AM',
    durationMinutes: 45,
    waterVolumeLiters: 5000,
    notes: '',
  });

  const loadAll = async () => {
    try {
      setLoading(true);
      const [schedRes, landRes, cropRes] = await Promise.all([
        getSchedules(),
        getLands(),
        getCrops(),
      ]);
      if (schedRes.success) setSchedules(schedRes.data);
      if (landRes.success) setLands(landRes.data);
      if (cropRes.success) setCrops(cropRes.data);
    } catch (err) {
      console.error('[SchedulesPage] Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleOpenAutoModal = () => {
    if (lands.length > 0) {
      const selectedLandId = lands[0]._id;
      const matchingCrops = crops.filter((c) => (c.landId?._id || c.landId) === selectedLandId);
      setAutoForm({
        landId: selectedLandId,
        cropId: matchingCrops.length > 0 ? matchingCrops[0]._id : '',
        daysAhead: 14,
      });
    }
    setIsAutoModalOpen(true);
  };

  const handleGenerateAuto = async (e) => {
    e.preventDefault();
    try {
      const res = await generateAutoSchedules(autoForm);
      if (res.success) {
        alert(res.message);
        setIsAutoModalOpen(false);
        loadAll();
      }
    } catch (err) {
      alert('Failed to generate auto schedule: ' + err.message);
    }
  };

  const handleCreateManual = async (e) => {
    e.preventDefault();
    try {
      await createManualSchedule(manualForm);
      setIsManualModalOpen(false);
      loadAll();
    } catch (err) {
      alert('Failed to create manual schedule: ' + err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateScheduleStatus(id, { status });
      loadAll();
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this scheduled irrigation entry?')) {
      try {
        await deleteSchedule(id);
        loadAll();
      } catch (err) {
        alert('Error deleting schedule: ' + err.message);
      }
    }
  };

  return (
    <Layout title="Irrigation Schedule Management">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Irrigation Schedules</h2>
          <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Automated & manual water delivery plans</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Button variant="secondary" onClick={handleOpenAutoModal} disabled={lands.length === 0 || crops.length === 0}>
            <Cpu size={18} /> Auto-Generate Schedule
          </Button>
          <Button onClick={() => setIsManualModalOpen(true)} disabled={lands.length === 0 || crops.length === 0}>
            <Plus size={18} /> Add Manual Entry
          </Button>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading irrigation schedules...</div>
      ) : schedules.length === 0 ? (
        <div className="ag-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
          No irrigation schedules present. Click "Auto-Generate Schedule" to compute optimal runs using soil, crop, and growth stage factors.
        </div>
      ) : (
        <div className="ag-table-container">
          <table className="ag-table">
            <thead>
              <tr>
                <th>Scheduled Date</th>
                <th>Land Parcel</th>
                <th>Crop & Stage</th>
                <th>Start Time</th>
                <th>Duration</th>
                <th>Water Volume</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((item) => (
                <tr key={item._id}>
                  <td style={{ fontWeight: 600, color: 'var(--color-text-dark)' }}>
                    {new Date(item.scheduledDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{item.landId?.name || 'Land'}</div>
                    <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>
                      {item.landId?.soilType} soil • {item.landId?.irrigationMethod}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--color-primary-hover)' }}>{item.cropId?.name || 'Crop'}</div>
                    <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>
                      {item.cropId?.growthStage?.replace('_', ' ')}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{item.startTime}</td>
                  <td>{item.durationMinutes} mins</td>
                  <td style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{item.waterVolumeLiters.toLocaleString()} L</td>
                  <td>
                    <span style={{ fontSize: '11px', background: item.generationType === 'auto' ? 'var(--color-card-mint)' : 'var(--color-bg-subtle)', color: item.generationType === 'auto' ? 'var(--color-primary-hover)' : 'var(--color-text-muted)', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                      {item.generationType.toUpperCase()}
                    </span>
                  </td>
                  <td><Badge status={item.status}>{item.status}</Badge></td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {item.status === 'scheduled' && (
                        <>
                          <button
                            title="Mark Completed"
                            onClick={() => handleStatusChange(item._id, 'completed')}
                            style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--color-primary)' }}
                          >
                            <CheckCircle2 size={18} />
                          </button>
                          <button
                            title="Mark Skipped"
                            onClick={() => handleStatusChange(item._id, 'skipped')}
                            style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#D97706' }}
                          >
                            <XCircle size={18} />
                          </button>
                        </>
                      )}
                      <button
                        title="Delete Schedule"
                        onClick={() => handleDelete(item._id)}
                        style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#DC2626' }}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Auto Generation Modal (100% INTERNAL DB DATA) */}
      <Modal isOpen={isAutoModalOpen} onClose={() => setIsAutoModalOpen(false)} title="⚡ Automatic Irrigation Schedule Generator">
        <div style={{ background: 'var(--color-card-mint)', padding: '12px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-card-mint-border)', marginBottom: '16px', fontSize: '12px', color: 'var(--color-primary-hover)' }}>
          🌱 Computes optimal session volume and duration using internal soil retention factors, land acreage, crop growth stage multiplier, and irrigation delivery efficiency.
        </div>

        <form onSubmit={handleGenerateAuto}>
          <div className="form-group">
            <label className="form-label">Select Land Parcel</label>
            <select
              className="form-select"
              value={autoForm.landId}
              onChange={(e) => {
                const lId = e.target.value;
                const matchCrops = crops.filter((c) => (c.landId?._id || c.landId) === lId);
                setAutoForm({
                  ...autoForm,
                  landId: lId,
                  cropId: matchCrops.length > 0 ? matchCrops[0]._id : '',
                });
              }}
              required
            >
              {lands.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.name} ({l.area} {l.areaUnit} - {l.soilType} soil - {l.irrigationMethod} method)
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Select Active Crop</label>
            <select
              className="form-select"
              value={autoForm.cropId}
              onChange={(e) => setAutoForm({ ...autoForm, cropId: e.target.value })}
              required
            >
              {crops
                .filter((c) => (c.landId?._id || c.landId) === autoForm.landId)
                .map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} (Stage: {c.growthStage}, Interval: every {c.irrigationIntervalDays} days)
                  </option>
                ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Generation Window (Days Ahead)</label>
            <select
              className="form-select"
              value={autoForm.daysAhead}
              onChange={(e) => setAutoForm({ ...autoForm, daysAhead: e.target.value })}
            >
              <option value={7}>Next 7 Days</option>
              <option value={14}>Next 14 Days (2 Weeks)</option>
              <option value={30}>Next 30 Days (1 Month)</option>
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <Button variant="outline" onClick={() => setIsAutoModalOpen(false)}>Cancel</Button>
            <Button type="submit">
              <Cpu size={16} /> Generate Schedules
            </Button>
          </div>
        </form>
      </Modal>

      {/* Manual Creation Modal */}
      <Modal isOpen={isManualModalOpen} onClose={() => setIsManualModalOpen(false)} title="Add Manual Irrigation Entry">
        <form onSubmit={handleCreateManual}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Land Parcel</label>
              <select
                className="form-select"
                value={manualForm.landId}
                onChange={(e) => setManualForm({ ...manualForm, landId: e.target.value })}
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
                value={manualForm.cropId}
                onChange={(e) => setManualForm({ ...manualForm, cropId: e.target.value })}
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
              <label className="form-label">Date</label>
              <input
                type="date"
                className="form-input"
                value={manualForm.scheduledDate}
                onChange={(e) => setManualForm({ ...manualForm, scheduledDate: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Start Time</label>
              <input
                type="text"
                className="form-input"
                placeholder="06:00 AM"
                value={manualForm.startTime}
                onChange={(e) => setManualForm({ ...manualForm, startTime: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Duration (Minutes)</label>
              <input
                type="number"
                className="form-input"
                value={manualForm.durationMinutes}
                onChange={(e) => setManualForm({ ...manualForm, durationMinutes: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Water Volume (Liters)</label>
              <input
                type="number"
                className="form-input"
                value={manualForm.waterVolumeLiters}
                onChange={(e) => setManualForm({ ...manualForm, waterVolumeLiters: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <Button variant="outline" onClick={() => setIsManualModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Entry</Button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
};
