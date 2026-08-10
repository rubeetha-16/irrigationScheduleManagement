import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { getSchedules } from '../services/scheduleService';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Droplet } from 'lucide-react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';

export const CalendarPage = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [schedules, setSchedules] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [loading, setLoading] = useState(true);

  const loadSchedules = async () => {
    try {
      setLoading(true);
      const res = await getSchedules();
      if (res.success) setSchedules(res.data);
    } catch (err) {
      console.error('[CalendarPage] Error loading schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedules();
  }, []);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  // Build calendar matrix
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = [];
  let day = startDate;

  while (day <= endDate) {
    days.push(day);
    day = addDays(day, 1);
  }

  const getSchedulesForDay = (targetDay) => {
    return schedules.filter((s) => isSameDay(new Date(s.scheduledDate), targetDay));
  };

  const selectedDaySchedules = getSchedulesForDay(selectedDate);

  return (
    <Layout title="Interactive Irrigation Calendar">
      <div className="grid-3">
        {/* Left Column: Calendar Grid (Spans 2 columns) */}
        <div style={{ gridColumn: 'span 2' }}>
          <Card style={{ padding: '24px' }}>
            {/* Header Controls */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CalendarIcon size={22} color="var(--color-primary)" />
                <h2 style={{ fontSize: '20px', fontWeight: 700 }}>
                  {format(currentMonth, 'MMMM yyyy')}
                </h2>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={prevMonth} className="btn btn-outline" style={{ padding: '8px' }}>
                  <ChevronLeft size={18} />
                </button>
                <button onClick={() => setCurrentMonth(new Date())} className="btn btn-secondary" style={{ padding: '8px 14px', fontSize: '13px' }}>
                  Today
                </button>
                <button onClick={nextMonth} className="btn btn-outline" style={{ padding: '8px' }}>
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            {/* Days Header */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', fontWeight: 600, fontSize: '12px', color: 'var(--color-text-muted)', paddingBottom: '8px', borderBottom: '1px solid var(--color-border)' }}>
              <div>SUN</div>
              <div>MON</div>
              <div>TUE</div>
              <div>WED</div>
              <div>THU</div>
              <div>FRI</div>
              <div>SAT</div>
            </div>

            {/* Month Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderLeft: '1px solid var(--color-border)', borderTop: '1px solid var(--color-border)' }}>
              {days.map((d, index) => {
                const daySchedules = getSchedulesForDay(d);
                const isSelected = isSameDay(d, selectedDate);
                const isCurrentMonth = isSameMonth(d, currentMonth);

                return (
                  <div
                    key={index}
                    onClick={() => setSelectedDate(d)}
                    style={{
                      minHeight: '90px',
                      padding: '8px',
                      borderRight: '1px solid var(--color-border)',
                      borderBottom: '1px solid var(--color-border)',
                      background: isSelected ? 'var(--color-card-mint)' : isCurrentMonth ? '#FFFFFF' : '#FAFAFA',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s ease',
                    }}
                  >
                    <div style={{ fontSize: '12px', fontWeight: isSelected ? 700 : 500, color: isSelected ? 'var(--color-primary-hover)' : isCurrentMonth ? 'var(--color-text-dark)' : 'var(--color-text-muted)', marginBottom: '4px' }}>
                      {format(d, 'd')}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      {daySchedules.slice(0, 2).map((s) => (
                        <div
                          key={s._id}
                          style={{
                            fontSize: '10px',
                            padding: '2px 4px',
                            borderRadius: '4px',
                            background: s.status === 'completed' ? '#DCFCE7' : 'var(--status-scheduled-bg)',
                            color: s.status === 'completed' ? '#15803D' : 'var(--status-scheduled-text)',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {s.startTime} • {s.landId?.name}
                        </div>
                      ))}
                      {daySchedules.length > 2 && (
                        <span style={{ fontSize: '10px', color: 'var(--color-primary)', fontWeight: 600 }}>
                          +{daySchedules.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right Column: Selected Date Schedule Detail */}
        <div>
          <Card mint style={{ height: '100%' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '4px' }}>
              {format(selectedDate, 'EEEE, MMMM d, yyyy')}
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
              Scheduled Irrigations for selected date
            </p>

            {selectedDaySchedules.length === 0 ? (
              <div style={{ background: '#FFFFFF', padding: '24px', borderRadius: 'var(--radius-sm)', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '13px' }}>
                No irrigation sessions scheduled for this day.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {selectedDaySchedules.map((item) => (
                  <div key={item._id} style={{ background: '#FFFFFF', borderRadius: 'var(--radius-sm)', padding: '14px', border: '1px solid var(--color-card-mint-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-text-dark)' }}>{item.landId?.name}</span>
                      <Badge status={item.status}>{item.status}</Badge>
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--color-primary-hover)', fontWeight: 600, marginBottom: '6px' }}>
                      Crop: {item.cropId?.name} ({item.cropId?.growthStage})
                    </div>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: 'var(--color-text-medium)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={14} /> {item.startTime} ({item.durationMinutes} mins)
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600, color: 'var(--color-primary)' }}>
                        <Droplet size={14} /> {item.waterVolumeLiters.toLocaleString()} L
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </Layout>
  );
};
