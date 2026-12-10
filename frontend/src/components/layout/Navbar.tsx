import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Search,
  Sun,
  User,
} from "lucide-react";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/useAuth";
import { useTheme } from "../../context/ThemeContext";

import {
  useUnreadNotificationCount,
} from "../../hooks/useNotifications";

interface NavbarProps {
  onMenuClick: () => void;
}

export default function Navbar({
  onMenuClick,
}: NavbarProps) {
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const { theme, toggleTheme } = useTheme();

  const [profileOpen, setProfileOpen] =
    useState(false);

  const profileRef =
    useRef<HTMLDivElement | null>(null);

  /*
  |--------------------------------------------------------------------------
  | Notifications
  |--------------------------------------------------------------------------
  */

  const {
    data: unreadNotificationCount = 0,
  } = useUnreadNotificationCount();

  /*
  |--------------------------------------------------------------------------
  | User information
  |--------------------------------------------------------------------------
  */

  const userName = user?.name || "User";
  const userEmail = user?.email || "";
  const userRole = user?.role || "USER";

  const initials =
    userName
      .split(" ")
      .map((name) => name.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  /*
  |--------------------------------------------------------------------------
  | Close profile dropdown when clicking outside
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const handleClickOutside = (
      event: MouseEvent
    ) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(
          event.target as Node
        )
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  /*
  |--------------------------------------------------------------------------
  | Logout
  |--------------------------------------------------------------------------
  */

  const handleLogout = async () => {
    setProfileOpen(false);

    await logout();

    navigate("/login", {
      replace: true,
    });
  };

  /*
  |--------------------------------------------------------------------------
  | Notifications
  |--------------------------------------------------------------------------
  */

  const handleNotifications = () => {
    navigate("/notifications");
  };

  /*
  |--------------------------------------------------------------------------
  | Profile
  |--------------------------------------------------------------------------
  */

  const handleProfile = () => {
    setProfileOpen(false);

    /*
    Add a dedicated profile route here later if required.
    For now the dropdown acts as the user's profile surface.
    */
  };

  return (
    <header
      className="
        app-topbar
        sticky top-0 z-30
        flex h-16 items-center justify-between
        border-b border-app
        bg-surface/95
        px-4
        backdrop-blur-md
        md:px-6
        lg:px-8
      "
    >
      {/* =====================================================
          LEFT
      ====================================================== */}

      <div className="flex min-w-0 items-center gap-3 md:gap-5">

        {/* Mobile menu */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="
            rounded-xl p-2
            text-secondary
            transition
            hover:bg-hover
            hover:text-primary
            lg:hidden
          "
        >
          <Menu size={20} />
        </button>

        {/* Mobile title */}
        <div className="lg:hidden">
          <p className="text-sm font-extrabold tracking-tight text-primary">
            AIIA CTMS
          </p>

          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-400">
            Clinical Workspace
          </p>
        </div>

        {/* Search */}
        <div className="hidden items-center md:flex">
          <div
            className="
              group
              flex h-9 w-72 items-center gap-2.5
              rounded-xl
              border border-app
              bg-input
              px-3.5
              shadow-sm
              transition
              focus-within:border-cyan-500
              focus-within:ring-4
              focus-within:ring-cyan-500/10
            "
          >
            <Search
              size={15}
              className="
                text-muted
                transition
                group-focus-within:text-cyan-700
                dark:group-focus-within:text-cyan-400
              "
            />

            <input
              type="text"
              placeholder="Search workspace..."
              className="
                min-w-0 flex-1
                bg-transparent
                text-xs text-primary
                outline-none
                placeholder:text-muted
              "
            />

            <kbd
              className="
                rounded-md
                border border-app
                bg-hover
                px-1.5 py-0.5
                text-[9px]
                font-semibold
                text-muted
              "
            >
              /
            </kbd>
          </div>
        </div>
      </div>

      {/* =====================================================
          RIGHT
      ====================================================== */}

      <div className="flex items-center gap-2 md:gap-3">

        {/* Mobile search */}
        <button
          type="button"
          aria-label="Search"
          className="
            rounded-xl p-2
            text-secondary
            transition
            hover:bg-hover
            hover:text-primary
            md:hidden
          "
        >
          <Search size={18} />
        </button>

        {/* =================================================
            NOTIFICATIONS
        ================================================== */}

        <button
          type="button"
          onClick={handleNotifications}
          aria-label="Notifications"
          title="Notifications"
          className="
            group
            relative
            rounded-xl p-2
            text-secondary
            transition
            hover:bg-hover
            hover:text-primary
          "
        >
          <Bell
            size={18}
            strokeWidth={1.9}
          />

          {/* Real unread count */}
          {unreadNotificationCount > 0 && (
            <span
              className="
                absolute
                -right-1
                -top-1
                flex
                min-h-[17px]
                min-w-[17px]
                items-center
                justify-center
                rounded-full
                bg-cyan-600
                px-1
                text-[9px]
                font-bold
                leading-none
                text-white
                ring-2
                ring-(--color-surface)
              "
            >
              {unreadNotificationCount > 99
                ? "99+"
                : unreadNotificationCount}
            </span>
          )}
        </button>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === "light"
              ? "Switch to dark mode"
              : "Switch to light mode"
          }
          title={
            theme === "light"
              ? "Dark mode"
              : "Light mode"
          }
          className="
            rounded-xl
            border border-app
            bg-card
            p-2
            text-secondary
            shadow-sm
            transition
            hover:bg-hover
            hover:text-primary
            active:scale-[0.96]
          "
        >
          {theme === "light" ? (
            <Moon
              size={17}
              strokeWidth={1.9}
            />
          ) : (
            <Sun
              size={17}
              strokeWidth={1.9}
            />
          )}
        </button>

        {/* Divider */}
        <div className="hidden h-6 w-px bg-(--color-border) sm:block" />

        {/* =====================================================
            USER PROFILE
        ====================================================== */}

        <div
          ref={profileRef}
          className="relative"
        >
          {/* Profile trigger */}
          <button
            type="button"
            onClick={() =>
              setProfileOpen(
                (current) => !current
              )
            }
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            className="
              flex items-center
              gap-2.5
              rounded-xl
              px-1.5 py-1
              text-left
              transition
              hover:bg-hover
              active:scale-[0.98]
            "
          >
            {/* Avatar */}
            <div
              className="
                flex h-8 w-8 shrink-0
                items-center justify-center
                rounded-lg
                bg-[#0B2239]
                text-xs
                font-bold
                text-white
                shadow-sm
                dark:bg-slate-100
                dark:text-[#0B2239]
              "
            >
              {initials}
            </div>

            {/* User information */}
            <div className="hidden text-left sm:block">
              <p
                className="
                  max-w-32
                  truncate
                  text-xs
                  font-bold
                  text-primary
                "
              >
                {userName}
              </p>

              <div className="flex items-center gap-1.5">
                <span
                  className="
                    h-1.5 w-1.5
                    rounded-full
                    bg-emerald-500
                  "
                />

                <p
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.12em]
                    text-muted
                  "
                >
                  {userRole}
                </p>
              </div>
            </div>

            {/* Dropdown icon */}
            <ChevronDown
              size={15}
              className={`
                hidden
                text-muted
                transition-transform
                sm:block
                ${
                  profileOpen
                    ? "rotate-180"
                    : ""
                }
              `}
            />
          </button>

          {/* =================================================
              PROFILE DROPDOWN
          ================================================== */}

          {profileOpen && (
            <div
              role="menu"
              className="
                absolute
                right-0
                top-[calc(100%+0.6rem)]
                z-50
                w-72
                overflow-hidden
                rounded-2xl
                border border-app
                bg-surface
                shadow-xl
                shadow-black/10
                dark:shadow-black/30
              "
            >
              {/* Profile header */}
              <div
                className="
                  border-b border-app
                  bg-card
                  px-4 py-4
                "
              >
                <div className="flex items-center gap-3">

                  {/* Larger avatar */}
                  <div
                    className="
                      flex h-11 w-11 shrink-0
                      items-center justify-center
                      rounded-xl
                      bg-[#0B2239]
                      text-sm
                      font-bold
                      text-white
                      shadow-sm
                      dark:bg-slate-100
                      dark:text-[#0B2239]
                    "
                  >
                    {initials}
                  </div>

                  <div className="min-w-0">
                    <p
                      className="
                        truncate
                        text-sm
                        font-bold
                        text-primary
                      "
                    >
                      {userName}
                    </p>

                    <p
                      className="
                        mt-0.5
                        truncate
                        text-xs
                        text-muted
                      "
                    >
                      {userEmail}
                    </p>
                  </div>
                </div>

                {/* Role */}
                <div className="mt-3">
                  <span
                    className="
                      inline-flex
                      items-center
                      gap-1.5
                      rounded-lg
                      border border-app
                      bg-input
                      px-2.5 py-1
                      text-[9px]
                      font-bold
                      uppercase
                      tracking-[0.12em]
                      text-secondary
                    "
                  >
                    <span
                      className="
                        h-1.5 w-1.5
                        rounded-full
                        bg-emerald-500
                      "
                    />

                    {userRole}
                  </span>
                </div>
              </div>

              {/* Menu items */}
              <div className="p-2">

                {/* Profile */}
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleProfile}
                  className="
                    flex w-full
                    items-center gap-3
                    rounded-xl
                    px-3 py-2.5
                    text-left
                    text-sm
                    font-medium
                    text-secondary
                    transition
                    hover:bg-hover
                    hover:text-primary
                  "
                >
                  <User size={17} />

                  <div>
                    <p className="font-semibold">
                      Profile
                    </p>

                    <p className="text-[10px] text-muted">
                      View account information
                    </p>
                  </div>
                </button>

                {/* Separator */}
                <div className="my-2 h-px bg-(--color-border)" />

                {/* Logout */}
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="
                    flex w-full
                    items-center gap-3
                    rounded-xl
                    px-3 py-2.5
                    text-left
                    text-sm
                    font-semibold
                    text-red-600
                    transition
                    hover:bg-red-50
                    dark:text-red-400
                    dark:hover:bg-red-950/40
                  "
                >
                  <LogOut size={17} />

                  <div>
                    <p>
                      Logout
                    </p>

                    <p
                      className="
                        text-[10px]
                        font-medium
                        text-red-500/70
                        dark:text-red-400/70
                      "
                    >
                      End your current session
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="hidden h-6 w-px bg-(--color-border) sm:block" />

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          title="Log out"
          className="
            flex items-center
            gap-1.5
            rounded-xl
            border
            border-red-200
            bg-red-50
            px-3 py-1.5
            text-xs
            font-bold
            text-red-600
            transition
            hover:bg-red-100
            hover:text-red-700
            active:scale-[0.98]
            dark:border-red-900/60
            dark:bg-red-950/40
            dark:text-red-400
            dark:hover:bg-red-950/70
            dark:hover:text-red-300
          "
        >
          <LogOut size={15} />

          <span className="hidden sm:inline">
            Logout
          </span>
        </button>
      </div>
    </header>
  );
}