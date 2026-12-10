import {
  ArrowLeft,
  Mail,
  UserPlus,
  Users,
  X,
} from "lucide-react";

import { useState } from "react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  useAddTrialMember,
  useRemoveTrialMember,
  useTrialMembers,
} from "../../hooks/useTrials";

export default function TrialMembers() {
  const { trialId } = useParams<{
    trialId: string;
  }>();

  const navigate = useNavigate();

  const [userId, setUserId] = useState("");

  const {
    data: members,
    isLoading,
    isError,
  } = useTrialMembers(trialId);

  const addMember = useAddTrialMember(
    trialId!
  );

  const removeMember = useRemoveTrialMember(
    trialId!
  );

  /* =========================================================
     INVALID TRIAL
  ========================================================== */

  if (!trialId) {
    return (
      <div
        className="
          rounded-xl
          border
          border-red-200
          bg-red-50
          p-5
          text-sm
          text-red-700
          dark:border-red-800
          dark:bg-red-950/40
          dark:text-red-300
        "
      >
        Invalid trial.
      </div>
    );
  }

  /* =========================================================
     ADD MEMBER
  ========================================================== */

  const handleAdd = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!userId.trim()) return;

    try {
      await addMember.mutateAsync({
        userId: userId.trim(),
      });

      setUserId("");
    } catch (error) {
      console.error(error);
    }
  };

  /* =========================================================
     REMOVE MEMBER
  ========================================================== */

  const handleRemove = async (
    userId: string
  ) => {
    const confirmed = window.confirm(
      "Remove this member from the trial?"
    );

    if (!confirmed) return;

    try {
      await removeMember.mutateAsync(
        userId
      );
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-7">
      {/* =====================================================
          HEADER
      ====================================================== */}

      <section>
        <button
          type="button"
          onClick={() =>
            navigate(`/trials/${trialId}`)
          }
          className="
            mb-5
            flex
            items-center
            gap-2
            text-sm
            font-semibold
            text-secondary
            transition
            hover:text-cyan-700
            dark:hover:text-cyan-300
          "
        >
          <ArrowLeft size={16} />
          Back to Trial
        </button>

        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span
                className="
                  rounded-md
                  bg-cyan-50
                  px-2
                  py-1
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-wider
                  text-cyan-700
                  dark:bg-cyan-950/40
                  dark:text-cyan-300
                "
              >
                Trial Administration
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-primary md:text-3xl">
              Trial Members
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-secondary">
              Manage the users assigned to this clinical
              trial and control who participates in its
              operational workspace.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-muted">
            <Users size={15} />

            {members?.length ?? 0}{" "}
            {members?.length === 1
              ? "Member"
              : "Members"}
          </div>
        </div>
      </section>

      {/* =====================================================
          ADD MEMBER
      ====================================================== */}

      <section className="rounded-xl border border-app bg-card shadow-sm">
        <div className="border-b border-subtle px-5 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <div
              className="
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-lg
                bg-cyan-50
                text-cyan-700
                dark:bg-cyan-950/40
                dark:text-cyan-300
              "
            >
              <UserPlus size={17} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-primary">
                Add Trial Member
              </h2>

              <p className="mt-0.5 text-xs text-muted">
                Assign an existing user to this trial.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 md:p-6">
          <form
            onSubmit={handleAdd}
            className="flex flex-col gap-3 md:flex-row"
          >
            <div className="relative flex-1">
              <Users
                size={16}
                className="
                  pointer-events-none
                  absolute
                  left-3.5
                  top-1/2
                  -translate-y-1/2
                  text-muted
                "
              />

              <input
                value={userId}
                onChange={(e) =>
                  setUserId(e.target.value)
                }
                placeholder="Enter User ID"
                className="
                  field-input
                  h-11
                  rounded-xl
                  pl-10
                  pr-4
                "
              />
            </div>

            <button
              type="submit"
              disabled={
                addMember.isPending ||
                !userId.trim()
              }
              className="
                inline-flex
                h-11
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-[#0F2A43]
                px-5
                text-sm
                font-semibold
                text-white
                transition
                hover:bg-[#123653]
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <UserPlus size={16} />

              {addMember.isPending
                ? "Adding..."
                : "Add Member"}
            </button>
          </form>

          {addMember.isError && (
            <div
              className="
                mt-3
                flex
                items-center
                gap-2
                rounded-lg
                border
                border-red-200
                bg-red-50
                px-3
                py-2.5
                text-xs
                font-medium
                text-red-600
                dark:border-red-800
                dark:bg-red-950/40
                dark:text-red-300
              "
            >
              <X size={14} />
              Failed to add member. Please check
              the User ID and try again.
            </div>
          )}
        </div>
      </section>

      {/* =====================================================
          MEMBERS
      ====================================================== */}

      <section className="rounded-xl border border-app bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-subtle px-5 py-4 md:px-6">
          <div>
            <h2 className="text-sm font-bold text-primary">
              Current Members
            </h2>

            <p className="mt-0.5 text-xs text-muted">
              Users currently assigned to this trial.
            </p>
          </div>

          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-hover text-secondary">
            <Users size={15} />
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="divide-y divide-(--color-border-subtle)]">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex items-center justify-between px-5 py-5 md:px-6"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 animate-pulse rounded-xl bg-hover" />

                  <div className="space-y-2">
                    <div className="h-3.5 w-32 animate-pulse rounded bg-hover" />
                    <div className="h-3 w-44 animate-pulse rounded bg-hover" />
                  </div>
                </div>

                <div className="h-8 w-20 animate-pulse rounded-lg bg-hover" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {isError && (
          <div className="p-8 text-center">
            <div
              className="
                mx-auto
                flex
                h-11
                w-11
                items-center
                justify-center
                rounded-xl
                bg-red-50
                text-red-500
                dark:bg-red-950/40
                dark:text-red-300
              "
            >
              <X size={18} />
            </div>

            <h3 className="mt-3 text-sm font-bold text-primary">
              Failed to load members
            </h3>

            <p className="mt-1 text-xs text-secondary">
              Please refresh the page and try again.
            </p>
          </div>
        )}

        {/* Empty */}
        {!isLoading &&
          !isError &&
          (!members ||
            members.length === 0) && (
            <div className="p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-hover text-secondary">
                <Users size={22} />
              </div>

              <h3 className="mt-4 text-sm font-bold text-primary">
                No members assigned
              </h3>

              <p className="mx-auto mt-1.5 max-w-sm text-xs leading-5 text-secondary">
                Add a coordinator or monitor to begin
                assigning users to this trial.
              </p>
            </div>
          )}

        {/* Members */}
        {!isLoading &&
          !isError &&
          members &&
          members.length > 0 && (
            <div className="divide-y divide-(--color-border-subtle)]">
              {members.map((member) => {
                const displayName =
                  member.user?.name ||
                  member.user?.email ||
                  member.userId;

                return (
                  <div
                    key={member.id}
                    className="
                      flex
                      flex-col
                      justify-between
                      gap-4
                      px-5
                      py-5
                      transition-colors
                      hover:bg-hover
                      md:flex-row
                      md:items-center
                      md:px-6
                    "
                  >
                    {/* User information */}
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F2A43] text-xs font-bold text-white">
                        {getInitials(
                          displayName
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-primary">
                          {displayName}
                        </p>

                        {member.user?.name &&
                          member.user.email && (
                            <div className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                              <Mail size={12} />

                              <span className="truncate">
                                {member.user.email}
                              </span>
                            </div>
                          )}

                        <p className="mt-1 text-[10px] font-medium text-muted">
                          User ID: {member.userId}
                        </p>
                      </div>
                    </div>

                    {/* Role + action */}
                    <div className="flex items-center gap-3">
                      {member.user?.role && (
                        <span
                          className="
                            rounded-full
                            bg-hover
                            px-3
                            py-1.5
                            text-[10px]
                            font-bold
                            uppercase
                            tracking-wide
                            text-secondary
                          "
                        >
                          {member.user.role}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          handleRemove(
                            member.userId
                          )
                        }
                        disabled={
                          removeMember.isPending
                        }
                        className="
                          rounded-xl
                          border
                          border-red-200
                          bg-card
                          px-3.5
                          py-2
                          text-xs
                          font-semibold
                          text-red-600
                          transition
                          hover:bg-red-50
                          disabled:cursor-not-allowed
                          disabled:opacity-50
                          dark:border-red-800
                          dark:text-red-400
                          dark:hover:bg-red-950/30
                        "
                      >
                        {removeMember.isPending
                          ? "Removing..."
                          : "Remove"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
      </section>
    </div>
  );
}

/* =============================================================
   HELPERS
============================================================= */

function getInitials(
  value: string
): string {
  const cleaned = value.trim();

  if (!cleaned) {
    return "U";
  }

  const parts = cleaned.split(/\s+/);

  if (parts.length === 1) {
    return parts[0]
      .slice(0, 2)
      .toUpperCase();
  }

  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}