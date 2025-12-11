import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Navbar } from "./components/NavbarNew";
import { Footer } from "./components/FooterNew";
import { HomePage } from "./pages/HomePageNew";
import { ResearchListPage } from "./pages/ResearchListPageNew";
import { ResearchDetailPage } from "./pages/ResearchDetailPageNew";
import { LoginPage } from "./pages/LoginPageNew";
import { AdminLoginPage } from "./pages/AdminLoginPageNew";
import { AuthorLoginPage } from "./pages/AuthorLoginPage";
import { AdminDashboard } from "./pages/AdminDashboardNew";
import { AuthorDashboardNew } from "./pages/AuthorDashboardNew";
import { UserProfilePage } from "./pages/UserProfilePage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
          <Navbar />
          <div style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/research" element={<ResearchListPage />} />
              <Route path="/research/:id" element={<ResearchDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/admin-login" element={<AdminLoginPage />} />
              <Route path="/author-login" element={<AuthorLoginPage />} />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <UserProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/author-dashboard" element={<AuthorDashboardNew />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
