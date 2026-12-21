"use client";

import { trackSchoolEvent } from "./site-analytics";

import {
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Icon } from "@/components/ui/icon";
import * as Select from "@radix-ui/react-select";

// ======================================================
// TYPES AND INTERFACES
// ======================================================

export type AdmissionType = "day_scholar" | "residential";

export interface AdmissionEnquiryFormData {
  parentName: string;
  phone: string;
  email?: string;
  studentName?: string;
  classOfInterest?: string;
  admissionType?: AdmissionType | "";
  academicStream?: string;
  message: string;
}

export type AdmissionOptions = {
  academicYear: string;
  admissionsOpen: boolean;
  enabled: boolean;
  classes: string[];
  types: AdmissionType[];
  streams: string[];
};

type Receipt = {
  reference: string;
  academicYear: string;
};

type SubmissionResponse = {
  success?: boolean;
  data?: Receipt;
  errors?: {
    field: string;
    message: string;
  }[];
};

// ======================================================
// CONSTANTS
// ======================================================

const retryMessage =
  "We couldn't submit your admission enquiry at the moment. Please try again or contact our admissions team directly.";

const typeLabels = {
  day_scholar: "Day Scholar",
  residential: "Residential",
};

const seniorClasses = ["XI", "XII"];

// Class options according to the client requirements

const classGroups = [
  {
    label: "Pre-Primary",
    values: ["Nursery"],
  },
  {
    label: "Primary School",
    values: ["I", "II", "III", "IV", "V"],
  },
  {
    label: "Secondary School",
    values: ["VI", "VII", "VIII", "IX", "X"],
  },
  {
    label: "Senior Secondary School",
    values: ["XI", "XII"],
  },
];

// Admission types according to the client requirements

const approvedTypes: AdmissionType[] = [
  "day_scholar",
  "residential",
];

// Academic streams according to the client requirements

const approvedStreams = [
  "MPC",
  "BiPC",
  "MEC",
  "Commerce",
  "Humanities",
];

const approvedClasses = classGroups.flatMap(
  (group) => group.values
);

// ======================================================
// DROPDOWN OPTIONS
// ======================================================

function getDropdownOptions(options?: AdmissionOptions) {
  const classes = approvedClasses.filter(
    (value) => !options || options.classes.includes(value)
  );

  const types = approvedTypes.filter(
    (value) => !options || options.types.includes(value)
  );

  const streams = approvedStreams.filter(
    (value) => !options || options.streams.includes(value)
  );

  return {
    classes,
    types,
    streams,
  };
}

// ======================================================
// INPUT FIELD CONFIGURATION
// ======================================================

const inputFields = [
  {
    key: "parentName",
    icon: "person",
    label: "Parent / Guardian Name",
    placeholder: "Enter parent or guardian name",
    autoComplete: "name",
    type: "text",
    maxLength: 100,
    required: true,
  },
  {
    key: "phone",
    icon: "phone",
    label: "Phone Number",
    placeholder: "Enter mobile number",
    autoComplete: "tel",
    type: "tel",
    maxLength: 24,
    required: true,
  },
  {
    key: "email",
    icon: "mail",
    label: "Email Address (optional)",
    placeholder: "Enter email address",
    autoComplete: "email",
    type: "email",
    maxLength: 254,
    required: false,
  },
  {
    key: "studentName",
    icon: "graduation",
    label: "Student Name (optional)",
    placeholder: "Enter student name",
    autoComplete: "off",
    type: "text",
    maxLength: 100,
    required: false,
  },
] as const;

const fields = [
  "parentName",
  "phone",
  "email",
  "studentName",
  "classOfInterest",
  "admissionType",
  "academicStream",
  "message",
] as const;

// ======================================================
// ZOD FORM VALIDATION
// ======================================================

