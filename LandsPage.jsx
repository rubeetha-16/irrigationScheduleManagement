import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { getLands, createLand, updateLand, deleteLand } from '../services/landService';
import { MapPin, Plus, Edit2, Trash2, Layers, Droplets, Gauge } from 'lucide-react';

export const LandsPage = () => {
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    location: '',
    area: '',
    areaUnit: 'acres',
    soilType: 'loamy',
    waterSource: 'well_borehole',
    irrigationMethod: 'drip',
    notes: '',
  });

  const loadLands = async () => {
    try {
      setLoading(true);
      const res = await getLands();
      if (res.success) setLands(res.data);
    } catch (err) {
      console.error('[LandsPage] Error loading lands:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLands();
  }, []);

  const handleOpenModal = (land = null) => {
    if (land) {
      setEditingId(land._id);
      setFormData({
        name: land.name,
        location: land.location,
        area: land.area,
        areaUnit: land.areaUnit || 'acres',
        soilType: land.soilType,
        waterSource: land.waterSource,
        irrigationMethod: land.irrigationMethod,
        notes: land.notes || '',
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        location: '',
        area: '',
        areaUnit: 'acres',
        soilType: 'loamy',
        waterSource: 'well_borehole',
        irrigationMethod: 'drip',
        notes: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateLand(editingId, formData);
      } else {
        await createLand(formData);
      }
      setIsModalOpen(false);
      loadLands();
    } catch (err) {
      alert('Error saving land: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this land parcel? Related crops and schedules will also be removed.')) {
      try {
        await deleteLand(id);
        loadLands();
      } catch (err) {
        alert('Error deleting land: ' + err.message);
      }
    }
  };

  return (
    <Layout title="Agricultural Lands Management">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Farm Parcel Directory</h2>
          <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Configure soil properties, water sources, and parcel areas</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus size={18} /> Add New Land Parcel
        </Button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading land parcels...</div>
      ) : lands.length === 0 ? (
        <div className="ag-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
          No agricultural lands added yet. Click "Add New Land Parcel" to get started.
        </div>
      ) : (
        <div className="grid-3">
          {lands.map((land) => (
            <Card key={land._id} mint>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '40px', height: '40px', background: '#FFFFFF', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', border: '1px solid var(--color-card-mint-border)' }}>
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: 700 }}>{land.name}</h3>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{land.location}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button onClick={() => handleOpenModal(land)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '6px', color: 'var(--color-text-medium)' }}>
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => handleDelete(land._id)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '6px', color: '#DC2626' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div style={{ background: '#FFFFFF', borderRadius: 'var(--radius-sm)', padding: '12px 14px', border: '1px solid var(--color-card-mint-border)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px', fontSize: '13px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Land Area</div>
                  <div style={{ fontWeight: 600, color: 'var(--color-text-dark)' }}>{land.area} {land.areaUnit}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Soil Type</div>
                  <div style={{ fontWeight: 600, color: 'var(--color-primary-hover)', textTransform: 'capitalize' }}>
                    {land.soilType}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Irrigation Method</div>
                  <div style={{ fontWeight: 600, textTransform: 'capitalize' }}>{land.irrigationMethod}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Water Source</div>
                  <div style={{ fontWeight: 600, textTransform: 'capitalize' }}>{land.waterSource.replace('_', ' ')}</div>
                </div>
              </div>

              {land.notes && (
                <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>"{land.notes}"</p>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Land Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Edit Land Parcel' : 'Add New Agricultural Land'}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Parcel Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. North Field 01"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Location / Sector</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Sector 4 - West Zone"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              required
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Area</label>
              <input
                type="number"
                step="0.01"
                className="form-input"
                placeholder="5.5"
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Area Unit</label>
              <select
                className="form-select"
                value={formData.areaUnit}
                onChange={(e) => setFormData({ ...formData, areaUnit: e.target.value })}
              >
                <option value="acres">Acres</option>
                <option value="hectares">Hectares</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Soil Type</label>
              <select
                className="form-select"
                value={formData.soilType}
                onChange={(e) => setFormData({ ...formData, soilType: e.target.value })}
              >
                <option value="loamy">Loamy (Ideal Balanced)</option>
                <option value="clay">Clay (High Moisture Retention)</option>
                <option value="sandy">Sandy (Fast Draining)</option>
                <option value="silt">Silt</option>
                <option value="peat">Peat</option>
                <option value="chalky">Chalky</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Irrigation Method</label>
              <select
                className="form-select"
                value={formData.irrigationMethod}
                onChange={(e) => setFormData({ ...formData, irrigationMethod: e.target.value })}
              >
                <option value="drip">Drip Irrigation (Direct Root)</option>
                <option value="sprinkler">Sprinkler System</option>
                <option value="pivot">Center Pivot</option>
                <option value="furrow">Furrow / Surface Flooding</option>
                <option value="manual">Manual Hose / Valve</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Water Source</label>
            <select
              className="form-select"
              value={formData.waterSource}
              onChange={(e) => setFormData({ ...formData, waterSource: e.target.value })}
            >
              <option value="well_borehole">Deep Well / Borehole</option>
              <option value="river_canal">River / Canal System</option>
              <option value="drip_reservoir">On-Farm Reservoir</option>
              <option value="rainwater_tank">Rainwater Harvesting Tank</option>
              <option value="municipal">Municipal / Commercial Water</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Notes / Remarks</label>
            <textarea
              className="form-textarea"
              rows={2}
              placeholder="Soil test date, specific notes..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editingId ? 'Save Changes' : 'Create Parcel'}</Button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
};
