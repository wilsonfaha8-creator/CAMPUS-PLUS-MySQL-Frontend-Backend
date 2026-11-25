
import { Routes, Route, Navigate } from "react-router-dom";

import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectionsRoute.jsx";

import Home from "./pages/Home.jsx";
import Market from "./pages/Market.jsx";
import Skills from "./pages/Skills.jsx";
import Opportunities from "./pages/Opportunities.jsx";
import Auth from "./pages/Auth.jsx";
import Admin from "./pages/Admin.jsx";
import NotFound from "./pages/NotFound.jsx";
import Profile from "./pages/dashboard/Profile.jsx";

// Nouvel espace personnel
import Dashboard from "./pages/dashboard/Dashboard.jsx";
export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/market" element={<Market />} />
        <Route path="/skills" element={<Skills />} />
        <Route path="/opportunities" element={<Opportunities />} />

        <Route path="/connexion" element={<Auth />} />
        <Route path="/inscription" element={<Auth mode="signup" />} />

        {/* Espace personnel étudiant */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["MEMBER"]}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/profile"
          element={
            <ProtectedRoute allowedRoles={["MEMBER"]}>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route path="/dashboard/Profile" element={<Navigate to="/dashboard/profile" replace />} />
        <Route path="/dashbord/Profile" element={<Navigate to="/dashboard/profile" replace />} />
        {/* Espace administrateur existant */}
        <Route path="/admin" element={<Admin />} />

        <Route path="/admin" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}

