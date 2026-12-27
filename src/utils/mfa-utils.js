// Keep the pending second factor in this tab's memory only. A reload starts
// a fresh sign-in instead of recovering a password from browser storage.
let pending = null;

export const clearMfaCredentials = () => {
  pending = null;
  sessionStorage.removeItem('mfa_login_email');
  sessionStorage.removeItem('mfa_login_password');
  sessionStorage.removeItem('mfa_user_id');
};

export const storeMfaCredentials = (email, password, userId = null) => {
  clearMfaCredentials();
  pending = { email, password, userId };
};

export const getMfaCredentials = () => ({
  ...pending, hasCredentials: Boolean(pending?.email && pending?.password)
});

/**
 * Validate MFA code format (6 digits)
 */
export const validateMfaCode = (code) => {
  return /^\d{6}$/.test(code);
};

/**
 * Validate backup code format (8 characters, alphanumeric)
 */
export const validateBackupCode = (code) => {
  return /^[A-Z0-9]{8}$/.test(code.toUpperCase());
};

/**
 * Format MFA code for display (add spaces every 3 digits)
 */
export const formatMfaCode = (code) => {
  return code.replace(/(\d{3})(?=\d)/g, "$1 ");
};

/**
 * Check if user has MFA enabled based on stored credentials
 */
export const hasMfaEnabled = async (mfaController, email, password) => {
  try {
    const status = await mfaController.checkMfaStatus(email, password);
    return status.result && status.hasMfa;
  } catch (error) {
    console.error("Failed to check MFA status:", error);
    return false;
  }
};

/**
 * Reset MFA warning dismissed state (call when MFA is enabled)
 */
export const resetMfaWarningDismissed = () => {
  localStorage.removeItem("mfa_warning_dismissed");
};

/**
 * Check if MFA warning has been dismissed
 */
export const isMfaWarningDismissed = () => {
  return localStorage.getItem("mfa_warning_dismissed") === "true";
};

/**
 * MFA Event System
 */
const mfaEventListeners = [];

export const emitMfaStatusChange = (enabled) => {
  mfaEventListeners.forEach((listener) => {
    try {
      listener(enabled);
    } catch (error) {
      console.error("MFA event listener error:", error);
    }
  });
};

export const onMfaStatusChange = (callback) => {
  mfaEventListeners.push(callback);
  return () => {
    const index = mfaEventListeners.indexOf(callback);
    if (index > -1) {
      mfaEventListeners.splice(index, 1);
    }
  };
};
