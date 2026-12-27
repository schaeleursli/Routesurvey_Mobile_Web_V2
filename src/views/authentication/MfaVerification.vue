<template>
    <div class="mfa-verification-container">
        <div class="mfa-verification-card">
            <div class="mfa-verification-header">
                <img src="@/assets/logo.png" alt="RouteSurvey Logo" class="logo" />
                <h1>Two-Factor Authentication</h1>
                <p>Enter the 6-digit code from your authenticator app</p>
            </div>

            <form @submit.prevent="handleVerification" class="verification-form">
                <div class="form-group" :class="{ 'error': errors.mfaCode }">
                    <label for="mfaCode">Authentication Code</label>
                    <div class="input-wrapper">
                        <i class="bi bi-shield-lock"></i>
                        <input type="text" id="mfaCode" v-model="form.mfaCode" placeholder="Enter 6-digit code"
                            maxlength="6" @focus="clearError('mfaCode')" @input="handleCodeInput" ref="mfaCodeInput" />
                    </div>
                    <span class="error-message" v-if="errors.mfaCode">{{ errors.mfaCode }}</span>
                </div>

                <div class="backup-code-section">
                    <details>
                        <summary>Use Backup Code</summary>
                        <div class="backup-code-form">
                            <div class="form-group" :class="{ 'error': errors.backupCode }">
                                <label for="backupCode">Backup Code</label>
                                <div class="input-wrapper">
                                    <i class="bi bi-key"></i>
                                    <input type="text" id="backupCode" v-model="form.backupCode"
                                        placeholder="Enter backup code" @focus="clearError('backupCode')" />
                                </div>
                                <span class="error-message" v-if="errors.backupCode">{{ errors.backupCode }}</span>
                            </div>
                        </div>
                    </details>
                </div>

                <button type="submit" class="verify-btn" :disabled="isLoading">
                    <span v-if="!isLoading">Verify & Login</span>
                    <div v-else class="loader"></div>
                </button>

                <div class="form-options">
                    <a @click.prevent="goBack" class="back-link">
                        <i class="bi bi-arrow-left"></i> Back to Login
                    </a>
                </div>
            </form>

            <div v-if="errorMessage" class="error-display">
                <i class="bi bi-exclamation-triangle"></i>
                <p>{{ errorMessage }}</p>
            </div>

            <div class="help-section">
                <h4>Need Help?</h4>
                <ul>
                    <li>Make sure your authenticator app is showing the current time</li>
                    <li>Try refreshing the code in your authenticator app</li>
                    <li>Use a backup code if you can't access your authenticator app</li>
                    <li>Contact support if you're still having issues</li>
                </ul>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import mfa_controller from '../../controllers/auth/mfa_controller'
import { getMfaCredentials, clearMfaCredentials } from '../../utils/mfa-utils'

const router = useRouter()

const isLoading = ref(false)
const errorMessage = ref('')
const mfaCodeInput = ref(null)

const form = reactive({
    mfaCode: '',
    backupCode: ''
})

const errors = reactive({
    mfaCode: '',
    backupCode: ''
})

// Use the pending sign-in for this tab
const loginCredentials = reactive({
    email: '',
    password: '',
    userId: ''
})

onMounted(() => {
    // Consume the pending credentials once.
    const credentials = getMfaCredentials()

    if (credentials.hasCredentials) {
        loginCredentials.email = credentials.email
        loginCredentials.password = credentials.password
        loginCredentials.userId = credentials.userId
        clearMfaCredentials()
    } else {
        // If no stored credentials, redirect back to login
        router.push('/login')
        return
    }

    // Focus on the MFA code input
    if (mfaCodeInput.value) {
        mfaCodeInput.value.focus()
    }
})

const clearError = (field) => {
    errors[field] = ''
    errorMessage.value = ''
}

