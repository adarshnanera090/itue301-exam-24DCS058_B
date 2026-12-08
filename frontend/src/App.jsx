import React, { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import BookParcelPage from './pages/BookParcelPage';
import LoginPage from './pages/LoginPage';
import MyParcelsPage from './pages/MyParcelsPage';

// Lazy-load AgentPanel so customer bundles stay smaller
const AgentPanel = React.lazy(() => import('./pages/AgentPanel'));

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <main className="main-content">
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/book"
              element={
                <ProtectedRoute>
                  <BookParcelPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/my-parcels"
              element={
                <ProtectedRoute>
                  <MyParcelsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/agent"
              element={
                <ProtectedRoute allowedRoles={['agent']}>
                  <Suspense
                    fallback={
                      <div className="container">
                        <div className="card info-text">
                          Loading Agent Panel...
                        </div>
                      </div>
                    }
                  >
                    <AgentPanel />
                  </Suspense>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/my-parcels" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
