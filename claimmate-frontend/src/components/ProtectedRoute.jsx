// src/components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRole }) => {
    // Check in both storage locations
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const role = localStorage.getItem('role') || sessionStorage.getItem('role');

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // Role check
    if (allowedRole && role !== allowedRole) {
        console.warn(`Access denied. Required: ${allowedRole}, Found: ${role}`);
        return <Navigate to="/" replace />;
    }

    return children;
};
export default ProtectedRoute;