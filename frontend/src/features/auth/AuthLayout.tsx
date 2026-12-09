import { Outlet } from "react-router";

const AuthLayout = () => {
  return (
    <div className="flex justify-center items-center w-screen h-screen bg-accent">
      <Outlet />
    </div>
  );
};

export default AuthLayout;
