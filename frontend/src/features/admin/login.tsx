"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { auth, ApiError } from "./api";
import { school } from "@/config/site";
import { SchoolLogo } from "@/components/media/school-logo";

import styles from "./admin.module.css";

// Form validation schema
const schema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address."),

  password: z
    .string()
    .min(1, "Enter your password."),
});

type LoginFormValues = z.infer<typeof schema>;

interface LoginProps {
  available: boolean;
}

export function Login({ available }: LoginProps) {
  const router = useRouter();

  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Handle admin login
  async function login(values: LoginFormValues) {
    if (!available) {
      setMessage("The administration API is unavailable.");
      return;
    }

    setMessage("");

    try {
      await auth.login(values.email, values.password);

      router.replace("/admin");
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        switch (error.status) {
          case 401:
            setMessage("Invalid email address or password.");
            break;

          case 403:
            setMessage("You do not have permission to access the admin portal.");
            break;

          case 429:
            setMessage("Too many login attempts. Please try again later.");
            break;

          default:
            setMessage("Sign-in is unavailable. Please try again.");
        }
      } else {
        setMessage("Something went wrong. Please try again.");
      }
    }
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={styles.login}
    >
      <section className={styles.loginForm} aria-labelledby="login-heading">
        <div className={styles.loginBrand}>
          <SchoolLogo sizes="64px" />
          <strong>{school.name}</strong>
        </div>
        <h1 id="login-heading">Admin Portal</h1>
        <p>Sign in with your school administrator account.</p>
        <form
          onSubmit={handleSubmit(login)}
          noValidate
          aria-busy={isSubmitting}
        >
          <label htmlFor="admin-email">
            Email address
          </label>

          <input
            id="admin-email"
            type="email"
            placeholder="Enter your email address"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={
              errors.email ? "email-error" : undefined
            }
            disabled={isSubmitting || !available}
            {...register("email")}
          />

          {errors.email && (
            <p id="email-error" role="alert">
              {errors.email.message}
            </p>
          )}

          <label htmlFor="admin-password">
            Password
          </label>

          <div className={styles.passwordField}>
            <input
              id="admin-password"
              type={visible ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "password-error" : undefined
              }
              disabled={isSubmitting || !available}
              {...register("password")}
            />

            <button
              type="button"
              onClick={() => setVisible((previous) => !previous)}
              aria-controls="admin-password"
              aria-label={
                visible ? "Hide password" : "Show password"
              }
              disabled={isSubmitting || !available}
            >
              {visible ? "Hide" : "Show"}
            </button>
          </div>

          {errors.password && (
            <p id="password-error" role="alert">
              {errors.password.message}
            </p>
          )}

          {message && (
            <p role="alert">
              {message}
            </p>
          )}

          {!available && (
            <p role="status">
              Sign-in is unavailable until the
              administration API is configured.
            </p>
          )}

          <button
            type="submit"
            className={styles.primary}
            disabled={!available || isSubmitting}
          >
            {isSubmitting ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <Link href="/">
          ← Back to Website
        </Link>
      </section>
    </main>
  );
}
