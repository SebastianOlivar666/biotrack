import { useState, useEffect } from 'react';
import { Download, FileText, Filter, Calendar } from 'lucide-react';
import { subscribeToLogs, subscribeToEmployees } from '../firebase';
import type { WorkLog, Employee } from '../firebase';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const Reports = () => {
  const [logs, setLogs] = useState<WorkLog[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtros
  const [selectedEmployee, setSelectedEmployee] = useState<string>('all');
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'all'>('month');

  useEffect(() => {
    const unsubLogs = subscribeToLogs((fetchedLogs) => {
      setLogs(fetchedLogs);
      setLoading(false);
    });

    const unsubEmployees = subscribeToEmployees((fetchedEmps) => {
      setEmployees(fetchedEmps);
    });

    return () => {
      unsubLogs();
      unsubEmployees();
    };
  }, []);

  const getEmployeeName = (id: string) => {
    return employees.find(e => e.id === id)?.name || 'Desconocido';
  };

  const filteredLogs = logs.filter(log => {
    // Filtrar por empleado
    if (selectedEmployee !== 'all' && log.employeeId !== selectedEmployee) return false;
    
    // Filtrar por fecha
    if (dateRange === 'all') return true;
    
    const logDate = new Date(log.checkIn);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - logDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (dateRange === 'today' && diffDays > 1) return false;
    if (dateRange === 'week' && diffDays > 7) return false;
    if (dateRange === 'month' && diffDays > 30) return false;
    
    return true;
  });

  const exportCSV = () => {
    const headers = ['Fecha', 'Empleado', 'Hora Entrada', 'Hora Salida', 'Horas Trabajadas'];
    const csvContent = [
      headers.join(','),
      ...filteredLogs.map(log => [
        log.date,
        getEmployeeName(log.employeeId),
        format(log.checkIn, 'HH:mm:ss'),
        log.checkOut ? format(log.checkOut, 'HH:mm:ss') : 'En curso',
        log.hoursWorked.toFixed(2)
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reporte_asistencia_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando reportes...</p>
      </div>
    );
  }

  return (
    <div className="reports-container">
      <div className="content-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Reportes y Exportación</h1>
          <p>Genera reportes detallados de asistencia de los empleados.</p>
        </div>
        <button 
          onClick={exportCSV}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--success-gradient)',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)'
          }}
        >
          <Download size={20} />
          Exportar CSV
        </button>
      </div>

      <div className="glass-card" style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '14px' }}>
              <Filter size={16} /> Empleado
            </label>
            <select 
              value={selectedEmployee} 
              onChange={(e) => setSelectedEmployee(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--glass-border)',
                color: 'white',
                outline: 'none'
              }}
            >
              <option value="all" style={{ background: '#1a253c' }}>Todos los empleados</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id} style={{ background: '#1a253c' }}>{emp.name}</option>
              ))}
            </select>
          </div>

          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '14px' }}>
              <Calendar size={16} /> Rango de Fecha
            </label>
            <select 
              value={dateRange} 
              onChange={(e) => setDateRange(e.target.value as any)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--glass-border)',
                color: 'white',
                outline: 'none'
              }}
            >
              <option value="today" style={{ background: '#1a253c' }}>Hoy</option>
              <option value="week" style={{ background: '#1a253c' }}>Últimos 7 días</option>
              <option value="month" style={{ background: '#1a253c' }}>Últimos 30 días</option>
              <option value="all" style={{ background: '#1a253c' }}>Todo el histórico</option>
            </select>
          </div>
        </div>
      </div>

      <div className="glass-card">
        <h3 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FileText size={20} className="text-gradient" /> 
          Vista Previa de Datos
        </h3>
        
        {filteredLogs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            No se encontraron registros para los filtros seleccionados.
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Empleado</th>
                  <th>Entrada</th>
                  <th>Salida</th>
                  <th>Horas</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log, idx) => (
                  <tr key={log.id || idx}>
                    <td>{format(new Date(log.date), 'dd MMM yyyy', { locale: es })}</td>
                    <td>
                      <div className="user-info" style={{ gap: '10px' }}>
                        <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '0.9rem' }}>
                          {getEmployeeName(log.employeeId).charAt(0)}
                        </div>
                        <span style={{ fontWeight: '500' }}>{getEmployeeName(log.employeeId)}</span>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-success" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: 'none' }}>
                        {format(log.checkIn, 'HH:mm:ss')}
                      </span>
                    </td>
                    <td>
                      {log.checkOut ? (
                        <span className="badge badge-offline" style={{ border: 'none' }}>
                          {format(log.checkOut, 'HH:mm:ss')}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '0.9rem' }}>En curso</span>
                      )}
                    </td>
                    <td>
                      <div className="history-hours" style={{ display: 'inline-block' }}>
                        {log.hoursWorked.toFixed(1)} h
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
