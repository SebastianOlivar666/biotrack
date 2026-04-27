import { useState, useEffect } from 'react';
import { Users, UserCheck, Clock, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { subscribeToEmployees, subscribeToLogs, listenToDevicePings } from '../firebase';
import type { Employee, WorkLog } from '../firebase';
import { format } from 'date-fns';

const Dashboard = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [logs, setLogs] = useState<WorkLog[]>([]);

  useEffect(() => {
    // Suscripción a Empleados
    const unsubEmployees = subscribeToEmployees((data) => setEmployees(data));
    
    // Suscripción a Logs procesados
    const unsubLogs = subscribeToLogs((data) => setLogs(data));
    
    return () => {
      unsubEmployees();
      unsubLogs();
    };
  }, []);

  // Efecto separado para el listener de Pings crudos (el motor que convierte huellas a entradas/salidas)
  // Nota: En producción esto debería correr en una Cloud Function de Firebase, 
  // pero para este prototipo lo procesamos en el cliente web mientras esté abierto.
  useEffect(() => {
    if (employees.length > 0) {
      const unsubPings = listenToDevicePings(employees);
      return () => unsubPings();
    }
  }, [employees.length]); // Solo re-suscribir si cambia la cantidad de empleados

  const activeNow = employees.filter(e => e.isActive);
  const totalEmployees = employees.length;
  
  // Encontrar la actividad reciente (quiénes están trabajando hoy)
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysLogs = logs.filter(l => l.date === todayStr);

  return (
    <div className="fade-in">
      <div className="content-header">
        <h1>Dashboard General</h1>
        <p>Monitoreo en tiempo real de asistencia laboral</p>
      </div>

      <div className="dashboard-grid">
        <div className="glass-card">
          <div className="stat-icon primary">
            <Users size={24} />
          </div>
          <div className="stat-value">{totalEmployees}</div>
          <div className="stat-label">Total Empleados Registrados</div>
        </div>

        <div className="glass-card">
          <div className="stat-icon success">
            <UserCheck size={24} />
          </div>
          <div className="stat-value text-gradient">{activeNow.length}</div>
          <div className="stat-label">Trabajando Actualmente</div>
        </div>

        <div className="glass-card">
          <div className="stat-icon primary" style={{ background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}>
            <Clock size={24} />
          </div>
          <div className="stat-value">{todaysLogs.length}</div>
          <div className="stat-label">Registros del Día</div>
        </div>
      </div>

      <div className="two-columns">
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Trabajando Actualmente</h3>
          
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Empleado</th>
                  <th>Departamento</th>
                  <th>Hora Ingreso</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {activeNow.map(emp => {
                  const log = todaysLogs.find(l => l.employeeId === emp.id && !l.checkOut);
                  return (
                    <tr key={emp.id} onClick={() => navigate(`/employee/${emp.id}`)}>
                      <td>
                        <div className="user-info">
                          <div className="avatar">
                            {emp.name.charAt(0)}
                          </div>
                          <div className="user-details">
                            <h4>{emp.name}</h4>
                            <p>{emp.role}</p>
                          </div>
                        </div>
                      </td>
                      <td>{emp.department}</td>
                      <td>
                        {log ? format(log.checkIn, 'hh:mm a') : '--:--'}
                      </td>
                      <td>
                        <span className="badge badge-success">
                          <span className="badge-indicator"></span>
                          Activo
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {activeNow.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                      No hay personas trabajando en este momento.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Acciones Rápidas</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button 
              className="glass-card" 
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)' }}
              onClick={() => navigate('/employees')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Users size={20} color="#3b82f6" />
                <span style={{ fontWeight: 500, color: '#f8fafc' }}>Ver todos los empleados</span>
              </div>
              <ArrowRight size={18} color="#3b82f6" />
            </button>
            <div className="glass-card" style={{ padding: '20px' }}>
              <h4 style={{ marginBottom: '8px', color: '#f8fafc' }}>Conexión del Sensor</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                Asegúrate de que el ESP32 esté conectado a la red WiFi y a Firebase.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }}></span>
                <span style={{ color: '#10b981', fontWeight: 600 }}>En línea</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
