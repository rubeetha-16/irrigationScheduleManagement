import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { getAllFarmers, deleteFarmer } from '../services/adminService';
import { Users, MapPin, Sprout, Droplets, Trash2, Calendar, ShieldCheck } from 'lucide-react';

export const AdminFarmersPage = () => {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFarmers = async () => {
    try {
      setLoading(true);
      const res = await getAllFarmers();
      if (res.success) setFarmers(res.data);
    } catch (err) {
      console.error('[AdminFarmersPage] Error loading farmers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFarmers();
  }, []);

  const handleDeleteFarmer = async (id, name) => {
    if (window.confirm(`Are you sure you want to remove farmer "${name}" and all associated lands/crops/schedules?`)) {
      try {
        await deleteFarmer(id);
        loadFarmers();
      } catch (err) {
        alert('Failed to remove farmer: ' + err.message);
      }
    }
  };

  const totalSystemArea = farmers.reduce((sum, f) => sum + (f.totalAreaAcres || 0), 0);
  const totalSystemWater = farmers.reduce((sum, f) => sum + (f.totalWaterLiters || 0), 0);

  return (
    <Layout title="System Farmers Directory (Admin Portal)">
      {/* Top Stat Summary Cards */}
      <div className="grid-4" style={{ marginBottom: '24px' }}>
        <Card mint>
          <div className="stat-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Total Farmers</div>
              <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: '4px' }}>
                {loading ? '...' : farmers.length}
              </div>
            </div>
            <div className="stat-icon" style={{ background: '#EFF6FF', color: '#2563EB' }}>
              <Users size={24} />
            </div>
          </div>
        </Card>

        <Card mint>
          <div className="stat-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Managed Area</div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: '4px' }}>
                {loading ? '...' : `${Math.round(totalSystemArea * 10) / 10} Acres`}
              </div>
            </div>
            <div className="stat-icon">
              <MapPin size={24} />
            </div>
          </div>
        </Card>

        <Card mint>
          <div className="stat-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Active System Crops</div>
              <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-primary-hover)', marginTop: '4px' }}>
                {loading ? '...' : farmers.reduce((sum, f) => sum + (f.activeCropsCount || 0), 0)}
              </div>
            </div>
            <div className="stat-icon" style={{ background: '#DCFCE7' }}>
              <Sprout size={24} />
            </div>
          </div>
        </Card>

        <Card mint>
          <div className="stat-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Total System Water</div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: '4px' }}>
                {loading ? '...' : `${totalSystemWater.toLocaleString()} L`}
              </div>
            </div>
            <div className="stat-icon" style={{ background: '#F3E8FF', color: '#9333EA' }}>
              <Droplets size={24} />
            </div>
          </div>
        </Card>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div>
          <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Registered Farmers</h3>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>System-wide farmer profiles and resource allocations</span>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading farmers directory...</div>
      ) : farmers.length === 0 ? (
        <div className="ag-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
          No farmer accounts registered in system.
        </div>
      ) : (
        <div className="ag-table-container">
          <table className="ag-table">
            <thead>
              <tr>
                <th>Farmer Name & Email</th>
                <th>Farm / Business</th>
                <th>Location</th>
                <th>Lands & Area</th>
                <th>Active Crops</th>
                <th>Water Consumed</th>
                <th>Registration Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {farmers.map((f) => (
                <tr key={f._id}>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--color-text-dark)' }}>{f.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{f.email}</div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{f.farmName || 'My Farm'}</td>
                  <td>{f.location || 'Central Zone'}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{f.totalLandsCount} Parcels</div>
                    <div style={{ fontSize: '11px', color: 'var(--color-primary-hover)', fontWeight: 600 }}>
                      {f.totalAreaAcres} Acres
                    </div>
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{f.activeCropsCount} Crops</td>
                  <td style={{ fontWeight: 700 }}>{(f.totalWaterLiters || 0).toLocaleString()} L</td>
                  <td>
                    {new Date(f.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td>
                    <button
                      title="Remove Farmer Account"
                      onClick={() => handleDeleteFarmer(f._id, f.name)}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#DC2626', padding: '6px' }}
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
};
