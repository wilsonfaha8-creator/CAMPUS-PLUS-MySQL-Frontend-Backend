import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { apiRequest } from "../lib/api.js";

export default function useAdminAccess() {
  const location = useLocation();
  const [state, setState] = useState({ isAdmin: false, checking: true });

  useEffect(() => {
    let cancelled = false;

    if (!localStorage.getItem("campus_token")) {
      setState({ isAdmin: false, checking: false });
      return;
    }

    apiRequest("/auth/me")
      .then(({ user }) => {
        if (cancelled) return;
        const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
        setState({ isAdmin, checking: false });
      })
      .catch(() => !cancelled && setState({ isAdmin: false, checking: false }));

    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  return state;
}
