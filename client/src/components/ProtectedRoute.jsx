
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function ProtectedRoute({
  children,
  roles,
  allowUnapprovedEvaluator = false,
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading-screen">Loading Eduvia…</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  if (
    user.role === "evaluator" &&
    !user.isApproved &&
    !allowUnapprovedEvaluator
  ) {
    return <Navigate to="/evaluator-status" replace />;
  }

  return children;
}
