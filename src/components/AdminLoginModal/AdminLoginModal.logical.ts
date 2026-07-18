import { useCallback, useEffect, useRef, useState } from "react";
import { keepaLogin } from "@shared/keepa/keepaAuthApi.logical";
import { isKeepaAuthenticated } from "@shared/keepa/keepaAuthSession.logical";
import {
  getKeepaLoginCredentials,
  hasStoredKeepaLoginCredentials,
  setKeepaLoginCredentials,
} from "@shared/keepa/keepaLoginCredentials.logical";
import { isKeepaTenantConnected } from "@shared/keepa/keepaSettings.logical";
import type { AdminLoginFormState } from "./AdminLoginModal.type";

export type AdminLoginFieldErrors = Partial<Record<keyof AdminLoginFormState, string>>;

function validateLoginForm(form: AdminLoginFormState): AdminLoginFieldErrors {
  const errors: AdminLoginFieldErrors = {};
  if (!form.userName.trim()) {
    errors.userName = "نام کاربری را وارد کنید";
  }
  if (!form.password.trim()) {
    errors.password = "رمز عبور را وارد کنید";
  } else if (form.password.length < 3) {
    errors.password = "رمز عبور باید حداقل ۳ کاراکتر باشد";
  }
  return errors;
}

export function useAdminLoginModal(open: boolean, onLoggedIn: () => void, onClose: () => void) {
  const [form, setForm] = useState<AdminLoginFormState>(() => getKeepaLoginCredentials());
  const [fieldErrors, setFieldErrors] = useState<AdminLoginFieldErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const autoLoginAttemptedRef = useRef(false);
  const tenantReady = isKeepaTenantConnected();

  const performLogin = useCallback(
    async (credentials: AdminLoginFormState) => {
      if (!tenantReady) {
        setSubmitError("اتصال tenant برقرار نیست. ابتدا تنظیمات Keepa را همگام‌سازی کنید.");
        return false;
      }

      const errors = validateLoginForm(credentials);
      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        return false;
      }

      setPending(true);
      setSubmitError("");

      try {
        await keepaLogin({
          userName: credentials.userName.trim(),
          password: credentials.password,
        });
        setKeepaLoginCredentials({
          userName: credentials.userName.trim(),
          password: credentials.password,
        });
        onLoggedIn();
        return true;
      } catch (error) {
        const message = error instanceof Error ? error.message : "ورود ناموفق بود";
        setSubmitError(message);
        return false;
      } finally {
        setPending(false);
      }
    },
    [onLoggedIn, tenantReady],
  );

  useEffect(() => {
    if (!open) {
      setShowPassword(false);
      autoLoginAttemptedRef.current = false;
      return;
    }

    const stored = getKeepaLoginCredentials();
    setForm(stored);
    setFieldErrors({});
    setSubmitError("");

    if (autoLoginAttemptedRef.current || !tenantReady || isKeepaAuthenticated()) {
      return;
    }

    if (!hasStoredKeepaLoginCredentials()) {
      return;
    }

    autoLoginAttemptedRef.current = true;
    void performLogin(stored);
  }, [open, performLogin, tenantReady]);

  const toggleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const patchForm = useCallback((patch: Partial<AdminLoginFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(patch) as (keyof AdminLoginFormState)[]) {
        delete next[key];
      }
      return next;
    });
    setSubmitError("");
  }, []);

  const submit = useCallback(async () => {
    await performLogin(form);
  }, [form, performLogin]);

  const cancel = useCallback(() => {
    onClose();
  }, [onClose]);

  return {
    form,
    patchForm,
    fieldErrors,
    submitError,
    pending,
    tenantReady,
    submit,
    cancel,
    showPassword,
    toggleShowPassword,
  };
}
