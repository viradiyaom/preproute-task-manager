import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "hooks/useAuth";
import { useAppDispatch } from "store";
import { logout } from "store/slices/authSlice";
import { ROUTES } from "utils/routes";
import Logo from "components/common/Logo";

const Topbar = () => {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const displayName = (user?.name as string) || (user?.userId as string) || "Admin";

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <header className="sticky top-0 z-(--z-sticky) flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
      <div className="lg:hidden">
        <Logo />
      </div>

      <div className="ml-auto flex items-center gap-3">
        <button
          className="flex size-10 items-center justify-center rounded-full text-ink-600 hover:bg-muted-bg"
          aria-label="Notifications"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="size-5"
          >
            <path
              d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div ref={menuRef} className="relative">
          <button
            className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-muted-bg"
            onClick={() => setMenuOpen((value) => !value)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <div className="flex size-9 items-center justify-center rounded-full bg-primary-500 text-sm font-semibold text-white">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="hidden flex-col items-start leading-tight sm:flex">
              <span className="text-sm font-semibold text-ink-900">{displayName}</span>
              <span className="text-xs text-ink-500">Admin</span>
            </div>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="size-3.5 text-ink-500"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-[calc(100%+8px)] min-w-36 rounded-lg border border-border bg-surface p-1.5 shadow-lg"
            >
              <button
                role="menuitem"
                onClick={handleLogout}
                className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-danger-600 hover:bg-danger-50"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
