import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Leaderboard from './pages/Leaderboard';
import AddUser from './pages/AddUser';
import CreateOrJoinRoom from './pages/CreateOrJoinRoom';
import RoomDashboard from './pages/RoomDashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import UserProgress from './pages/UserProgress';
import ProtectedRoute from './components/ProtectedRoute';
import Toast from './components/Toast';

// Pages that don't use the sidebar layout
const AuthLayout = ({ children }) => <>{children}</>;

function App() {
  return (
    <Router>
      <Toast />
      <Routes>
        {/* Auth pages — no sidebar */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Main app — with sidebar */}
        <Route path="/*" element={
          <div className="app-container">
            <Sidebar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/progress/:username" element={<UserProgress />} />
                <Route path="/add-user" element={
                  <ProtectedRoute><AddUser /></ProtectedRoute>
                } />
                <Route path="/rooms/join" element={
                  <ProtectedRoute><CreateOrJoinRoom /></ProtectedRoute>
                } />
                <Route path="/rooms/:code" element={
                  <ProtectedRoute><RoomDashboard /></ProtectedRoute>
                } />
              </Routes>
            </main>
          </div>
        } />
      </Routes>
    </Router>
  );
}

export default App;
