import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
export default function DashboardLayout({ children }) {
  return <><Navbar/><div className="dashboard-shell"><Sidebar/><main className="dashboard-main">{children}</main></div></>;
}
