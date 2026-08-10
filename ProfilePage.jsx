import React, { useContext, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { AuthContext } from '../context/AuthContext';
import { updateProfile } from '../services/authService';
import { User, Building, MapPin, Phone, Mail, ShieldCheck } from 'lucide-react';

export const ProfilePage = () => {
  const { user, updateUserState } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    farmName: user?.farmName || '',
    phone: user?.phone || '',
    location: user?.location || '',
  });

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const res = await updateProfile(formData);
      if (res.success) {
        updateUserState(res.data);
        setMsg('Profile updated successfully!');
      }
    } catch (err) {
      setMsg('Failed to update profile: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout title="Farmer Account & Farm Settings">
      <div className="grid-3">
        {/* Left Column: Form (Spans 2 columns) */}
        <div style={{ gridColumn: 'span 2' }}>
          <Card style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '18px' }}>Farm & Profile Settings</h3>

            {msg && (
              <div style={{ background: '#DCFCE7', color: '#15803D', padding: '10px 14px', borderRadius: 'var(--radius-sm)', fontSize: '13px', marginBottom: '16px' }}>
                {msg}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Farm / Business Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.farmName}
                    onChange={(e) => setFormData({ ...formData, farmName: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="+1 555-0192"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Location / Region</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Central Valley"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email Address (Read Only)</label>
                <input
                  type="email"
                  className="form-input"
                  value={user?.email || ''}
                  disabled
                  style={{ backgroundColor: 'var(--color-bg-subtle)' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Profile Changes'}
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Right Column: System info card */}
        <div>
          <Card mint style={{ padding: '24px', height: '100%' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '12px' }}>System Environment</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
              <div style={{ background: '#FFFFFF', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-card-mint-border)' }}>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Database Provider</div>
                <div style={{ fontWeight: 600, color: 'var(--color-primary-hover)' }}>MongoDB Atlas (Cloud Mongoose)</div>
              </div>

              <div style={{ background: '#FFFFFF', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-card-mint-border)' }}>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Auto Schedule Engine</div>
                <div style={{ fontWeight: 600, color: 'var(--color-primary)' }}>100% Internal Database Factors</div>
              </div>

              <div style={{ background: '#FFFFFF', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-card-mint-border)' }}>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Security Architecture</div>
                <div style={{ fontWeight: 600, color: 'var(--color-text-dark)' }}>JWT Auth + Helmet + Bcrypt</div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};
