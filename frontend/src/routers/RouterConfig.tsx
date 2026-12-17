import { Routes, Route, Navigate } from "react-router";
import DashboardLayout from "../features/dashboard/layout/DashboardLayout";
import Home from "../features/dashboard/Home";
import Login from "../features/auth/Login";
import AuthLayout from "../features/auth/AuthLayout";
import Register from "@/features/auth/Register";
import ProtectedRoute from "./helpers/ProtectedRoute";
import NotFoundPage from "./helpers/NotFoundPage";
import Family from "@/features/dashboard/Family";
import FixedExpense from "@/features/dashboard/FixedExpense";
import FixedIncome from "@/features/dashboard/FixedIncome";

const RouterConfig = () => {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Navigate to="/home" />}/>
        <Route element={<DashboardLayout />}>
          <Route path="home" element={<Home />} />
          <Route path="family" element={<Family />} />
          <Route path="fixed-expense" element={<FixedExpense />} />
          <Route path="fixed-income" element={<FixedIncome />} />
        </Route>
      </Route>
      <Route path="login" element={<AuthLayout />}>
        <Route index element={<Login />} />
        <Route path="register" element={<Register />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default RouterConfig;