function admissionSchema(
  options: AdmissionOptions | undefined
) {
  const allowed = getDropdownOptions(options);

  return z
    .object({
      parentName: z
        .string()
        .trim()
        .min(
          2,
          "Please enter the parent or guardian name."
        )
        .max(100, "Name must not exceed 100 characters."),

      phone: z
        .string()
        .trim()
        .max(24)
        .refine(
          (value) =>
            /^(?:\+91)?[6-9]\d{9}$/.test(
              value.replace(/[\s-]/g, "")
            ),
          "Please enter a valid mobile number."
        ),

      email: z
        .string()
        .trim()
        .max(254)
        .refine(
          (value) =>
            !value || z.email().safeParse(value).success,
          "Please enter a valid email address."
        )
        .optional(),

      studentName: z
        .string()
        .trim()
        .max(
          100,
          "Student name must not exceed 100 characters."
        )
        .optional(),

      classOfInterest: z
        .string()
        .refine(
          (value) =>
            !value || allowed.classes.includes(value),
          "Select an available class."
        )
        .optional(),

      admissionType: z
        .enum(["", "day_scholar", "residential"])
        .refine(
          (value) =>
            !value || allowed.types.includes(value),
          "Select an available admission type."
        )
        .optional(),

      academicStream: z
        .string()
        .refine(
          (value) =>
            !value || allowed.streams.includes(value),
          "Select an available academic stream."
        )
        .optional(),

      message: z
        .string()
        .trim()
        .min(
          10,
          "Please enter a message containing at least 10 characters."
        )
        .max(
          2000,
          "Message must not exceed 2000 characters."
        ),

      // Hidden honeypot field for basic spam protection
      website: z.string().max(0).optional(),
    })
    .refine(
      (value) =>
        !value.academicStream ||
        seniorClasses.includes(
          value.classOfInterest ?? ""
        ),
      {
        path: ["academicStream"],
        message:
          "Academic streams apply to Classes XI and XII.",
      }
    );
}

// ======================================================
// API SUBMISSION
// ======================================================

async function submitAdmission(
  data: AdmissionEnquiryFormData & {
    requestId: string;
    website?: string;
  }
) {
  const response = await fetch(
    "/school-api/public/admissions",
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        "X-SGS-Request": "1",
      },

      body: JSON.stringify(data),

      signal: AbortSignal.timeout(15_000),
    }
  );

  const payload =
    (await response.json()) as SubmissionResponse;

  // Successful enquiry submission

  if (
    (response.status === 201 ||
      response.status === 200) &&
    payload?.success === true &&
    typeof payload.data?.reference === "string" &&
    typeof payload.data.academicYear === "string"
  ) {
    return {
      receipt: payload.data,
    };
  }

  // Backend validation errors

  if (
    response.status === 422 &&
    Array.isArray(payload?.errors) &&
    payload.errors.length
  ) {
    return {
      issues: payload.errors,
    };
  }

  throw new Error(retryMessage);
}

// ======================================================
// MAIN ADMISSION ENQUIRY COMPONENT
// ======================================================

function isCompactViewport() {
  return window.matchMedia("(width < 1024px)").matches;
}

