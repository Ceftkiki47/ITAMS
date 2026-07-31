import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import ProtectedRoute from './ProtectedRoute';

// Pages
import Login from '../pages/auth/Login';
import Dashboard from '../pages/dashboard/Dashboard';
import NotFound from '../pages/NotFound';

// Master Data Pages
import Categories from '../pages/master-data/Categories';
import Brands from '../pages/master-data/Brands';
import Suppliers from '../pages/master-data/Suppliers';
import Locations from '../pages/master-data/Locations';
import Departments from '../pages/master-data/Departments';

// Other Pages
import AssetList from '../pages/assets/AssetList';
import AssetForm from '../pages/assets/AssetForm';
import AssetDetail from '../pages/assets/AssetDetail';
import BorrowingList from '../pages/borrowings/BorrowingList';
import MaintenanceList from '../pages/maintenance/MaintenanceList';
import ReportGeneration from '../pages/reports/ReportGeneration';

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>
      
      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          
          {/* Master Data Routes (Admin Only) */}
          <Route element={<ProtectedRoute allowedRoles={['Administrator', 'Admin']} />}>
            <Route path="/master-data/categories" element={<Categories />} />
            <Route path="/master-data/brands" element={<Brands />} />
            <Route path="/master-data/suppliers" element={<Suppliers />} />
            <Route path="/master-data/locations" element={<Locations />} />
            <Route path="/master-data/departments" element={<Departments />} />
          </Route>

          {/* Feature Routes */}
          <Route path="/assets" element={<AssetList />} />
          <Route path="/assets/new" element={<AssetForm />} />
          <Route path="/assets/:id" element={<AssetDetail />} />
          <Route path="/assets/:id/edit" element={<AssetForm />} />
          
          <Route path="/borrowings" element={<BorrowingList />} />
          <Route path="/maintenance" element={<MaintenanceList />} />
          <Route path="/reports" element={<ReportGeneration />} />

          {/* Root Redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
