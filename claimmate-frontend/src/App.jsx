import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Pages
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing/Landing';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import UserDashboard from './pages/Userdashboard/Userdashboard';
import InsurerDashboard from './pages/InsurerDashboard/InsurerDashboard';
import CompleteProfile from './pages/CompleteProfile/CompleteProfile';
import MyPolicies from './pages/MyPolicies/MyPolicies';
import UploadDocuments from './pages/UploadDocuments/UploadDocuments';
import ClaimPreparation from './pages/ClaimPreparation/ClaimPreparation';
import AddPolicy from './pages/AddPolicy/AddPolicy'; // The page we built earlier
import TrackClaim from './pages/TrackClaim/TrackClaim'; // The tracking UI
import ClaimReviewDetail from './pages/ClaimReviewDetail/ClaimReviewDetail';



function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* --- USER ROUTES --- */}
        <Route path="/dashboard" element={<ProtectedRoute allowedRole="user"><UserDashboard /></ProtectedRoute>} />
        <Route path="/add-policy" element={<ProtectedRoute allowedRole="user"><AddPolicy /></ProtectedRoute>} />
        <Route path="/track-claim/:id" element={<ProtectedRoute allowedRole="user"><TrackClaim /></ProtectedRoute>} />
        <Route path="/track-claim" element={<TrackClaim />} />
        <Route
          path="/upload-docs/:id"
          element={<ProtectedRoute><UploadDocuments /></ProtectedRoute>}
        />
        <Route path="/claim-prep" element={<ProtectedRoute allowedRole="user"><ClaimPreparation /></ProtectedRoute>} />

        {/* --- INSURER ROUTES --- */}
        <Route path="/insurer-dashboard" element={<ProtectedRoute allowedRole="insurer"><InsurerDashboard /></ProtectedRoute>} />

        {/* NEW: The Claim Validation Review Route */}
        <Route
          path="/insurer/claims/:id"
          element={
            <ProtectedRoute allowedRole="insurer">
              <ClaimReviewDetail />
            </ProtectedRoute>
          }
        />

        {/* --- COMMON ROUTES --- */}
        <Route path="/settings" element={<ProtectedRoute><CompleteProfile /></ProtectedRoute>} />
        <Route path="/complete-profile" element={<ProtectedRoute><CompleteProfile /></ProtectedRoute>} />
        <Route path="/my-policies" element={<ProtectedRoute><MyPolicies /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;