import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Trips from './pages/Trips';
import Fleet from './pages/Fleet';
import Crew from './pages/Crew';
import Timeline from './pages/Timeline';

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden bg-slate-900">
        <Navbar />
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/"         element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/trips"    element={<Trips />} />
            <Route path="/fleet"    element={<Fleet />} />
            <Route path="/crew"     element={<Crew />} />
            <Route path="/timeline" element={<Timeline />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
