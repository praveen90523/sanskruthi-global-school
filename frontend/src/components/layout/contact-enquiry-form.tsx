"use client";

import { trackSchoolEvent } from "./site-analytics";

import { useId, useRef, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Icon } from "@/components/ui/icon";

export interface ContactEnquiryFormData {
  name: string;
  phone: string;
  email?: string;
  subject?: string;
  message: string;
}

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(100, "Name must not exceed 100 characters."),
  phone: z.string().trim().max(24, "Please enter a valid mobile number.").refine(
    value => /^(?:\+91)?[6-9]\d{9}$/.test(value.replace(/[\s-]/g, "")), "Please enter a valid mobile number.",
  ),
  email: z.string().trim().max(254, "Please enter a valid email address.")
    .refine(value => !value || z.email().safeParse(value).success, "Please enter a valid email address.").optional(),
  subject: z.string().trim().max(150, "Subject must not exceed 150 characters.").optional(),
  message: z.string().trim().min(10, "Please enter a message containing at least 10 characters.").max(2000, "Message must not exceed 2000 characters."),
  website: z.string().max(0).optional(),
});

const inputs = [
  { name: "name", icon: "person", label: "Your Name", placeholder: "Enter your full name", type: "text", autoComplete: "name", required: true, maxLength: 100 },
  { name: "phone", icon: "phone", label: "Phone Number", placeholder: "Enter your mobile number", type: "tel", autoComplete: "tel", required: true, maxLength: 24 },
  { name: "email", icon: "mail", label: "Email Address", placeholder: "Enter your email address", type: "email", autoComplete: "email", required: false, maxLength: 254 },
  { name: "subject", icon: "document", label: "Subject", placeholder: "Enter enquiry subject", type: "text", autoComplete: undefined, required: false, maxLength: 150 },
] as const;
const failureMessage = "We couldn't submit your enquiry at the moment. Please try again or contact the school directly.";

type ContactResponse = {
  success?: boolean;
  data?: { id?: string };
  errors?: { field: string; message: string }[];
};

async function submitContact(data: ContactEnquiryFormData & { website?: string; requestId: string }) {
  const response = await fetch("/school-api/public/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-SGS-Request": "1" },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(15_000),
  });
  const result = await response.json() as ContactResponse;
  if (response.status === 201 && result?.success === true && typeof result.data?.id === "string" && result.data.id) return [];
  if (response.status === 422 && Array.isArray(result?.errors) && result.errors.length) return result.errors;
  throw new Error(failureMessage);
}

export function ContactEnquiryForm({ available, schoolName, initialSubject = "" }: { available: boolean; schoolName: string; initialSubject?: string }) {
  const id = useId();
  const submitting = useRef(false);
  const pending = useRef(new Map<string, string>());
  const [status, setStatus] = useState<"success" | "error">();
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", phone: "", email: "", subject: initialSubject, message: "", website: "" },
  });

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!available || submitting.current) return;
    submitting.current = true;
    setStatus(undefined);
    try {
      await handleSubmit(async data => {
        const key = JSON.stringify(data);
        const requestId = pending.current.get(key) ?? crypto.randomUUID();
        pending.current.set(key, requestId);
        const issues = await submitContact({ ...data, requestId });
        if (issues.length) {
          let focused = false;
          for (const { field, message } of issues) {
            if (typeof message !== "string" || !["name", "phone", "email", "subject", "message"].includes(field)) continue;
            setError(field as keyof ContactEnquiryFormData, { message }, { shouldFocus: !focused });
            focused = true;
          }
          if (!focused) setStatus("error");
          return;
        }
        pending.current.clear();
        reset({ name: "", phone: "", email: "", subject: "", message: "", website: "" });
        setStatus("success");
        trackSchoolEvent("contact_enquiry_success");
      })(event);
    } catch {
      setStatus("error");
    } finally {
      submitting.current = false;
    }
  }

  return (
    <form noValidate aria-labelledby={id + "-title"} aria-describedby={id + "-instructions"} className="contact-enquiry-form" onSubmit={send}>
      <header className="contact-enquiry-heading">
        <span className="contact-icon"><Icon name="speaking" /></span>
        <div>
          <h3 id={id + "-title"}>Send Us an Enquiry</h3>
          <p>Share your details and let us know how we can help. Our school team will get back to you.</p>
          <p className="contact-field-hint" id={id + "-instructions"}>Fields marked with an asterisk (*) are required.</p>
        </div>
      </header>
      {!available && <p className="contact-availability" role="status">Online enquiry submission is unavailable. Please call or email the school directly.</p>}
      <div className="contact-fields">
        {inputs.map(({ name, label, required, icon, ...input }) => (
          <div key={name}>
            <label htmlFor={id + name}>{label}{required && <span aria-hidden="true"> *</span>}</label>
            <div className="contact-input"><Icon name={icon} />
              <input {...input} {...register(name)} id={id + name} required={required} readOnly={isSubmitting}
                aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? id + name + "-error" : undefined} />
            </div>
            {errors[name] && <p className="contact-field-error" id={id + name + "-error"}>{errors[name].message}</p>}
          </div>
        ))}
        <div className="contact-field-wide">
          <label htmlFor={id + "-message"}>Message <span aria-hidden="true">*</span></label>
          <div className="contact-input contact-input-message"><Icon name="speaking" />
            <textarea {...register("message")} id={id + "-message"} placeholder="How can we help you?" required maxLength={2000} readOnly={isSubmitting}
              aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? id + "-message-error" : undefined} />
          </div>
          {errors.message && <p className="contact-field-error" id={id + "-message-error"}>{errors.message.message}</p>}
        </div>
        <label hidden>Website<input {...register("website")} tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div role="status">
        {status === "success" && <div className="contact-success">
          <Icon name="checkCircle" className="size-6 shrink-0" />
          <div><strong>Enquiry submitted successfully!</strong><p>Thank you for contacting {schoolName}. Our school team will review your enquiry and get back to you.</p></div>
        </div>}
      </div>
      {status === "error" && <p className="contact-field-error" role="alert">{failureMessage}</p>}
      <button type="submit" className="contact-submit"
        disabled={!available || isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? "Submitting Enquiry…" : "Submit Enquiry"}
        {isSubmitting ? <span aria-hidden="true" className="size-4 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" /> : <Icon name="arrowRight" className="size-5" />}
      </button>
      <p className="contact-privacy"><Icon name="shield" />Your contact information will be used by the school to respond to your enquiry.</p>
    </form>
  );
}
