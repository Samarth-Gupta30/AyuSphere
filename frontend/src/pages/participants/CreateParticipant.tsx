import { type FormEvent, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Loader2,
  UserPlus,
  UserRound,
} from "lucide-react";

import { useCreateParticipant } from "../../hooks/useParticipants";
import { useSites } from "../../hooks/useSites";

export default function CreateParticipant() {
  const { trialId } = useParams<{ trialId: string }>();
  const navigate = useNavigate();

  const [participantCode, setParticipantCode] = useState("");
  const [siteId, setSiteId] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [consentDate, setConsentDate] = useState("");
  const [screeningDate, setScreeningDate] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const createMutation = useCreateParticipant(trialId ?? "");

  const {
    data: sites = [],
    isLoading: sitesLoading,
  } = useSites(trialId ?? "");

  if (!trialId) {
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
            Trial ID is missing
          </h2>

          <p className="mt-2 text-sm text-secondary">
            The participant cannot be created because
            the trial identifier is missing from the URL.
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

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setErrorMessage("");

    if (!participantCode.trim()) {
      setErrorMessage(
        "Participant code is required."
      );
      return;
    }

    if (!siteId) {
      setErrorMessage("Please select a site.");
      return;
    }

    if (consentGiven && !consentDate) {
      setErrorMessage(
        "Consent date is required when consent is given."
      );
      return;
    }

    try {
      await createMutation.mutateAsync({
        participantCode: participantCode.trim(),
        siteId,
        consentGiven,
        ...(consentDate && { consentDate }),
        ...(screeningDate && { screeningDate }),
      });

      navigate(
        `/trials/${trialId}/participants`
      );
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to create participant."
      );
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div>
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
            <UserPlus className="h-6 w-6 text-cyan-700 dark:text-cyan-300" />
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-primary">
              Add Participant
            </h1>

            <p className="mt-1 text-sm text-secondary">
              Register a participant within this clinical
              trial.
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
        {/* Form heading */}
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
            Participant Registration
          </h2>

          <p className="mt-1 text-xs text-secondary">
            Enter the participant's trial and screening
            information.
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
                  Unable to create participant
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
              <label
                htmlFor="participantCode"
                className="field-label"
              >
                Participant Code
              </label>

              <input
                id="participantCode"
                type="text"
                value={participantCode}
                onChange={(event) =>
                  setParticipantCode(
                    event.target.value
                  )
                }
                placeholder="e.g. P-001"
                className="field-input"
              />

              <p className="mt-1.5 text-xs text-muted">
                This identifier should be unique within
                the trial.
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
                Select the site responsible for this
                participant.
              </p>
            </div>

            {/* Screening Date */}
            <div>
              <label
                htmlFor="screeningDate"
                className="field-label flex items-center gap-2"
              >
                <CalendarDays className="h-4 w-4 text-muted" />
                Screening Date
              </label>

              <input
                id="screeningDate"
                type="date"
                value={screeningDate}
                onChange={(event) =>
                  setScreeningDate(
                    event.target.value
                  )
                }
                className="field-input"
              />

              <p className="mt-1.5 text-xs text-muted">
                Optional screening date.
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
                    consentGiven
                      ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30"
                      : "border-app bg-card hover:bg-hover"
                  }
                `}
              >
                <input
                  type="checkbox"
                  checked={consentGiven}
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

                {consentGiven && (
                  <CheckCircle2 className="ml-auto h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                )}
              </label>
            </div>
          </div>

          {/* Consent Date */}
          {consentGiven && (
            <div className="mt-6 max-w-md">
              <label
                htmlFor="consentDate"
                className="field-label"
              >
                Consent Date
              </label>

              <input
                id="consentDate"
                type="date"
                value={consentDate}
                onChange={(event) =>
                  setConsentDate(
                    event.target.value
                  )
                }
                className="field-input"
              />
            </div>
          )}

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
                  Participant workflow
                </p>

                <p className="mt-1 text-sm leading-6 text-cyan-800/80 dark:text-cyan-300/80">
                  After registration, the participant can
                  be managed from their participant
                  workspace, including consent, screening,
                  enrollment and scheduled trial visits.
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
            to={`/trials/${trialId}/participants`}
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
              createMutation.isPending ||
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
            {createMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Create Participant
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}