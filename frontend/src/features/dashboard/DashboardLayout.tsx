import { Outlet } from "react-router";

const DashboardLayout = () => {
    console.log('chamou')
  return (
    <div>
      DashboardLayout
      <Outlet />
    </div>
  );
};

export default DashboardLayout;
