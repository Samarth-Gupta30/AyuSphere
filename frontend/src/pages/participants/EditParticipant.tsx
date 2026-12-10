import { type FormEvent, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Loader2,
  Save,
  UserRound,
  XCircle,
} from "lucide-react";

import {
  useParticipant,
  useUpdateParticipant,
} from "../../hooks/useParticipants";
import { useSites } from "../../hooks/useSites";

export default function EditParticipant() {
  const { trialId, participantId } =
    useParams<{
      trialId: string;
      participantId: string;
    }>();

  const navigate = useNavigate();

  const {
    data: participant,
    isLoading: participantLoading,
    isError: participantError,
    error,
  } = useParticipant(
    trialId ?? "",
    participantId ?? ""
  );

  const {
    data: sites = [],
    isLoading: sitesLoading,
  } = useSites(trialId ?? "");

  const updateMutation =
    useUpdateParticipant(
      trialId ?? "",
      participantId ?? ""
    );

  const [siteId, setSiteId] =
    useState<string>();
  const [consentGiven, setConsentGiven] =
    useState<boolean>();
  const [consentDate, setConsentDate] =
    useState<string>();
  const [screeningDate, setScreeningDate] =
    useState<string>();
  const [enrollmentDate, setEnrollmentDate] =
    useState<string>();
  const [withdrawalDate, setWithdrawalDate] =
    useState<string>();
  const [errorMessage, setErrorMessage] =
    useState("");

  const currentSiteId =
    siteId ?? participant?.siteId ?? "";

  const currentConsentGiven =
    consentGiven ??
    participant?.consentGiven ??
    false;

  const currentConsentDate =
    consentDate ??
    toInputDate(participant?.consentDate);

  const currentScreeningDate =
    screeningDate ??
    toInputDate(participant?.screeningDate);

  const currentEnrollmentDate =
    enrollmentDate ??
    toInputDate(participant?.enrollmentDate);

  const currentWithdrawalDate =
    withdrawalDate ??
    toInputDate(participant?.withdrawalDate);

  if (!trialId || !participantId) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div
          className="
            max-w-md
            rounded-2xl
            border
            border-red-200
            bg-card
            p-8
            text-center
            shadow-sm
            dark:border-red-800
          "
        >
          <div
            className="
              mx-auto
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-xl
              bg-red-50
              dark:bg-red-950/40
            "
          >
            <UserRound className="h-6 w-6 text-red-500 dark:text-red-400" />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-primary">
            Invalid participant URL
          </h2>

          <p className="mt-2 text-sm leading-6 text-secondary">
            The trial or participant identifier is
            missing from the URL.
          </p>

          <Link
            to="/trials"
            className="
              mt-6
              inline-flex
              items-center
              gap-2
              rounded-xl
              bg-[#0B2239]
              px-5
              py-2.5
              text-sm
              font-medium
              text-white
              transition
              hover:bg-[#123552]
            "
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Trials
          </Link>
        </div>
      </div>
    );
  }

  const participantPath =
    `/trials/${trialId}/participants/${participantId}`;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setErrorMessage("");

    if (!currentSiteId) {
      setErrorMessage(
        "Please select a site."
      );
      return;
    }

    if (
      currentConsentGiven &&
      !currentConsentDate
    ) {
      setErrorMessage(
        "Consent date is required when consent is given."
      );
      return;
    }

    if (
      currentEnrollmentDate &&
      currentScreeningDate &&
      currentEnrollmentDate <
        currentScreeningDate
    ) {
      setErrorMessage(
        "Enrollment date cannot be earlier than the screening date."
      );
      return;
    }

    if (
      currentWithdrawalDate &&
      currentEnrollmentDate &&
      currentWithdrawalDate <
        currentEnrollmentDate
    ) {
      setErrorMessage(
        "Withdrawal date cannot be earlier than the enrollment date."
      );
      return;
    }

    try {
      await updateMutation.mutateAsync({
        siteId: currentSiteId,
        consentGiven: currentConsentGiven,
        consentDate:
          currentConsentDate || null,
        screeningDate:
          currentScreeningDate || null,
        enrollmentDate:
          currentEnrollmentDate || null,
        withdrawalDate:
          currentWithdrawalDate || null,
      });

      navigate(participantPath);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to update participant."
      );
    }
  }

  if (participantLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-secondary">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-600 dark:text-cyan-400" />

          <p className="text-sm">
            Loading participant information...
          </p>
        </div>
      </div>
    );
  }

  if (participantError || !participant) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to load participant information.";

    return (
      <div className="space-y-5">
        <Link
          to={`/trials/${trialId}/participants`}
          className="
            inline-flex
            items-center
            gap-2
            text-sm
            font-medium
            text-secondary
            transition
            hover:text-cyan-700
            dark:hover:text-cyan-300
          "
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Participants
        </Link>

        <div className="rounded-2xl border border-red-200 bg-card p-8 shadow-sm dark:border-red-800">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-red-50 p-3 dark:bg-red-950/40">
              <XCircle className="h-6 w-6 text-red-500 dark:text-red-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-primary">
                Unable to load participant
              </h2>

              <p className="mt-1 text-sm text-secondary">
                {message}
              </p>

              <Link
                to={`/trials/${trialId}/participants`}
                className="
                  mt-5
                  inline-flex
                  rounded-xl
                  border
                  border-app
                  bg-card
                  px-4
                  py-2
                  text-sm
                  font-medium
                  text-secondary
                  transition
                  hover:bg-hover
                "
              >
                Go to Participants
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <Link
          to={participantPath}
          className="
            inline-flex
            items-center
            gap-2
            text-sm
            font-medium
            text-secondary
            transition
            hover:text-cyan-700
            dark:hover:text-cyan-300
          "
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Participant
        </Link>

        <div className="mt-5 flex items-start gap-4">
          <div
            className="
              flex
              h-12
              w-12
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-cyan-50
              dark:bg-cyan-950/40
            "
          >
            <UserRound className="h-6 w-6 text-cyan-700 dark:text-cyan-300" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-cyan-700 dark:text-cyan-300">
                Participant
              </span>

              <span className="text-xs text-muted">
                /
              </span>

              <span className="text-xs font-medium text-secondary">
                {participant.participantCode}
              </span>
            </div>

            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-primary">
              Edit Participant
            </h1>

            <p className="mt-1 text-sm text-secondary">
              Update participant site, consent and
              clinical timeline information.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="
          overflow-hidden
          rounded-2xl
          border
          border-app
          bg-card
          shadow-sm
        "
      >
        <div
          className="
            border-b
            border-subtle
            bg-hover
            px-5
            py-5
            md:px-6
          "
        >
          <h2 className="text-base font-semibold text-primary">
            Participant Information
          </h2>

          <p className="mt-1 text-xs text-secondary">
            Update the participant's operational and
            clinical information.
          </p>
        </div>

        <div className="p-5 md:p-6">
          {errorMessage && (
            <div
              className="
                mb-6
                flex
                items-start
                gap-3
                rounded-xl
                border
                border-red-200
                bg-red-50
                p-4
                dark:border-red-800
                dark:bg-red-950/40
              "
            >
              <div
                className="
                  mt-0.5
                  flex
                  h-7
                  w-7
                  shrink-0
                  items-center
                  justify-center
                  rounded-lg
                  bg-card
                "
              >
                <span className="text-sm font-bold text-red-600 dark:text-red-400">
                  !
                </span>
              </div>

              <div>
                <p className="text-sm font-semibold text-red-800 dark:text-red-300">
                  Unable to update participant
                </p>

                <p className="mt-0.5 text-sm text-red-700 dark:text-red-300">
                  {errorMessage}
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            {/* Participant Code */}
            <div>
              <label className="field-label">
                Participant Code
              </label>

              <div className="rounded-xl border border-app bg-hover px-3.5 py-2.5 text-sm font-medium text-primary">
                {participant.participantCode}
              </div>

              <p className="mt-1.5 text-xs text-muted">
                Participant codes cannot be changed after
                registration.
              </p>
            </div>

            {/* Status */}
            <div>
              <label className="field-label">
                Current Status
              </label>

              <div className="rounded-xl border border-app bg-hover px-3.5 py-2.5 text-sm font-semibold text-primary">
                {participant.status.replace(
                  /_/g,
                  " "
                )}
              </div>

              <p className="mt-1.5 text-xs text-muted">
                Lifecycle status is managed from the
                participant workspace.
              </p>
            </div>

            {/* Site */}
            <div>
              <label
                htmlFor="siteId"
                className="field-label"
              >
                Trial Site
              </label>

              {sitesLoading ? (
                <div
                  className="
                    flex
                    h-11
                    items-center
                    gap-2
                    rounded-xl
                    border
                    border-app
                    bg-hover
                    px-3.5
                    text-sm
                    text-secondary
                  "
                >
                  <Loader2 className="h-4 w-4 animate-spin text-cyan-600 dark:text-cyan-400" />
                  Loading sites...
                </div>
              ) : (
                <select
                  id="siteId"
                  value={siteId}
                  onChange={(event) =>
                    setSiteId(event.target.value)
                  }
                  className="field-input"
                >
                  <option value="">
                    Select trial site
                  </option>

                  {sites.map((site) => (
                    <option
                      key={site.id}
                      value={site.id}
                    >
                      {site.name}
                    </option>
                  ))}
                </select>
              )}

              <p className="mt-1.5 text-xs text-muted">
                Update the site responsible for this
                participant.
              </p>
            </div>

            {/* Consent */}
            <div>
              <label className="field-label">
                Informed Consent
              </label>

              <label
                className={`
                  flex
                  cursor-pointer
                  items-center
                  gap-3
                  rounded-xl
                  border
                  px-4
                  py-3
                  transition
                  ${
                    currentConsentGiven
                      ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30"
                      : "border-app bg-card hover:bg-hover"
                  }
                `}
              >
                <input
                  type="checkbox"
                  checked={currentConsentGiven}
                  onChange={(event) =>
                    setConsentGiven(
                      event.target.checked
                    )
                  }
                  className="
                    h-4
                    w-4
                    rounded
                    border-app
                    text-cyan-600
                    focus:ring-cyan-500
                  "
                />

                <div>
                  <p className="text-sm font-medium text-primary">
                    Consent has been given
                  </p>

                  <p className="text-xs text-secondary">
                    Mark when informed consent has been
                    documented.
                  </p>
                </div>

                {currentConsentGiven && (
                  <CheckCircle2 className="ml-auto h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                )}
              </label>
            </div>

            <DateField
              id="screeningDate"
              label="Screening Date"
              value={currentScreeningDate}
              onChange={setScreeningDate}
              icon={
                <CalendarDays className="h-4 w-4 text-muted" />
              }
              description="Date when participant screening was performed."
            />

            <DateField
              id="consentDate"
              label="Consent Date"
              value={currentConsentDate}
              onChange={setConsentDate}
              description="Date when informed consent was documented."
            />

            <DateField
              id="enrollmentDate"
              label="Enrollment Date"
              value={currentEnrollmentDate}
              onChange={setEnrollmentDate}
              description="Date when the participant entered the trial."
            />

            <DateField
              id="withdrawalDate"
              label="Withdrawal Date"
              value={currentWithdrawalDate}
              onChange={setWithdrawalDate}
              description="Date when the participant withdrew, if applicable."
            />
          </div>

          {/* Information note */}
          <div
            className="
              mt-8
              rounded-xl
              border
              border-cyan-200
              bg-cyan-50
              p-4
              dark:border-cyan-800
              dark:bg-cyan-950/30
            "
          >
            <div className="flex items-start gap-3">
              <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-cyan-700 dark:text-cyan-300" />

              <div>
                <p className="text-sm font-semibold text-cyan-900 dark:text-cyan-200">
                  Lifecycle status
                </p>

                <p className="mt-1 text-sm leading-6 text-cyan-800/80 dark:text-cyan-300/80">
                  Participant status changes such as
                  eligibility, enrollment, withdrawal and
                  completion should be performed from the
                  participant workspace so that each
                  lifecycle transition can be tracked
                  separately.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div
          className="
            flex
            flex-col-reverse
            gap-3
            border-t
            border-subtle
            bg-hover
            px-5
            py-4
            sm:flex-row
            sm:justify-end
            md:px-6
          "
        >
          <Link
            to={participantPath}
            className="
              inline-flex
              items-center
              justify-center
              rounded-xl
              border
              border-app
              bg-card
              px-5
              py-2.5
              text-sm
              font-medium
              text-secondary
              transition
              hover:bg-hover
            "
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={
              updateMutation.isPending ||
              sitesLoading
            }
            className="
              inline-flex
              items-center
              justify-center
              gap-2
              rounded-xl
              bg-[#0B2239]
              px-5
              py-2.5
              text-sm
              font-semibold
              text-white
              shadow-sm
              transition
              hover:bg-[#123552]
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {updateMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

function DateField({
  id,
  label,
  value,
  onChange,
  description,
  icon,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  description: string;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="field-label flex items-center gap-2"
      >
        {icon}
        {label}
      </label>

      <input
        id={id}
        type="date"
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="field-input"
      />

      <p className="mt-1.5 text-xs text-muted">
        {description}
      </p>
    </div>
  );
}

function toInputDate(
  date?: string | null
) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (
    Number.isNaN(parsedDate.getTime())
  ) {
    return "";
  }

  const year = parsedDate.getFullYear();

  const month = String(
    parsedDate.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    parsedDate.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}