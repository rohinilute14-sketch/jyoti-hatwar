import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import AdminLogin from "../admin/pages/AdminLogin";
import AdminLayout from "../admin/AdminLayout";
import AdminDashboard from "../admin/pages/AdminDashboard";
import AdminUsers from "../admin/pages/AdminUsers";
import AdminOrganizations from "../admin/pages/AdminOrganizations";
import AdminPosts from "../admin/pages/AdminPosts";
import { ShieldAlert, Loader2 } from "lucide-react";

const AccessDenied = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6 text-center">
    <div className="max-w-md space-y-4">
      <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/20">
        <ShieldAlert className="w-10 h-10 text-red-500" />
      </div>
      <h1 className="text-3xl font-bold text-white tracking-tight">Access Denied</h1>
      <p className="text-slate-400 font-medium">
        You do not have the required permissions to access the Administration Portal. 
        Please contact the system administrator if you believe this is an error.
      </p>
      <div className="pt-6">
        <a 
          href="/" 
          className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-slate-800 text-white font-bold hover:bg-slate-700 transition-all active:scale-95"
        >
          Return to Hub
        </a>
      </div>
    </div>
  </div>
);

export default function Admin() {
  const { user, isLoadingAuth, isAuthenticated } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
      </div>
    );
  }

  // If not authenticated, show login
  if (!isAuthenticated) {
    return <AdminLogin />;
  }

  // If authenticated but not admin, show access denied
  if (user?.role !== 'admin') {
    return <AccessDenied />;
  }

  return (
    <AdminLayout>
      <Routes>
        <Route path="/" element={<AdminDashboard />} />
        <Route path="/users" element={<AdminUsers />} />
        <Route path="/organizations" element={<AdminOrganizations />} />
        <Route path="/posts" element={<AdminPosts />} />
        {/* Fallback to dashboard for other sub-routes in this section */}
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminLayout>
  );
}
