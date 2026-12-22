import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { apiRequest } from "../api";
import { useJobex } from "./ui";

const SENSITIVE = /password|card.?number|cvc|cvv|security.?code|token|otp|verification.?code/i;

function fieldsSnapshot(fields) {
  return Array.from(fields).reduce((values, field, index) => {
    const key = field.name || `field-${index}`;
    const label = `${key} ${field.id || ""} ${field.getAttribute("aria-label") || ""} ${field.placeholder || ""}`;
    if (SENSITIVE.test(label) || SENSITIVE.test(field.type) || field.type === "file" || field.type === "password" || !["INPUT", "TEXTAREA", "SELECT"].includes(field.tagName)) return values;
    if (field.type === "checkbox" || field.type === "radio") values[key] = field.checked;
    else if (field.tagName === "SELECT" && field.multiple) values[key] = Array.from(field.selectedOptions, (option) => option.value);
    else values[key] = field.value;
    return values;
  }, {});
}

function formSnapshot(form) {
  return fieldsSnapshot(form.elements);
}

function restoreForm(form, values) {
  for (const field of Array.from(form.elements)) {
    const key = field.name || `field-${Array.from(form.elements).indexOf(field)}`;
    if (!(key in values) || SENSITIVE.test(`${key} ${field.id || ""} ${field.placeholder || ""}`) || field.type === "password" || field.type === "file") continue;
    if (field.type === "checkbox" || field.type === "radio") field.checked = Boolean(values[key]);
    else field.value = values[key];
  }
}

export function PersistenceBridge() {
  const location = useLocation();
  const { user } = useJobex();
  const [message, setMessage] = useState("");
  const timer = useRef(null);
  const latest = useRef({});

  useEffect(() => {
    if (!user || !localStorage.getItem("jobex-token")) return undefined;
    let active = true;
    const path = `${location.pathname}${location.search}`;
    apiRequest("records", { params: { type: "form_draft" } })
      .then(({ data }) => {
        if (!active) return;
        const drafts = new Map(data.map((row) => [row.recordKey, row.payload]));
          document.querySelectorAll("form").forEach((form, index) => {
            const saved = drafts.get(`${path}#${index}`);
            if (saved?.values) restoreForm(form, saved.values);
          });
          const looseFields = Array.from(document.querySelectorAll("input,textarea,select")).filter((field) => !field.form);
          const looseDraft = drafts.get(`${path}#loose`);
          if (looseDraft?.values) restoreForm({ elements: looseFields }, looseDraft.values);
      })
      .catch(() => {});

    const persistForm = (form, index) => {
      const key = `${path}#${index}`;
      const values = formSnapshot(form);
      latest.current[key] = values;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        apiRequest("records", { method: "POST", params: { type: "form_draft" }, body: { key, payload: { path, values, savedAt: new Date().toISOString() } } })
          .then(() => setMessage("Changes saved to your account."))
          .catch(() => setMessage("Sign in again to save these changes."));
      }, 450);
    };

    const onFieldChange = (event) => {
      const form = event.target?.form;
      if (form) {
        const index = Array.from(document.querySelectorAll("form")).indexOf(form);
        if (index >= 0) persistForm(form, index);
      } else {
        const fields = Array.from(document.querySelectorAll("input,textarea,select")).filter((field) => !field.form);
        const key = `${path}#loose`;
        const values = fieldsSnapshot(fields);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          apiRequest("records", { method: "POST", params: { type: "form_draft" }, body: { key, payload: { path, values, savedAt: new Date().toISOString() } } })
            .then(() => setMessage("Changes saved to your account."))
            .catch(() => setMessage("Sign in again to save these changes."));
        }, 450);
      }
    };
    const onSubmit = (event) => {
      const form = event.target;
      if (form?.tagName !== "FORM") return;
      const index = Array.from(document.querySelectorAll("form")).indexOf(form);
      if (index >= 0) persistForm(form, index);
    };
    const onAction = (event) => {
      const target = event.target?.closest?.("button, a[role='button']");
      if (!target || target.disabled) return;
      const label = (target.innerText || target.getAttribute("aria-label") || "Action").trim().slice(0, 120);
      if (!label) return;
      const key = `${path}#${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      apiRequest("records", { method: "POST", params: { type: "ui_action" }, body: { key, payload: { path, label, href: target.getAttribute("href"), recordedAt: new Date().toISOString() } } })
        .then(() => setMessage("Action recorded."))
        .catch(() => {});
    };

    document.addEventListener("input", onFieldChange, true);
    document.addEventListener("change", onFieldChange, true);
    document.addEventListener("submit", onSubmit, true);
    document.addEventListener("click", onAction, true);
    return () => {
      active = false;
      clearTimeout(timer.current);
      document.removeEventListener("input", onFieldChange, true);
      document.removeEventListener("change", onFieldChange, true);
      document.removeEventListener("submit", onSubmit, true);
      document.removeEventListener("click", onAction, true);
    };
  }, [location.pathname, location.search, user]);

  return message ? <div className="persistence-status" role="status" aria-live="polite">{message}</div> : null;
}
