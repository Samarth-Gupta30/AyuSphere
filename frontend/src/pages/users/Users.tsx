import { useState } from "react";

import {
  CheckCircle2,
  Search,
  Shield,
  UserCheck,
  UserCog,
  UserX,
} from "lucide-react";

import {
  useDisableUser,
  useEnableUser,
  useUsers,
} from "../../hooks/useUsers";

import type {
  UserRole,
} from "../../api/user.api";
import { useAuth } from "../../context/useAuth";


const roleLabels: Record<UserRole, string> = {
  ADMIN: "Administrator",
  COORDINATOR: "Coordinator",
  MONITOR: "Monitor",
};

function getRoleIcon(role: UserRole) {
  switch (role) {
    case "ADMIN":
      return Shield;

    case "COORDINATOR":
      return UserCog;

    case "MONITOR":
      return UserCheck;

    default:
      return UserCog;
  }
}

export default function Users() {
  /*
   * ----------------------------------------------------------
   * Current authenticated user
   * ----------------------------------------------------------
   */

  const { user: currentUser } = useAuth();

  /*
   * ----------------------------------------------------------
   * Filters
   * ----------------------------------------------------------
   */

  const [search, setSearch] = useState("");

  const [role, setRole] = useState<
    UserRole | ""
  >("");

  /*
   * ----------------------------------------------------------
   * Users query
   * ----------------------------------------------------------
   */

  const {
    data: users = [],
    isLoading,
    isError,
  } = useUsers({
    search: search || undefined,
    role: role || undefined,
  });

  /*
   * ----------------------------------------------------------
   * Mutations
   * ----------------------------------------------------------
   */

  const disableMutation =
    useDisableUser();

  const enableMutation =
    useEnableUser();

  /*
   * ----------------------------------------------------------
   * Disable / Enable user
   * ----------------------------------------------------------
   */

  const handleToggleStatus = async (
    userId: string,
    isActive: boolean
  ) => {
    try {
      if (isActive) {
        await disableMutation.mutateAsync(
          userId
        );
      } else {
        await enableMutation.mutateAsync(
          userId
        );
      }
    } catch {
      /*
       * Axios / global error handling can
       * handle the actual error.
       */
    }
  };

  const isUpdating =
    disableMutation.isPending ||
    enableMutation.isPending;

  /*
   * ----------------------------------------------------------
   * UI
   * ----------------------------------------------------------
   */

  return (
    <div className="space-y-6">

      {/* ======================================================
          HEADER
      ======================================================= */}

      <div>
        <div className="flex items-center gap-3">

          <div
            className="
              flex h-10 w-10
              items-center justify-center
              rounded-xl
              bg-cyan-500/10
              text-cyan-500
              dark:text-cyan-400
            "
          >
            <UserCog
              size={20}
              strokeWidth={2}
            />
          </div>

          <div>
            <h1
              className="
                text-xl
                font-semibold
                text-slate-900
                dark:text-white
              "
            >
              Users
            </h1>

            <p
              className="
                mt-0.5
                text-sm
                text-slate-500
                dark:text-slate-400
              "
            >
              Manage system users and account access
            </p>
          </div>

        </div>
      </div>


      {/* ======================================================
          FILTER BAR
      ======================================================= */}

      <div
        className="
          rounded-xl
          border
          border-slate-200
          bg-white
          p-4
          shadow-sm
          dark:border-slate-800
          dark:bg-slate-900
        "
      >

        <div
          className="
            flex
            flex-col
            gap-3
            md:flex-row
          "
        >

          {/* Search */}

          <div className="relative flex-1">

            <Search
              size={17}
              className="
                absolute
                left-3
                top-1/2
                -translate-y-1/2
                text-slate-400
              "
            />

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search by name or email..."
              className="
                h-10
                w-full
                rounded-lg
                border
                border-slate-200
                bg-slate-50
                pl-9
                pr-3
                text-sm
                text-slate-900
                outline-none
                transition

                focus:border-cyan-400
                focus:ring-2
                focus:ring-cyan-400/10

                dark:border-slate-700
                dark:bg-slate-950
                dark:text-white
              "
            />

          </div>


          {/* Role filter */}

          <select
            value={role}
            onChange={(event) =>
              setRole(
                event.target.value as
                  | UserRole
                  | ""
              )
            }
            className="
              h-10
              rounded-lg
              border
              border-slate-200
              bg-slate-50
              px-3
              text-sm
              text-slate-700
              outline-none

              focus:border-cyan-400

              dark:border-slate-700
              dark:bg-slate-950
              dark:text-slate-300
            "
          >
            <option value="">
              All roles
            </option>

            <option value="ADMIN">
              Administrator
            </option>

            <option value="COORDINATOR">
              Coordinator
            </option>

            <option value="MONITOR">
              Monitor
            </option>
          </select>

        </div>

      </div>


      {/* ======================================================
          USERS TABLE
      ======================================================= */}

      <div
        className="
          overflow-hidden
          rounded-xl
          border
          border-slate-200
          bg-white
          shadow-sm
          dark:border-slate-800
          dark:bg-slate-900
        "
      >

        {/* Loading */}

        {isLoading && (
          <div
            className="
              flex
              min-h-64
              items-center
              justify-center
            "
          >
            <p
              className="
                text-sm
                text-slate-500
                dark:text-slate-400
              "
            >
              Loading users...
            </p>
          </div>
        )}


        {/* Error */}

        {isError && (
          <div
            className="
              flex
              min-h-64
              items-center
              justify-center
            "
          >
            <p
              className="
                text-sm
                text-red-500
              "
            >
              Failed to load users.
            </p>
          </div>
        )}


        {/* Empty */}

        {!isLoading &&
          !isError &&
          users.length === 0 && (

            <div
              className="
                flex
                min-h-64
                flex-col
                items-center
                justify-center
                px-6
                text-center
              "
            >

              <div
                className="
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  rounded-xl
                  bg-slate-100
                  text-slate-400
                  dark:bg-slate-800
                "
              >
                <UserX size={21} />
              </div>

              <h3
                className="
                  mt-4
                  text-sm
                  font-semibold
                  text-slate-900
                  dark:text-white
                "
              >
                No users found
              </h3>

              <p
                className="
                  mt-1
                  text-xs
                  text-slate-500
                  dark:text-slate-400
                "
              >
                Try changing your search
                or role filter.
              </p>

            </div>
          )}


        {/* Users */}

        {!isLoading &&
          !isError &&
          users.length > 0 && (

            <div className="overflow-x-auto">

              <table
                className="
                  w-full
                  min-w-190
                "
              >

                {/* Table header */}

                <thead>

                  <tr
                    className="
                      border-b
                      border-slate-200
                      bg-slate-50/80
                      dark:border-slate-800
                      dark:bg-slate-950/40
                    "
                  >

                    <th
                      className="
                        px-5
                        py-3
                        text-left
                        text-[11px]
                        font-semibold
                        uppercase
                        tracking-wider
                        text-slate-500
                      "
                    >
                      User
                    </th>

                    <th
                      className="
                        px-5
                        py-3
                        text-left
                        text-[11px]
                        font-semibold
                        uppercase
                        tracking-wider
                        text-slate-500
                      "
                    >
                      Role
                    </th>

                    <th
                      className="
                        px-5
                        py-3
                        text-left
                        text-[11px]
                        font-semibold
                        uppercase
                        tracking-wider
                        text-slate-500
                      "
                    >
                      Status
                    </th>

                    <th
                      className="
                        px-5
                        py-3
                        text-right
                        text-[11px]
                        font-semibold
                        uppercase
                        tracking-wider
                        text-slate-500
                      "
                    >
                      Action
                    </th>

                  </tr>

                </thead>


                {/* Table body */}

                <tbody>

                  {users.map((user) => {

                    const RoleIcon =
                      getRoleIcon(
                        user.role
                      );

                    /*
                     * Prevent the current admin from
                     * disabling their own account.
                     */

                    const isSelf =
                      currentUser?.id ===
                      user.id;

                    return (

                      <tr
                        key={user.id}
                        className="
                          border-b
                          border-slate-100
                          last:border-0
                          dark:border-slate-800
                        "
                      >

                        {/* User */}

                        <td className="px-5 py-4">

                          <div
                            className="
                              flex
                              items-center
                              gap-3
                            "
                          >

                            <div
                              className="
                                flex
                                h-9
                                w-9
                                shrink-0
                                items-center
                                justify-center
                                rounded-lg
                                bg-cyan-500/10
                                text-sm
                                font-semibold
                                text-cyan-600
                                dark:text-cyan-400
                              "
                            >
                              {user.name
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <div
                              className="
                                min-w-0
                              "
                            >

                              <p
                                className="
                                  truncate
                                  text-sm
                                  font-medium
                                  text-slate-900
                                  dark:text-white
                                "
                              >
                                {user.name}
                              </p>

                              <p
                                className="
                                  truncate
                                  text-xs
                                  text-slate-500
                                  dark:text-slate-400
                                "
                              >
                                {user.email}
                              </p>

                            </div>

                          </div>

                        </td>


                        {/* Role */}

                        <td className="px-5 py-4">

                          <div
                            className="
                              flex
                              items-center
                              gap-2
                            "
                          >

                            <RoleIcon
                              size={15}
                              className="
                                text-slate-400
                              "
                            />

                            <span
                              className="
                                text-sm
                                text-slate-700
                                dark:text-slate-300
                              "
                            >
                              {
                                roleLabels[
                                  user.role
                                ]
                              }
                            </span>

                          </div>

                        </td>


                        {/* Status */}

                        <td className="px-5 py-4">

                          {user.isActive ? (

                            <span
                              className="
                                inline-flex
                                items-center
                                gap-1.5
                                rounded-full
                                bg-emerald-50
                                px-2.5
                                py-1
                                text-xs
                                font-medium
                                text-emerald-700
                                dark:bg-emerald-400/10
                                dark:text-emerald-400
                              "
                            >

                              <CheckCircle2
                                size={13}
                              />

                              Active

                            </span>

                          ) : (

                            <span
                              className="
                                inline-flex
                                items-center
                                gap-1.5
                                rounded-full
                                bg-slate-100
                                px-2.5
                                py-1
                                text-xs
                                font-medium
                                text-slate-500
                                dark:bg-slate-800
                                dark:text-slate-400
                              "
                            >

                              <UserX
                                size={13}
                              />

                              Disabled

                            </span>

                          )}

                        </td>


                        {/* Action */}

                        <td
                          className="
                            px-5
                            py-4
                            text-right
                          "
                        >

                          {isSelf ? (

                            <span
                              className="
                                text-xs
                                font-medium
                                text-slate-400
                              "
                            >
                              Current user
                            </span>

                          ) : (

                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() =>
                                handleToggleStatus(
                                  user.id,
                                  user.isActive
                                )
                              }
                              className={`
                                rounded-lg
                                border
                                px-3
                                py-1.5
                                text-xs
                                font-medium
                                transition
                                disabled:cursor-not-allowed
                                disabled:opacity-50

                                ${
                                  user.isActive
                                    ? `
                                      border-red-200
                                      text-red-600
                                      hover:bg-red-50

                                      dark:border-red-900/50
                                      dark:text-red-400
                                      dark:hover:bg-red-400/10
                                    `
                                    : `
                                      border-emerald-200
                                      text-emerald-600
                                      hover:bg-emerald-50

                                      dark:border-emerald-900/50
                                      dark:text-emerald-400
                                      dark:hover:bg-emerald-400/10
                                    `
                                }
                              `}
                            >
                              {user.isActive
                                ? "Disable"
                                : "Enable"}
                            </button>

                          )}

                        </td>

                      </tr>

                    );
                  })}

                </tbody>

              </table>

            </div>

          )}

      </div>

    </div>
  );
}