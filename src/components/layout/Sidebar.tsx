import { LayoutDashboard, PanelLeft, PanelLeftClose, SquarePen } from "lucide-react";
import { NavLink } from "react-router-dom";
import Logo from "components/common/Logo";
import Tooltip from "components/common/Tooltip";
import { useLocalStorage } from "hooks/useLocalStorage";
import { SIDEBAR_COLLAPSED_KEY } from "utils/constants";
import { ROUTES } from "utils/routes";
import { cx } from "utils";

const navItems = [
  { to: ROUTES.DASHBOARD, label: "Dashboard", icon: LayoutDashboard },
  { to: ROUTES.TEST_CREATE, label: "Test Creation", icon: SquarePen },
];

const Sidebar = () => {
  const [collapsed, setCollapsed] = useLocalStorage(SIDEBAR_COLLAPSED_KEY, false);

  return (
    <aside
      className={cx(
        "hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:shrink-0 lg:flex-col lg:border-r lg:border-border lg:bg-muted-bg/60 lg:py-6 lg:transition-[width] lg:duration-200 lg:ease-out",
        collapsed ? "lg:w-[76px]" : "lg:w-60",
      )}
    >
      <div className={cx("mb-8 flex h-8 items-center", collapsed ? "justify-center" : "px-4")}>
        <Logo compact={collapsed} />
      </div>

      <nav className={cx("flex flex-1 flex-col gap-1", collapsed ? "items-center" : "px-4")}>
        {navItems.map((item) => {
          const link = (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cx(
                  "flex items-center gap-3 rounded-lg text-sm font-medium transition-colors duration-150 ease-out",
                  collapsed ? "size-11 justify-center" : "h-11 w-full px-3",
                  isActive
                    ? "bg-primary-50 text-primary-600"
                    : "text-ink-600 hover:bg-white hover:text-ink-900",
                )
              }
            >
              <item.icon className="size-4.5 shrink-0" strokeWidth={2} />
              {!collapsed && item.label}
            </NavLink>
          );

          return collapsed ? (
            <Tooltip key={item.to} label={item.label}>
              {link}
            </Tooltip>
          ) : (
            link
          );
        })}
      </nav>

      <div className={cx(collapsed ? "flex justify-center" : "px-4")}>
        {collapsed ? (
          <Tooltip label="Expand sidebar">
            <button
              onClick={() => setCollapsed(false)}
              className="flex size-11 items-center justify-center rounded-lg text-ink-500 hover:bg-white hover:text-ink-900"
              aria-label="Expand sidebar"
            >
              <PanelLeft className="size-4.5" strokeWidth={2} />
            </button>
          </Tooltip>
        ) : (
          <button
            onClick={() => setCollapsed(true)}
            className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink-500 hover:bg-white hover:text-ink-900"
          >
            <PanelLeftClose className="size-4.5 shrink-0" strokeWidth={2} />
            Collapse
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
