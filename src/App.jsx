import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/DashboardNew';
import YearDetail from './pages/YearDetail';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/year/:year" element={<YearDetail />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App
