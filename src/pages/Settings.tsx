import { useState } from 'react';
import { Settings as SettingsIcon, Save, Database, Bell } from 'lucide-react';

const Settings = () => {
  const [dbUrl, setDbUrl] = useState('https://biotrack-web.firebaseio.com');
  const [apiKey, setApiKey] = useState('AIzaSyAxE2mqwcQ7eEE87P-q4pnzW8p4DoSepBs');
  const [sensorTimeout, setSensorTimeout] = useState('5000');
  const [notifications, setNotifications] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: any) => {
    e.preventDefault();
    // Simulate saving settings
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };



  return (
    <div className="settings-container">
      <div className="content-header">
        <h1>Configuración</h1>
        <p>Ajustes del sistema BioTrack y opciones de administrador.</p>
      </div>

      <div className="two-columns">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Card: Firebase Config */}
          <div className="glass-card">
            <h3 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Database size={20} className="text-gradient" />
              Conexión de Base de Datos
            </h3>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>Firebase Database URL</label>
                <input
                  type="text"
                  value={dbUrl}
                  onChange={(e) => setDbUrl(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--glass-border)',
                    color: 'white',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>API Key</label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--glass-border)',
                    color: 'white',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ marginTop: '8px' }}>
                <button
                  type="submit"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: 'rgba(59, 130, 246, 0.1)',
                    color: '#3b82f6',
                    border: '1px solid rgba(59, 130, 246, 0.3)',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <Save size={18} />
                  {saved ? 'Guardado!' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>

          {/* Card: Hardware Config */}
          <div className="glass-card">
            <h3 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <SettingsIcon size={20} className="text-gradient" />
              Configuración de Hardware (ESP32)
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>Tiempo de espera del sensor R307 (ms)</label>
                <input
                  type="number"
                  value={sensorTimeout}
                  onChange={(e) => setSensorTimeout(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--glass-border)',
                    color: 'white',
                    outline: 'none'
                  }}
                />
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                Esta configuración se enviará al dispositivo ESP32 en su próximo reinicio.
              </p>
            </div>
          </div>

        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Card: Preferences */}
          <div className="glass-card">
            <h3 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Bell size={20} className="text-gradient" />
              Preferencias
            </h3>

            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', padding: '12px 0' }}>
              <span style={{ fontWeight: '500' }}>Notificaciones de Sistema</span>
              <div
                onClick={() => setNotifications(!notifications)}
                style={{
                  width: '44px',
                  height: '24px',
                  background: notifications ? 'var(--primary-color)' : 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  position: 'relative',
                  transition: 'background 0.3s'
                }}
              >
                <div style={{
                  width: '20px',
                  height: '20px',
                  background: 'white',
                  borderRadius: '50%',
                  position: 'absolute',
                  top: '2px',
                  left: notifications ? '22px' : '2px',
                  transition: 'left 0.3s',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                }} />
              </div>
            </label>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Settings;
