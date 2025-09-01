import { useNavigate } from "react-router-dom";
import { useEffect } from 'react';

// This feat is for restricting back button of the browser when there's an existing payment.
// 'beforeunload' is NOT consistently restricting the action due to MODERN BROWSER'S BEHAVIOR.
// Even the logic is "sessionData.status === Done", it still not immediately fire the beforeunload.
// The browser needs an interaction first from the user before firing it. In our case, the one I am 
// tracking is the "sessionData" which is a STATE not a USER INPUT.
export function RestrictWhen(condition) {
  const navigate = useNavigate();
  const warningMessage = "Changes you made may not be saved.";

  useEffect(() => {
    console.log("Napindot");
    if (!condition) return;

    // Push current path once
    navigate('.', { replace: false });

    const handlePopState = () => {
      const confirmLeave = window.confirm(warningMessage);
      if (!confirmLeave) {
        // Navigation cancellation
        navigate('.', { replace: false });
      }

      else{
        navigate('/home', {replace: true})
      }
    };

    window.addEventListener('popstate', handlePopState);

    return () => window.removeEventListener('popstate', handlePopState);
  }, [condition, navigate]);
}