function subscribeToCompactViewport(onChange: () => void) {
  const query = window.matchMedia("(width < 1024px)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function EnquirySubmit({
  available,
  options,
  schoolName,
  whatsappPhone,
  unavailableMessage,
}: {
  available: boolean;
  options?: AdmissionOptions;
  schoolName: string;
  whatsappPhone: string;
  unavailableMessage: string;
}) {
  const id = useId();

  const allowed = getDropdownOptions(options);

  // Enable submission only when admissions are available

  const canSubmit =
    available &&
    options?.enabled === true &&
    options.admissionsOpen === true;

  // Prevent duplicate submissions

  const inFlight = useRef(false);

  const pending = useRef(new Map<string, string>());

  // Submission states

  const adaptDropdown = useSyncExternalStore(subscribeToCompactViewport, isCompactViewport, () => false);
  const [receipt, setReceipt] = useState<Receipt>();

  const [failed, setFailed] = useState(false);

  // React Hook Form configuration

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<
    z.infer<ReturnType<typeof admissionSchema>>
  >({
    resolver: zodResolver(admissionSchema(options)),

    defaultValues: {
      parentName: "",
      phone: "",
      email: "",
      studentName: "",
      classOfInterest: "",
      admissionType: "",
      academicStream: "",
      message: "",
      website: "",
    },
  });

  // Watch selected class

  const selectedClass = useWatch({
    control,
    name: "classOfInterest",
  });

  const selectedAdmissionType = useWatch({
    control,
    name: "admissionType",
  });

  // Academic streams are only applicable to XI and XII

  const senior = seniorClasses.includes(
    selectedClass ?? ""
  );

  // ======================================================
  // ACCESSIBLE VALIDATION ERRORS
  // ======================================================

  const errorProps = (
    key: (typeof fields)[number]
  ) => ({
    "aria-invalid": Boolean(errors[key]),

    "aria-describedby": errors[key]
      ? id + key + "-error"
      : undefined,
  });

  const errorText = (
    key: (typeof fields)[number]
  ) =>
    errors[key] && (
      <p
        className="admission-field-error"
        id={id + key + "-error"}
      >
        {errors[key].message}
      </p>
    );

  // ======================================================
  // HANDLE FORM SUBMISSION
  // ======================================================

  async function send(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!canSubmit || inFlight.current) {
      return;
    }

    inFlight.current = true;

    setFailed(false);
    setReceipt(undefined);

    try {
      await handleSubmit(async (data) => {
        const key = JSON.stringify(data);

        let requestId = pending.current.get(key);

        // Generate a unique request ID

        if (!requestId) {
          requestId = crypto.randomUUID();

          pending.current.set(key, requestId);
        }

        // Submit enquiry to backend

        const result = await submitAdmission({
          ...data,
          requestId,
        });

        // Handle backend validation errors

        if (result.issues) {
          pending.current.delete(key);

          let focused = false;

          for (const issue of result.issues) {
            const field = fields.find(
              (field) => field === issue.field
            );

            if (
              !field ||
              typeof issue.message !== "string"
            ) {
              continue;
            }

            setError(
              field,
              {
                message: issue.message,
              },
              {
                shouldFocus: !focused,
              }
            );

            focused = true;
          }

          if (!focused) {
            setFailed(true);
          }

          return;
        }

        // Successful submission

        pending.current.delete(key);

        reset();

        setReceipt(result.receipt);
        trackSchoolEvent("admission_enquiry_success");
      })(event);
    } catch {
      setFailed(true);
    } finally {
      inFlight.current = false;
    }
  }

  // ======================================================
  // FORM USER INTERFACE
  // ======================================================

  return (
    <form
      noValidate
      aria-labelledby={id + "-title"}
      aria-describedby={id + "-instructions" + (canSubmit ? "" : " " + id + "-availability")}
      onSubmit={send}
      className="admission-enquiry-form min-w-0"
    >
      <header className="admission-enquiry-form-heading">
        <span><Icon name="document" /></span>
        <div>
          <h3 id={id + "-title"}>Admission Enquiry Form</h3>
          <p id={id + "-instructions"}>Please provide your details below. Fields marked with an asterisk (*) are required.</p>
        </div>
      </header>

      <div className="admission-enquiry-fields">

        {/* ============================================
            PARENT NAME, PHONE, EMAIL AND STUDENT NAME
        ============================================ */}

        {inputFields.map(
          ({ key, label, required, icon, ...input }) => (
            <div key={key} className="min-w-0">
              <label htmlFor={id + key}>
                {label}

                {required && (
                  <span aria-hidden="true"> *</span>
                )}
              </label>

              <div className="admission-enquiry-input">
                <Icon name={icon} />
                <input
                  {...input}
                  {...register(key)}
                  id={id + key}
                  required={required}
                  readOnly={isSubmitting}
                  {...errorProps(key)}
                />
              </div>

              {errorText(key)}
            </div>
          )
        )}

        {/* ============================================
            CLASS OF INTEREST
        ============================================ */}

        <div className="min-w-0">
          <label htmlFor={id + "classOfInterest"}>
            Class of Interest (optional)
          </label>

          <Select.Root
            value={selectedClass || ""}
            disabled={isSubmitting}
            onValueChange={(value) => {
              setValue("classOfInterest", value, {
                shouldValidate: true,
                shouldDirty: true,
                shouldTouch: true,
              });

              if (!seniorClasses.includes(value)) {
                setValue("academicStream", "", {
                  shouldValidate: true,
                });
              }
            }}
          >
            <Select.Trigger
              id={id + "classOfInterest"}
              {...errorProps("classOfInterest")}
              className="admission-enquiry-select"
            >
              <Select.Value placeholder="Select class" />

              <Select.Icon asChild><Icon name="chevron" /></Select.Icon>
            </Select.Trigger>

            <Select.Portal>
              <Select.Content
                position="popper"
                side="bottom"
                align="start"
                sideOffset={6}
                avoidCollisions={adaptDropdown}
                collisionPadding={adaptDropdown ? 8 : undefined}
                className="
          admission-select-menu
          z-[9999]
          w-[var(--radix-select-trigger-width)]
          overflow-hidden
          rounded-lg
          border
          border-[#CDE5E8]
          bg-white
          text-[#0B123B]
          shadow-lg
        "
              >
                <Select.Viewport className="admission-select-options max-h-[220px] overflow-y-auto p-1.5">
                  {classGroups.map(({ label, values }) => {
                    const availableClasses = values.filter(
                      (value) => allowed.classes.includes(value)
                    );

                    if (availableClasses.length === 0) {
                      return null;
                    }

                    return (
                      <Select.Group key={label}>
                        <Select.Label
                          className="
                    bg-[#EDF7FA]
                    px-3
                    py-2
                    text-xs
                    font-bold
                    text-[#006D77]
                  "
                        >
                          {label}
                        </Select.Label>

                        {availableClasses.map((value) => (
                          <Select.Item
                            key={value}
                            value={value}
                            className="
                      relative
                      flex
                      cursor-pointer
                      select-none
                      items-center
                      justify-between
                      rounded-md
                      px-3
                      py-2.5
                      text-sm
                      outline-none
                      data-[highlighted]:bg-[#E0F2F1]
                      data-[highlighted]:text-[#006D77]
                      data-[state=checked]:bg-[#D1ECEC]
                      data-[state=checked]:font-semibold
                    "
                          >
                            <Select.ItemText>
                              {label === "Pre-Primary"
                                ? value
                                : `Class ${value}`}
                            </Select.ItemText>

                            <Select.ItemIndicator>
                              ✓
                            </Select.ItemIndicator>
                          </Select.Item>
                        ))}
                      </Select.Group>
                    );
                  })}
                </Select.Viewport>
              </Select.Content>
            </Select.Portal>
          </Select.Root>

          {errorText("classOfInterest")}
        </div>

        {/* ============================================
            ADMISSION TYPE
        ============================================ */}

        <div className="min-w-0">
          <label htmlFor={id + "admissionType"}>
            Admission Type (optional)
          </label>

          <Select.Root
            value={selectedAdmissionType || ""}
            disabled={isSubmitting}
            onValueChange={(value) => {
              setValue("admissionType", value as AdmissionType, {
                shouldValidate: true,
                shouldDirty: true,
                shouldTouch: true,
              });
            }}
          >
            <Select.Trigger
              id={id + "admissionType"}
              {...errorProps("admissionType")}
              className="admission-enquiry-select"
            >
              <Select.Value placeholder="Select admission type" />

              <Select.Icon asChild><Icon name="chevron" /></Select.Icon>
            </Select.Trigger>

            <Select.Portal>
              <Select.Content
                position="popper"
                side="bottom"
                align="start"
                sideOffset={6}
                avoidCollisions={adaptDropdown}
                collisionPadding={adaptDropdown ? 8 : undefined}
                className="
          admission-select-menu
          z-[9999]
          w-[var(--radix-select-trigger-width)]
          overflow-hidden
          rounded-lg
          border
          border-[#CDE5E8]
          bg-white
          text-[#0B123B]
          shadow-lg
        "
              >
                <Select.Viewport className="admission-select-options max-h-[220px] overflow-y-auto p-1.5">
                  {allowed.types.map((value) => (
                    <Select.Item
                      key={value}
                      value={value}
                      className="
                relative
                flex
                cursor-pointer
                select-none
                items-center
                justify-between
                rounded-md
                px-3
                py-2.5
                text-sm
                outline-none
                data-[highlighted]:bg-[#E0F2F1]
                data-[highlighted]:text-[#006D77]
                data-[state=checked]:bg-[#D1ECEC]
                data-[state=checked]:font-semibold
              "
                    >
                      <Select.ItemText>
                        {typeLabels[value]}
                      </Select.ItemText>

                      <Select.ItemIndicator>
                        ✓
                      </Select.ItemIndicator>
                    </Select.Item>
                  ))}
                </Select.Viewport>

                {selectedAdmissionType && (
                  <div className="border-t border-[#CDE5E8] p-1.5">
                    <button
                      type="button"
                      className="w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm text-[#006D77] hover:bg-[#EDF7FA]"
                      onClick={() => {
                        setValue("admissionType", "", {
                          shouldValidate: true,
                          shouldDirty: true,
                          shouldTouch: true,
                        });
                      }}
                    >
                      Clear selection
                    </button>
                  </div>
                )}
              </Select.Content>
            </Select.Portal>
          </Select.Root>

          {errorText("admissionType")}
        </div>

        {/* ============================================
            ACADEMIC STREAM - CLASS XI AND XII ONLY
        ============================================ */}

        {senior && allowed.streams.length > 0 && (
          <div className="admission-enquiry-wide">
            <label htmlFor={id + "academicStream"}>
              Academic Stream (optional)
            </label>

            <select
              id={id + "academicStream"}
              {...register("academicStream")}
              disabled={isSubmitting}
              {...errorProps("academicStream")}
            >
              <option value="">
                Select academic stream
              </option>

              {allowed.streams.map((value) => (
                <option
                  key={value}
                  value={value}
                >
                  {value}
                </option>
              ))}
            </select>

            {errorText("academicStream")}
          </div>
        )}

        {/* ============================================
            MESSAGE
        ============================================ */}

        <div className="admission-enquiry-wide">
          <label htmlFor={id + "message"}>
            Message
            <span aria-hidden="true"> *</span>
          </label>

          <div className="admission-enquiry-input admission-enquiry-message">
            <Icon name="speaking" />
            <textarea
              id={id + "message"}
              {...register("message")}
              required
              maxLength={2000}
              readOnly={isSubmitting}
              placeholder="Tell us about your admission enquiry"
              {...errorProps("message")}
            />
          </div>

          {errorText("message")}
        </div>

        {/* ============================================
            HONEYPOT SPAM PROTECTION
        ============================================ */}

        <label hidden>
          Website

          <input
            {...register("website")}
            tabIndex={-1}
            autoComplete="off"
          />
        </label>
      </div>

      {/* ==============================================
          SUCCESS MESSAGE
      ============================================== */}

      <div role="status" aria-live="polite">
        {receipt && (
          <div className="admission-enquiry-success">
            <Icon
              name="checkCircle"
              className="size-6 shrink-0"
            />

            <div className="min-w-0">
              <strong>
                Admission enquiry submitted successfully!
              </strong>

              <p>
                Thank you for your interest in {schoolName}.
                Our admissions team will review your enquiry
                and contact you regarding the next steps.
              </p>

              <p className="break-all">
                Enquiry Reference: {receipt.reference}
              </p>

              <p>
                Academic Year: {receipt.academicYear}
              </p>

              <p>
                Please keep your enquiry reference for
                future communication with the school.
              </p>

              <a
                className="button button--outline mt-3"
                href={
                  "https://wa.me/" +
                  whatsappPhone.replace(/\D/g, "") +
                  "?text=" +
                  encodeURIComponent(
                    "Hello, I would like to follow up on admission enquiry " +
                    receipt.reference +
                    "."
                  )
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                Follow up on WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>

      {/* ==============================================
          SUBMISSION ERROR
      ============================================== */}

      {failed && (
        <p
          className="admission-field-error"
          role="alert"
        >
          {retryMessage}
        </p>
      )}

      {/* ==============================================
          ADMISSION AVAILABILITY
      ============================================== */}

      {!canSubmit && <p className="admission-enquiry-availability" id={id + "-availability"} role="status"><Icon name="info" /><span>{unavailableMessage}</span></p>}

      {/* ==============================================
          SUBMIT ENQUIRY BUTTON
      ============================================== */}

      <button
        type="submit"
        className="admission-enquiry-button"
        disabled={!canSubmit || isSubmitting}
        aria-busy={isSubmitting}
      >
        {isSubmitting
          ? "Submitting Enquiry…"
          : "Submit Enquiry"}

        {isSubmitting ? (
          <span
            aria-hidden="true"
            className="
              size-4
              rounded-full
              border-2
              border-current
              border-r-transparent
              motion-safe:animate-spin
            "
          />
        ) : (
          <Icon
            name="arrowRight"
            className="size-5"
          />
        )}
      </button>

      {/* ==============================================
          PRIVACY AND ADMISSION INFORMATION
      ============================================== */}

      <p className="admission-enquiry-privacy"><Icon name="shield" />Your information will be used by the school to respond to your admission enquiry.</p>
    </form>
  );
}