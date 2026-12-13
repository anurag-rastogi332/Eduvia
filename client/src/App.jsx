import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./AuthContext";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Feed from "./pages/Feed";
import { Register, Login } from "./pages/Auth";
import Student from "./pages/Student";
import Evaluator, { EvaluatorStatus } from "./pages/Evaluator";
import Admin from "./pages/Admin";
import Profile from "./pages/Profile";

function AppRoutes() {
  return <Routes>
    <Route path="/" element={<Layout><Feed /></Layout>} />
    <Route path="/register" element={<Register />} />
    <Route path="/login" element={<Login />} />
    <Route path="/student" element={<ProtectedRoute roles={["student"]}><Layout><Student /></Layout></ProtectedRoute>} />
    <Route path="/profile/:id" element={<Layout><Profile /></Layout>} />
    <Route path="/evaluator" element={<ProtectedRoute roles={["evaluator"]}><Layout><Evaluator /></Layout></ProtectedRoute>} />
    <Route path="/evaluator-status" element={
      <ProtectedRoute
        roles={["evaluator"]}
        allowUnapprovedEvaluator={true}
      >
        <Layout><EvaluatorStatus /></Layout>
      </ProtectedRoute>
    } />
    <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><Layout><Admin /></Layout></ProtectedRoute>} />
    <Route path="*" element={<Layout><div className="empty-card"><h2>Page not found</h2><a href="/">Return home</a></div></Layout>} />
  </Routes>;
}
export default function App() { return <BrowserRouter><AuthProvider><AppRoutes /></AuthProvider></BrowserRouter>; }
