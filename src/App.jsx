import { useCallback, useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { borrarToken, obtenerToken } from './api/http.js';
import Login from './pages/Login.jsx';
import Callback from './pages/Callback.jsx';
import Clientes from './pages/Clientes.jsx';
import Servicios from './pages/Servicios.jsx';
import Consumos from './pages/Consumos.jsx';
import Pqrs from './pages/Pqrs.jsx';
import Reportes from './pages/Reportes.jsx';

export default function App() {
  const [autenticado, setAutenticado] = useState(Boolean(obtenerToken()));
  const navegar = useNavigate();
  const alIniciar = useCallback(() => setAutenticado(true), []);

  useEffect(() => {
    const alVencer = () => { setAutenticado(false); navegar('/login', { replace: true }); };
    window.addEventListener('sesion-vencida', alVencer);
    return () => window.removeEventListener('sesion-vencida', alVencer);
  }, [navegar]);

  const salir = () => { borrarToken(); setAutenticado(false); navegar('/login', { replace: true }); };

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/callback" element={<Callback alIniciar={alIniciar} />} />
      <Route
        path="/*"
        element={autenticado ? (
          <div className="app">
            <aside className="lateral">
              <div className="marca">
                <span className="marca-logo">⚡</span>
                <strong>Servicios públicos</strong>
              </div>
              <nav>
                <NavLink to="/clientes"><span>👥</span> Clientes</NavLink>
                <NavLink to="/servicios"><span>💧</span> Servicios</NavLink>
                <NavLink to="/consumos"><span>📊</span> Consumos</NavLink>
                <NavLink to="/pqrs"><span>💬</span> PQRS</NavLink>
                <NavLink to="/reportes"><span>📄</span> Reportes</NavLink>
              </nav>
              <button className="salir" onClick={salir}>Cerrar sesión</button>
            </aside>
            <main className="contenido">
              <Routes>
                <Route path="/clientes" element={<Clientes />} />
                <Route path="/servicios" element={<Servicios />} />
                <Route path="/consumos" element={<Consumos />} />
                <Route path="/pqrs" element={<Pqrs />} />
                <Route path="/reportes" element={<Reportes />} />
                <Route path="*" element={<Navigate to="/clientes" replace />} />
              </Routes>
            </main>
          </div>
        ) : <Navigate to="/login" replace />}
      />
    </Routes>
  );
}
