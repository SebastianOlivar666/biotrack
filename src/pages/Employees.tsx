import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, X } from 'lucide-react';
import { subscribeToEmployees, addEmployee } from '../firebase';
import type { Employee } from '../firebase';

const Employees = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Estado para el formulario
  const [formData, setFormData] = useState({
    name: '',
    lastName: '',
    department: '',
    role: '',
    fingerprintId: ''
  });

  useEffect(() => {
    const unsubscribe = subscribeToEmployees((data) => {
      setEmployees(data);
    });
    return () => unsubscribe();
  }, []);

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addEmployee({
        name: `${formData.name} ${formData.lastName}`,
        department: formData.department,
        role: formData.role,
        fingerprintId: parseInt(formData.fingerprintId)
      });
      setIsModalOpen(false);
      setFormData({ name: '', lastName: '', department: '', role: '', fingerprintId: '' });
    } catch (error) {
      console.error("Error al añadir empleado: ", error);
      alert("Hubo un error al guardar el empleado.");
    }
  };

  return (
    <div className="fade-in">
      <div className="content-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h1>Directorio de Empleados</h1>
          <p>Gestiona el personal y vincula sus huellas biométricas</p>
        </div>
        
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ position: 'relative', width: '300px' }}>
            <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder="Buscar empleado..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ 
                width: '100%', padding: '12px 16px 12px 44px', borderRadius: '12px',
                border: '1px solid var(--glass-border)', background: 'rgba(255, 255, 255, 0.05)',
                color: 'var(--text-primary)', outline: 'none', fontSize: '0.95rem'
              }}
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            style={{
              background: 'var(--primary-gradient)', color: 'white', border: 'none',
              padding: '12px 24px', borderRadius: '12px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600,
              boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)'
            }}
          >
            <Plus size={20} /> Registrar Empleado
          </button>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '8px' }}>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Empleado</th>
                <th>ID Huella (Sensor)</th>
                <th>Departamento</th>
                <th>Estado Actual</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map(emp => (
                <tr key={emp.id} onClick={() => navigate(`/employee/${emp.id}`)}>
                  <td>
                    <div className="user-info">
                      <div className="avatar">{emp.name.charAt(0)}</div>
                      <div className="user-details">
                        <h4>{emp.name}</h4>
                        <p>{emp.role}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.1)', padding: '6px 12px', borderRadius: '8px', color: '#3b82f6', fontWeight: 'bold' }}>
                      ID: #{emp.fingerprintId}
                    </span>
                  </td>
                  <td>{emp.department}</td>
                  <td>
                    {emp.isActive ? (
                      <span className="badge badge-success">
                        <span className="badge-indicator"></span> Activo
                      </span>
                    ) : (
                      <span className="badge badge-offline">
                        <span className="badge-indicator"></span> Ausente
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '40px' }}>
                    No hay empleados registrados. Añade uno nuevo.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal para añadir empleado */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
        }}>
          <div className="glass-panel fade-in" style={{ padding: '32px', width: '100%', maxWidth: '500px', background: 'rgba(11, 15, 25, 0.95)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1.5rem' }}>Vincular Nuevo Empleado</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '0.9rem', lineHeight: '1.5' }}>
              Primero graba la huella de la persona en el sensor usando el código <strong>enroll.ino</strong> de Arduino. El sensor te dirá un número (ej: ID #1). Ingresa ese número aquí junto con los datos de la persona.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Nombres</label>
                  <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.05)', color: 'white' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Apellidos</label>
                  <input required type="text" value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.05)', color: 'white' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>ID de Huella (El número que arrojó el sensor)</label>
                <input required type="number" min="1" max="127" placeholder="Ej: 1" value={formData.fingerprintId} onChange={(e) => setFormData({...formData, fingerprintId: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #3b82f6', background: 'rgba(59, 130, 246, 0.1)', color: 'white', fontSize: '1.2rem', fontWeight: 'bold' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Departamento / Área</label>
                  <input required type="text" placeholder="Ej: Sistemas" value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.05)', color: 'white' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Cargo</label>
                  <input required type="text" placeholder="Ej: Desarrollador" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.05)', color: 'white' }} />
                </div>
              </div>

              <button type="submit" style={{ marginTop: '16px', background: 'var(--primary-gradient)', color: 'white', border: 'none', padding: '14px', borderRadius: '8px', fontSize: '1rem', fontWeight: 600, cursor: 'pointer' }}>
                Guardar y Vincular Huella
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
