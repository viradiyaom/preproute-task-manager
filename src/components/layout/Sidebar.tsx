import { NavLink } from "react-router-dom";
import Logo from "components/common/Logo";
import { ROUTES } from "utils/routes";
import { cx } from "utils";

const navItems = [
  { to: ROUTES.DASHBOARD, label: "Dashboard", icon: DashboardIcon },
  { to: ROUTES.TEST_CREATE, label: "Test Creation", icon: TestCreationIcon },
];

function DashboardIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  );
}

function TestCreationIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 20h9" strokeLinecap="round" />
      <path
        d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const Sidebar = () => (
  <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-r lg:border-border lg:bg-muted-bg/60 lg:px-4 lg:py-6">
    <div className="mb-8 px-2">
      <Logo />
    </div>
    <nav className="flex flex-col gap-1">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            cx(
              "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150 ease-out",
              isActive
                ? "bg-primary-50 text-primary-600"
                : "text-ink-600 hover:bg-white hover:text-ink-900",
            )
          }
        >
          <item.icon className="size-4.5 shrink-0" />
          {item.label}
        </NavLink>
      ))}
    </nav>
  </aside>
);

export default Sidebar;
