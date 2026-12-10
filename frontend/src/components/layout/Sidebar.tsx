import {
  Activity,
  BarChart3,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Database,
  FileWarning,
  LayoutDashboard,
  ScrollText,
  ShieldAlert,
  Stethoscope,
  TrendingUp,
  Users,
  X,
} from "lucide-react";

import {
  NavLink,
  useLocation,
  useParams,
} from "react-router-dom";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

interface NavigationItem {
  label: string;
  icon: React.ElementType;
  path: string;
}

const globalItems: NavigationItem[] = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    label: "Studies",
    icon: ClipboardList,
    path: "/studies",
  },
  {
    label: "Trials",
    icon: Stethoscope,
    path: "/trials",
  },
  {
    label: "Users",
    icon: Users,
    path: "/users",
  },
  {
    label: "Audit Logs",
    icon: ScrollText,
    path: "/audit-logs",
  },
];

export default function Sidebar({
  open,
  onClose,
}: SidebarProps) {
  const location = useLocation();

  const { trialId: routeTrialId } =
    useParams<{ trialId?: string }>();

  const storedTrialId =
    localStorage.getItem("activeTrialId");

  const activeTrialId =
    routeTrialId || storedTrialId;

  const hasActiveTrial =
    Boolean(activeTrialId);

  const trialPath = (resource: string) => {
    if (!activeTrialId) {
      return "/trials";
    }

    return `/trials/${activeTrialId}/${resource}`;
  };

  const trialItems: NavigationItem[] =
    hasActiveTrial
      ? [
          {
            label: "Overview",
            icon: LayoutDashboard,
            path: `/trials/${activeTrialId}`,
          },
          {
            label: "Sites",
            icon: Database,
            path: trialPath("sites"),
          },
          {
            label: "Participants",
            icon: Users,
            path: trialPath("participants"),
          },
          {
            label: "Milestones",
            icon: Activity,
            path: trialPath("milestones"),
          },
          {
            label: "Monitoring",
            icon: ClipboardCheck,
            path: trialPath("monitoring"),
          },
          {
            label: "Protocol Deviations",
            icon: FileWarning,
            path: trialPath("deviations"),
          },
          {
            label: "Data Queries",
            icon: BarChart3,
            path: trialPath("data-queries"),
          },
          {
            label: "Recruitment",
            path: trialPath("recruitment"),
            icon: TrendingUp,
          },
          {
            label: "Safety Events",
            icon: ShieldAlert,
            path: trialPath("safety-events"),
          },
        ]
      : [];

  const isTrialItemActive = (
    item: NavigationItem
  ) => {
    const pathname = location.pathname;

    if (!activeTrialId) {
      return false;
    }

    const base =
      `/trials/${activeTrialId}`;

    switch (item.label) {
      case "Overview":
        return (
          pathname === base ||
          pathname === `${base}/`
        );

      case "Sites":
        return pathname.startsWith(
          `${base}/sites`
        );

      case "Participants":
        return pathname.startsWith(
          `${base}/participants`
        );

      case "Milestones":
        return pathname.startsWith(
          `${base}/milestones`
        );

      case "Monitoring":
        return pathname.startsWith(
          `${base}/monitoring`
        );

      case "Protocol Deviations":
        return pathname.startsWith(
          `${base}/deviations`
        );

      case "Data Queries":
        return pathname.startsWith(
          `${base}/data-queries`
        );

      case "Recruitment":
        return pathname.startsWith(
          `${base}/recruitment`
        );

      case "Safety Events":
        return pathname.startsWith(
          `${base}/safety-events`
        );

      default:
        return false;
    }
  };

  const renderNavigationItem = (
    item: NavigationItem,
    isTrialItem = false
  ) => {
    const Icon = item.icon;

    return (
      <NavLink
        key={item.label}
        to={item.path}
        onClick={onClose}
        className="
          group relative
          flex items-center gap-3
          rounded-xl
          px-3 py-2.5
          text-[13px]
          font-medium
          text-slate-400
          transition-all
          duration-200
          hover:bg-white/5
          hover:text-white
        "
      >
        {({ isActive }) => {
          const itemIsActive =
            isTrialItem
              ? isTrialItemActive(item)
              : isActive;

          return (
            <>
              {itemIsActive && (
                <span
                  className="
                    absolute left-0 top-1/2
                    h-6 w-0.5
                    -translate-y-1/2
                    rounded-full
                    bg-cyan-400
                  "
                />
              )}

              <span
                className={`
                  flex h-8 w-8 shrink-0
                  items-center justify-center
                  rounded-lg
                  transition-all duration-200
                  ${
                    itemIsActive
                      ? `
                        bg-cyan-400/15
                        text-cyan-300
                      `
                      : `
                        bg-white/5
                        text-slate-500
                        group-hover:bg-white/10
                        group-hover:text-cyan-300
                      `
                  }
                `}
              >
                <Icon
                  size={17}
                  strokeWidth={
                    itemIsActive ? 2.2 : 1.8
                  }
                />
              </span>

              <span className="flex-1 truncate">
                {item.label}
              </span>

              {itemIsActive && (
                <ChevronRight
                  size={14}
                  className="text-cyan-400"
                />
              )}
            </>
          );
        }}
      </NavLink>
    );
  };

  return (
    <>
      {/* =====================================================
          MOBILE OVERLAY
      ====================================================== */}

      {open && (
        <div
          className="
            fixed inset-0 z-40
            bg-slate-950/50
            backdrop-blur-sm
            lg:hidden
          "
          onClick={onClose}
        />
      )}

      {/* =====================================================
          SIDEBAR
      ====================================================== */}

      <aside
        className={`
          app-sidebar
          fixed left-0 top-0 z-50
          flex h-screen w-64 flex-col
          overflow-hidden

          border-r border-white/10

          bg-[#0B2239]
          text-white

          shadow-2xl

          transition-transform
          duration-300
          ease-out

          lg:translate-x-0

          ${
            open
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >

        {/* ===================================================
            BRAND
        ==================================================== */}

        <div
          className="
            flex h-16 shrink-0
            items-center justify-between
            border-b border-white/10
            px-5
          "
        >
          <div className="flex items-center gap-3">

            <div
              className="
                relative
                flex h-10 w-10
                items-center justify-center
                rounded-xl
                bg-cyan-600
                text-white
                shadow-lg
                shadow-cyan-950/30
              "
            >
              <Stethoscope
                size={21}
                strokeWidth={2.2}
              />

              <span
                className="
                  absolute
                  -right-0.5 -top-0.5
                  h-2.5 w-2.5
                  rounded-full
                  border-2
                  border-[#0B2239]
                  bg-emerald-400
                "
              />
            </div>

            <div className="min-w-0">

              <h1
                className="
                  truncate
                  text-sm
                  font-bold
                  tracking-wide
                  text-white
                "
              >
                AIIA CTMS
              </h1>

              <p
                className="
                  mt-0.5
                  truncate
                  text-[10px]
                  font-medium
                  text-slate-400
                "
              >
                Clinical Trial Management
              </p>

            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="
              rounded-lg
              p-1.5
              text-slate-400
              transition
              hover:bg-white/10
              hover:text-white
              lg:hidden
            "
          >
            <X size={19} />
          </button>
        </div>


        {/* ===================================================
            WORKSPACE INDICATOR
        ==================================================== */}

        <div
          className="
            border-b
            border-white/[0.07]
            px-4 py-3
          "
        >
          <div
            className="
              flex items-center justify-between
              rounded-lg
              border border-white/[0.07]
              bg-white/[0.035]
              px-3 py-2
            "
          >
            <div
              className="
                flex min-w-0
                items-center gap-2.5
              "
            >

              <div
                className="
                  flex h-7 w-7 shrink-0
                  items-center justify-center
                  rounded-md
                  bg-cyan-500/10
                  text-cyan-400
                "
              >
                <Activity size={14} />
              </div>

              <div className="min-w-0">

                <p
                  className="
                    text-[9px]
                    font-semibold
                    uppercase
                    tracking-wider
                    text-slate-500
                  "
                >
                  Workspace
                </p>

                <p
                  className="
                    truncate
                    text-xs
                    font-medium
                    text-slate-200
                  "
                >
                  Clinical Research
                </p>

              </div>
            </div>

            <ChevronDown
              size={14}
              className="shrink-0 text-slate-600"
            />
          </div>
        </div>


        {/* ===================================================
            NAVIGATION
        ==================================================== */}

        <nav
          className="
            flex-1
            overflow-y-auto
            px-3 py-5

            [scrollbar:none]
            [&::-webkit-scrollbar]:hidden
          "
        >

          {/* Workspace */}

          <p
            className="
              mb-3 px-3
              text-[9px]
              font-bold
              uppercase
              tracking-[0.18em]
              text-slate-500
            "
          >
            Workspace
          </p>

          <div className="space-y-1">

            {globalItems.map((item) =>
              renderNavigationItem(item)
            )}

          </div>


          {/* Selected trial */}

          {hasActiveTrial && (
            <div className="mt-7">

              <div
                className="
                  mb-3
                  flex items-center justify-between
                  px-3
                "
              >

                <p
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.18em]
                    text-slate-500
                  "
                >
                  Selected Trial
                </p>

                <span
                  className="
                    h-1.5 w-1.5
                    rounded-full
                    bg-cyan-400
                  "
                />

              </div>

              <div className="space-y-1">

                {trialItems.map((item) =>
                  renderNavigationItem(
                    item,
                    true
                  )
                )}

              </div>

            </div>
          )}


          {/* No active trial */}

          {!hasActiveTrial && (
            <div className="mt-7 px-3">

              <div
                className="
                  rounded-xl
                  border border-white/[0.07]
                  bg-white/[0.035]
                  p-3.5
                "
              >

                <p
                  className="
                    text-[10px]
                    font-semibold
                    uppercase
                    tracking-wider
                    text-slate-500
                  "
                >
                  Trial Workspace
                </p>

                <p
                  className="
                    mt-1.5
                    text-[11px]
                    leading-4
                    text-slate-400
                  "
                >
                  Open a trial to access sites,
                  participants, milestones,
                  monitoring, deviations,
                  queries and safety events.
                </p>

              </div>

            </div>
          )}

        </nav>


        {/* ===================================================
            SYSTEM STATUS
        ==================================================== */}

        <div
          className="
            shrink-0
            border-t border-white/10
            p-4
          "
        >

          <div
            className="
              rounded-xl
              border border-white/[0.07]
              bg-white/[0.035]
              p-3.5
            "
          >

            <div className="flex items-center gap-2">

              <span className="relative flex h-2.5 w-2.5">

                <span
                  className="
                    absolute
                    inline-flex
                    h-full w-full
                    animate-ping
                    rounded-full
                    bg-emerald-400
                    opacity-40
                  "
                />

                <span
                  className="
                    relative
                    inline-flex
                    h-2.5 w-2.5
                    rounded-full
                    bg-emerald-400
                  "
                />

              </span>

              <span
                className="
                  text-[11px]
                  font-semibold
                  text-slate-200
                "
              >
                System Operational
              </span>

            </div>

            <p
              className="
                mt-2
                text-[10px]
                leading-4
                text-slate-500
              "
            >
              Secure clinical trial workspace
            </p>

          </div>

        </div>

      </aside>
    </>
  );
}
