import { Particles } from "@/components/ui/particles";
import { Outlet } from "react-router";
import logo from "@/assets/logo.webp";

const AuthLayout = () => {
  return (
    <div className="relative flex-col flex justify-center items-center w-screen min-h-screen bg-accent">
      <Particles
        className="absolute inset-0 z-0"
        quantity={100}
        ease={80}
        color="#000000"
        refresh
      />
      <img src={logo} alt="Logo FinanceLar" className="w-110" />
      <Outlet />
    </div>
  );
};

export default AuthLayout;
