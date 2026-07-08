import React from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import Navigation from './components/Navigation';
import Catalog from './components/Catalog';
import Admin from './components/Admin';
import Home from './pages/Home';
import AddEquipment from './components/AddEquipment';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import MyRentals from './pages/MyRentals';

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Router>
          <div className="min-h-screen bg-gray-100">
            <Navigation />
            <main className="">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/catalog" element={<Catalog />} />
                <Route path="/admin" element={
                  <ProtectedRoute adminOnly>
                    <Admin />
                  </ProtectedRoute>
                } />
                <Route path="/add-equipment" element={
                  <ProtectedRoute>
                    <AddEquipment />
                  </ProtectedRoute>
                } />
                <Route path="/my-rentals" element={
                  <ProtectedRoute>
                    <MyRentals />
                  </ProtectedRoute>
                } />
                <Route path="/login" element={<Login />} />
              </Routes>
            </main>
          </div>
        </Router>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