const handleCodeInput = (event) => {
    // Only allow digits
    const value = event.target.value.replace(/\D/g, '')
    form.mfaCode = value

    // Auto-submit when 6 digits are entered
    if (value.length === 6) {
        handleVerification()
    }
}

const validateForm = () => {
    let isValid = true

    if (form.backupCode) {
        // Using backup code
        if (!form.backupCode.trim()) {
            errors.backupCode = 'Backup code is required'
            isValid = false
        }
    } else {
        // Using MFA code
        if (!form.mfaCode) {
            errors.mfaCode = 'Authentication code is required'
            isValid = false
        } else if (!/^\d{6}$/.test(form.mfaCode)) {
            errors.mfaCode = 'Please enter a valid 6-digit code'
            isValid = false
        }
    }

    return isValid
}

const handleVerification = async () => {
    if (isLoading.value) return
    if (!validateForm()) return

    isLoading.value = true
    errorMessage.value = ''

    try {
        let res

        if (form.backupCode) {
            // Use backup code for login
            res = await mfa_controller.loginWithMfa(
                loginCredentials.email,
                loginCredentials.password,
                form.backupCode,
                loginCredentials.userId
            )
        } else {
            // Use MFA code for login
            res = await mfa_controller.loginWithMfa(
                loginCredentials.email,
                loginCredentials.password,
                form.mfaCode,
                loginCredentials.userId
            )
        }

        if (res.result) {
            // Clear stored credentials
            clearMfaCredentials()

            // Redirect to dashboard
            router.push('/')
        } else {
            errorMessage.value = res.message
        }
    } catch (error) {
        console.error('MFA verification failed:', error)
        errorMessage.value = 'Failed to verify authentication code. Please try again.'
    } finally {
        isLoading.value = false
    }
}

const goBack = () => {
    // Clear stored credentials
    clearMfaCredentials()
    router.push('/login')
}
</script>

<style scoped>
.mfa-verification-container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, var(--palette-slate-24) 0%, var(--palette-slate-75) 100%);
    padding: 1rem;
}

.mfa-verification-card {
    background: var(--palette-white);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-offset-0-8-24) var(--palette-black-a10);
    width: 100%;
    max-width: 420px;
    padding: 2.5rem;
    animation: slide-up 0.5s ease-out;
}

.mfa-verification-header {
    text-align: center;
    margin-bottom: 2rem;
}

.logo {
    width: 120px;
    margin-bottom: 1.5rem;
    animation: fade-in 0.5s ease-out;
}

.mfa-verification-header h1 {
    color: var(--palette-gray-800);
    font-size: var(--font-size-1-75rem);
    margin-bottom: 0.5rem;
    animation: fade-in 0.5s ease-out 0.2s backwards;
}

.mfa-verification-header p {
    color: var(--palette-gray-600);
    animation: fade-in 0.5s ease-out 0.3s backwards;
}

.verification-form {
    animation: fade-in 0.5s ease-out 0.4s backwards;
}

.form-group {
    margin-bottom: 1.5rem;
}

.form-group label {
    display: block;
    margin-bottom: 0.5rem;
    color: var(--palette-gray-800);
    font-weight: var(--font-weight-medium);
}

.input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
}

.input-wrapper i {
    position: absolute;
    left: 1rem;
    color: var(--palette-gray-600);
}

input[type="text"] {
    width: 100%;
    padding: 0.75rem 1rem 0.75rem 2.5rem;
    border: 2px solid var(--palette-slate-75);
    border-radius: var(--radius-md);
    font-size: var(--font-size-1rem);
    transition: var(--motion-all-300ms);
    text-align: center;
    letter-spacing: var(--letter-spacing-0-5rem);
    font-weight: var(--font-weight-semibold);
}

input:focus {
    outline: none;
    border-color: var(--accent);
    box-shadow: var(--shadow-offset-0-0-0-3) var(--palette-sky-531-a10);
}

.form-group.error input {
    border-color: var(--error);
}

