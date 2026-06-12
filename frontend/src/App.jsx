import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages lazy/direct imports
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import PropertySearch from './pages/PropertySearch';
import PropertyDetails from './pages/PropertyDetails';
import Community from './pages/Community';
import Chat from './pages/Chat';
import Wishlist from './pages/Wishlist';
import OwnerDashboard from './pages/OwnerDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Guard Component for Role and Auth checks
const Guard = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
        <Navbar />
        
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/search" element={<PropertySearch />} />
            <Route path="/properties/:id" element={<PropertyDetails />} />
            
            {/* Protected Routes */}
            <Route 
              path="/student-dashboard" 
              element={
                <Guard allowedRoles={['STUDENT']}>
                  <StudentDashboard />
                </Guard>
              } 
            />
            <Route 
              path="/community" 
              element={
                <Guard allowedRoles={['STUDENT']}>
                  <Community />
                </Guard>
              } 
            />
            <Route 
              path="/chat" 
              element={
                <Guard allowedRoles={['STUDENT', 'OWNER']}>
                  <Chat />
                </Guard>
              } 
            />
            <Route 
              path="/wishlist" 
              element={
                <Guard allowedRoles={['STUDENT']}>
                  <Wishlist />
                </Guard>
              } 
            />
            <Route 
              path="/owner-dashboard" 
              element={
                <Guard allowedRoles={['OWNER']}>
                  <OwnerDashboard />
                </Guard>
              } 
            />
            <Route 
              path="/admin-dashboard" 
              element={
                <Guard allowedRoles={['ADMIN']}>
                  <AdminDashboard />
                </Guard>
              } 
            />

            {/* Redirect fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        
        <Routes>
          {/* Suppress footer in the Chat canvas for better full-screen workspace */}
          <Route path="/chat" element={null} />
          <Route path="*" element={<Footer />} />
        </Routes>
      </div>
    </Router>
  );
}
