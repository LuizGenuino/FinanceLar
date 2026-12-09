import { Routes, Route } from "react-router";
import DashboardLayout from "../features/dashboard/DashboardLayout";
import Home from "../features/dashboard/Home";
import Login from "../features/auth/Login";
import AuthLayout from "../features/auth/AuthLayout";
import { Register } from "../features/auth/Register";

const RouterConfig = () => {
  return (
    <Routes>
      <Route path="/" element={<DashboardLayout />}>
        <Route index element={<Home />} />
      </Route>
      <Route path="login" element={<AuthLayout />}>
        <Route index element={<Login />} />
        <Route path="register" element={<Register />} />
      </Route>
    </Routes>
  );
};

export default RouterConfig;
