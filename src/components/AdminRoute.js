import { Navigate } from "react-router-dom";

const AdminRoute = ({ children }) => {
  const role = localStorage.getItem("userRole");

  if (role !== "ADMIN") {
    return <Navigate to="/" replace />; // redirect non-admin users to home
  }

  return children;
};

export default AdminRoute;
