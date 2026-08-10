import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { getCrops, createCrop, updateCrop, deleteCrop } from '../services/cropService';
import { getLands } from '../services/landService';
import { Sprout, Plus, Edit2, Trash2, Calendar, Droplet, Clock } from 'lucide-react';

export const CropsPage = () => {
  const [crops, setCrops] = useState([]);
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    landId: '',
    name: '',
    variety: 'Standard Variety',
    plantingDate: new Date().toISOString().split('T')[0],
    expectedHarvestDate: '',
    growthStage: 'initial',
    dailyWaterRequirementLitersPerAcre: 3500,
    irrigationIntervalDays: 2,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [cropsRes, landsRes] = await Promise.all([getCrops(), getLands()]);
      if (cropsRes.success) setCrops(cropsRes.data);
      if (landsRes.success) setLands(landsRes.data);
    } catch (err) {
      console.error('[CropsPage] Error loading crops/lands:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenModal = (crop = null) => {
    if (crop) {
      setEditingId(crop._id);
      setFormData({
        landId: crop.landId?._id || crop.landId,
        name: crop.name,
        variety: crop.variety || '',
        plantingDate: crop.plantingDate ? new Date(crop.plantingDate).toISOString().split('T')[0] : '',
        expectedHarvestDate: crop.expectedHarvestDate ? new Date(crop.expectedHarvestDate).toISOString().split('T')[0] : '',
        growthStage: crop.growthStage || 'initial',
        dailyWaterRequirementLitersPerAcre: crop.dailyWaterRequirementLitersPerAcre || 3500,
        irrigationIntervalDays: crop.irrigationIntervalDays || 2,
      });
    } else {
      setEditingId(null);
      setFormData({
        landId: lands.length > 0 ? lands[0]._id : '',
        name: '',
        variety: 'Standard Variety',
        plantingDate: new Date().toISOString().split('T')[0],
        expectedHarvestDate: '',
        growthStage: 'initial',
        dailyWaterRequirementLitersPerAcre: 3500,
        irrigationIntervalDays: 2,
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateCrop(editingId, formData);
      } else {
        await createCrop(formData);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      alert('Error saving crop: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this crop record?')) {
      try {
        await deleteCrop(id);
        loadData();
      } catch (err) {
        alert('Error deleting crop: ' + err.message);
      }
    }
  };

  return (
    <Layout title="Crops Catalog & Agronomic Profiles">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Active Crops Catalog</h2>
          <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Configure growth stages and baseline daily water requirements</p>
        </div>
        <Button onClick={() => handleOpenModal()} disabled={lands.length === 0}>
          <Plus size={18} /> Register Active Crop
        </Button>
      </div>

      {lands.length === 0 && (
        <div style={{ background: '#FEF3C7', color: '#D97706', padding: '12px 16px', borderRadius: 'var(--radius-sm)', marginBottom: '20px', fontSize: '13px' }}>
          ⚠️ Please create at least one Land Parcel before registering active crops.
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading crops...</div>
      ) : crops.length === 0 ? (
        <div className="ag-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
          No active crops registered. Click "Register Active Crop" to begin tracking crop water requirements.
        </div>
      ) : (
        <div className="grid-3">
          {crops.map((crop) => (
            <Card key={crop._id} mint>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '40px', height: '40px', background: '#FFFFFF', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', border: '1px solid var(--color-card-mint-border)' }}>
                    <Sprout size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: 700 }}>{crop.name}</h3>
                    <span style={{ fontSize: '12px', color: 'var(--color-primary-hover)', fontWeight: 600 }}>
                      Parcel: {crop.landId?.name || 'Land'}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button onClick={() => handleOpenModal(crop)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '6px', color: 'var(--color-text-medium)' }}>
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => handleDelete(crop._id)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '6px', color: '#DC2626' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div style={{ background: '#FFFFFF', borderRadius: 'var(--radius-sm)', padding: '12px 14px', border: '1px solid var(--color-card-mint-border)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '13px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Growth Stage</div>
                  <div style={{ fontWeight: 600, color: 'var(--color-primary)', textTransform: 'capitalize' }}>
                    {crop.growthStage.replace('_', ' ')}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Daily Water Req.</div>
                  <div style={{ fontWeight: 600, color: 'var(--color-text-dark)' }}>
                    {crop.dailyWaterRequirementLitersPerAcre.toLocaleString()} L/acre
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Irrigation Interval</div>
                  <div style={{ fontWeight: 600 }}>Every {crop.irrigationIntervalDays} Days</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Planting Date</div>
                  <div style={{ fontWeight: 600 }}>
                    {new Date(crop.plantingDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Edit Crop Profile' : 'Register Active Crop'}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Associated Land Parcel</label>
            <select
              className="form-select"
              value={formData.landId}
              onChange={(e) => setFormData({ ...formData, landId: e.target.value })}
              required
            >
              {lands.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.name} ({l.area} {l.areaUnit} - {l.soilType} soil)
                </option>
              ))}
            </select>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Crop Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Wheat, Tomatoes, Corn"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Variety</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Roma Cherry"
                value={formData.variety}
                onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Growth Stage</label>
              <select
                className="form-select"
                value={formData.growthStage}
                onChange={(e) => setFormData({ ...formData, growthStage: e.target.value })}
              >
                <option value="initial">Initial Seedling (0.65x Kc)</option>
                <option value="crop_development">Crop Development (0.90x Kc)</option>
                <option value="mid_season">Mid-Season Peak (1.20x Kc)</option>
                <option value="late_season">Late Season Ripening (0.75x Kc)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Irrigation Interval (Days)</label>
              <input
                type="number"
                min="1"
                className="form-input"
                value={formData.irrigationIntervalDays}
                onChange={(e) => setFormData({ ...formData, irrigationIntervalDays: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Daily Water Need (Liters/Acre)</label>
              <input
                type="number"
                className="form-input"
                placeholder="3500"
                value={formData.dailyWaterRequirementLitersPerAcre}
                onChange={(e) => setFormData({ ...formData, dailyWaterRequirementLitersPerAcre: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Planting Date</label>
              <input
                type="date"
                className="form-input"
                value={formData.plantingDate}
                onChange={(e) => setFormData({ ...formData, plantingDate: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editingId ? 'Update Crop' : 'Save Crop'}</Button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
};