.error-message {
    color: var(--error);
    font-size: var(--font-size-0-875rem);
    margin-top: 0.5rem;
    display: block;
    animation: shake 0.5s ease-in-out;
}

.backup-code-section {
    margin: 1.5rem 0;
}

.backup-code-section details {
    border: 1px solid var(--palette-slate-75);
    border-radius: var(--radius-md);
    overflow: hidden;
}

.backup-code-section summary {
    padding: 1rem;
    background: var(--palette-slate-24);
    cursor: pointer;
    font-weight: var(--font-weight-medium);
    color: var(--palette-gray-600);
    transition: var(--motion-background-300ms);
}

.backup-code-section summary:hover {
    background: var(--palette-slate-75);
}

.backup-code-form {
    padding: 1rem;
    background: var(--palette-white);
}

.verify-btn {
    width: 100%;
    padding: 0.875rem;
    background: var(--accent);
    color: var(--palette-white);
    border: none;
    border-radius: var(--radius-md);
    font-size: var(--font-size-1rem);
    font-weight: var(--font-weight-medium);
    cursor: pointer;
    transition: var(--motion-all-300ms);
    margin-top: 1rem;
}

.verify-btn:disabled {
    background: var(--palette-gray-200);
    cursor: not-allowed;
}

.verify-btn:hover:not(:disabled) {
    background: var(--palette-sky-584);
    transform: translateY(-1px);
}

.loader {
    width: 20px;
    height: 20px;
    border: 2px solid var(--palette-white);
    border-bottom-color: transparent;
    border-radius: var(--radius-50pct);
    display: inline-block;
    animation: rotation 1s linear infinite;
}

.form-options {
    margin-top: 1.5rem;
    text-align: center;
}

.back-link {
    color: var(--accent);
    text-decoration: none;
    font-size: var(--font-size-0-875rem);
    transition: var(--motion-color-300ms);
    cursor: pointer;
}

.back-link:hover {
    color: var(--palette-sky-584);
}

.back-link i {
    margin-right: 0.25rem;
}

.error-display {
    margin-top: 1rem;
    padding: 1rem;
    background: var(--palette-red-92);
    border: 1px solid var(--palette-red-131);
    border-radius: var(--radius-md);
    color: var(--palette-red-722);
    display: flex;
    align-items: center;
    gap: 0.5rem;
    animation: fade-in 0.3s ease-out;
}

.error-display i {
    font-size: var(--font-size-1-25rem);
}

.help-section {
    margin-top: 2rem;
    padding: 1rem;
    background: var(--palette-sky-59);
    border-radius: var(--radius-md);
    text-align: left;
}

.help-section h4 {
    color: var(--palette-sky-539);
    margin-bottom: 0.5rem;
    font-size: var(--font-size-1rem);
}

.help-section ul {
    margin: 0;
    padding-left: 1.5rem;
    color: var(--palette-sky-539);
    font-size: var(--font-size-0-875rem);
}

.help-section li {
    margin-bottom: 0.25rem;
}

@keyframes slide-up {
    from {
        opacity: 0;
        transform: translateY(20px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes fade-in {
    from {
        opacity: 0;
    }

    to {
        opacity: 1;
    }
}

@keyframes shake {
    0%,
    100% {
        transform: translateX(0);
    }

    25% {
        transform: translateX(-5px);
    }

    75% {
        transform: translateX(5px);
    }
}

@keyframes rotation {
    0% {
        transform: rotate(0deg);
    }

    100% {
        transform: rotate(360deg);
    }
}

@media (width <= 480px) {
    .mfa-verification-card {
        padding: 1.5rem;
    }

    .mfa-verification-header h1 {
        font-size: var(--font-size-1-5rem);
    }

    input[type="text"] {
        letter-spacing: var(--letter-spacing-0-25rem);
        font-size: var(--font-size-0-875rem);
    }
}
</style>