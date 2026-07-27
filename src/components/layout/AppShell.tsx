import { NavLink, Outlet } from "react-router-dom";
import Sidebar from "components/layout/Sidebar";
import Topbar from "components/layout/Topbar";
import { ROUTES } from "utils/routes";
import { cx } from "utils";

const mobileNavItems = [
  { to: ROUTES.DASHBOARD, label: "Dashboard" },
  { to: ROUTES.TEST_CREATE, label: "Test Creation" },
];

const AppShell = () => (
  <div className="flex min-h-screen bg-app-bg">
    <Sidebar />
    <div className="flex min-w-0 flex-1 flex-col">
      <Topbar />
      <main className="flex-1 p-4 pb-20 sm:p-6 lg:pb-6">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-(--z-sticky) flex border-t border-border bg-surface lg:hidden">
        {mobileNavItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cx(
                "flex-1 py-3 text-center text-xs font-medium",
                isActive ? "text-primary-600" : "text-ink-500",
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  </div>
);

export default AppShell;
