import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Review from "./pages/Review";
import MyReviews from "./pages/MyReviews";

import AdminDashboard from "./pages/AdminDashboard";
import ProductAnalysis from "./pages/ProductAnalysis";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Survey from "./pages/Survey";
import SurveyDashboard from "./pages/SurveyDashboard";
import MyJourney from "./pages/MyJourney";
import UserSurveys from "./pages/UserSurveys";

function App() {
  return (
    <div className="app">
      <BrowserRouter>
        <Navbar />
        <main className="main-content">
          <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <Products />
            </ProtectedRoute>
          }
        />

        <Route
          path="/product/:productModel"
          element={
            <ProtectedRoute>
              <ProductDetail />
            </ProtectedRoute>
          }
        />

        <Route
          path="/review/:productModel"
          element={
            <ProtectedRoute>
              <Review />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-reviews"
          element={
            <ProtectedRoute>
              <MyReviews />
            </ProtectedRoute>
          }
        />



        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly={true}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/product-analysis"
          element={
            <ProtectedRoute adminOnly={true}>
              <ProductAnalysis />
            </ProtectedRoute>
          }
        />

        <Route
          path="/survey"
          element={
            <ProtectedRoute>
              <Survey />
            </ProtectedRoute>
          }
        />

        <Route
          path="/your-surveys"
          element={
            <ProtectedRoute>
              <UserSurveys />
            </ProtectedRoute>
          }
        />

        <Route
          path="/survey-dashboard"
          element={
            <ProtectedRoute adminOnly={true}>
              <SurveyDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-journey"
          element={
            <ProtectedRoute>
              <MyJourney />
            </ProtectedRoute>
          }
        />
      </Routes>
        </main>
      </BrowserRouter>
    </div>
  );
}

export default App;