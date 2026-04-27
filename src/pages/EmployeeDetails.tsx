import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Fingerprint } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { subscribeToEmployees, subscribeToLogs } from '../firebase';
import type { Employee, WorkLog } from '../firebase';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const EmployeeDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [logs, setLogs] = useState<WorkLog[]>([]);

  useEffect(() => {
    // Suscribirse a todos los empleados y filtrar
    const unsubEmployees = subscribeToEmployees((data) => {
      const emp = data.find(e => e.id === id);
      if (emp) setEmployee(emp);
    });

    // Suscribirse a los logs y filtrar los del empleado actual
    const unsubLogs = subscribeToLogs((data) => {
      const empLogs = data
        .filter(l => l.employeeId === id)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setLogs(empLogs);
    });

    return () => {
      unsubEmployees();
      unsubLogs();
    };
  }, [id]);

  if (!employee) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando datos del empleado...</p>
      </div>
    );
  }

  // Preparar datos para el gráfico
  // Tomamos los últimos 7 días con registro para el gráfico
  const chartData = [...logs]
    .reverse()
    .slice(-7)
    .map(log => {
      let dayName = '';
      try {
        const dateObj = new Date(log.date);
        // Ajuste de zona horaria para mostrar el día correcto
        dateObj.setMinutes(dateObj.getMinutes() + dateObj.getTimezoneOffset());
        dayName = format(dateObj, 'EEE', { locale: es });
      } catch (e) {
        dayName = log.date.substring(5); // Fallback mm-dd
      }
      
      return {
        name: dayName.charAt(0).toUpperCase() + dayName.slice(1),
        horas: log.hoursWorked,
        fecha: log.date
      };
    });

  const totalHours = logs.reduce((sum, log) => sum + log.hoursWorked, 0).toFixed(1);
  const daysWorked = logs.length;

  return (
    <div className="fade-in">
      <button className="back-button" onClick={() => navigate(-1)}>
        <ArrowLeft size={20} />
        Volver
      </button>

      <div className="glass-panel" style={{ padding: '32px', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
        <div className="user-info" style={{ gap: '24px' }}>
          <div className="avatar" style={{ width: '80px', height: '80px', fontSize: '2rem' }}>
            {employee.name.charAt(0)}
          </div>
          <div className="user-details">
            <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>{employee.name}</h1>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>{employee.role} &bull; {employee.department}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '12px' }}>
              <span className={`badge ${employee.isActive ? 'badge-success' : 'badge-offline'}`}>
                <span className="badge-indicator"></span>
                {employee.isActive ? 'Trabajando ahora' : 'Fuera de turno'}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <Fingerprint size={16} /> ID Huella: {employee.fingerprintId}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '24px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)' }}>{totalHours}</div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Horas Totales</div>
          </div>
          <div style={{ width: '1px', background: 'var(--glass-border)' }}></div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)' }}>{daysWorked}</div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Días Laborados</div>
          </div>
        </div>
      </div>

      <div className="two-columns">
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '24px', fontSize: '1.2rem' }}>Resumen de Horas (Últimos días)</h3>
          {chartData.length > 0 ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'var(--text-secondary)' }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'var(--text-secondary)' }}
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    contentStyle={{ 
                      background: 'rgba(11, 15, 25, 0.9)', 
                      border: '1px solid var(--glass-border)', 
                      borderRadius: '12px',
                      color: 'white'
                    }}
                    itemStyle={{ color: '#3b82f6', fontWeight: 'bold' }}
                  />
                  <Bar dataKey="horas" fill="var(--primary-color)" radius={[6, 6, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px', color: 'var(--text-secondary)' }}>
              No hay datos suficientes para el gráfico
            </div>
          )}
        </div>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '24px', fontSize: '1.2rem' }}>Historial Detallado</h3>
          <div className="history-list">
            {logs.map(log => {
              let formattedDate = '';
              try {
                const dateObj = new Date(log.date);
                dateObj.setMinutes(dateObj.getMinutes() + dateObj.getTimezoneOffset());
                formattedDate = format(dateObj, 'd MMM, yyyy', { locale: es });
              } catch (e) {
                formattedDate = log.date;
              }

              return (
                <div key={log.id} className="history-item">
                  <div className="history-date">
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '10px' }}>
                      <Calendar size={20} className="history-icon" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{formattedDate}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {log.checkOut ? `${format(log.checkIn, 'HH:mm')} - ${format(log.checkOut, 'HH:mm')}` : `Ingresó: ${format(log.checkIn, 'HH:mm')}`}
                      </div>
                    </div>
                  </div>
                  <div className="history-hours">
                    {log.hoursWorked > 0 ? `${log.hoursWorked}h` : '--'}
                  </div>
                </div>
              );
            })}
            {logs.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px 0' }}>
                No hay registros previos.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetails;
