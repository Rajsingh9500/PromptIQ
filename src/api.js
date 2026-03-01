/**
 * API client for the Django backend.
 * Handles JWT authentication, token refresh, and all API calls.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

// ── Token helpers ─────────────────────────────────────────────

export function getTokens() {
    return {
        access: localStorage.getItem('access_token'),
        refresh: localStorage.getItem('refresh_token'),
    };
}

export function setTokens(access, refresh) {
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
}

export function clearTokens() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
}

export function isAuthenticated() {
    return !!localStorage.getItem('access_token');
}

// ── Core fetch wrapper ────────────────────────────────────────

async function apiFetch(endpoint, options = {}) {
    const { access } = getTokens();

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (access) {
        headers['Authorization'] = `Bearer ${access}`;
    }

    let response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
    });

    // If 401, try refreshing the token once
    if (response.status === 401 && access) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
            headers['Authorization'] = `Bearer ${getTokens().access}`;
            response = await fetch(`${API_BASE}${endpoint}`, {
                ...options,
                headers,
            });
        } else {
            clearTokens();
            window.dispatchEvent(new Event('auth:logout'));
            throw new Error('Session expired. Please log in again.');
        }
    }

    if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const message =
            data.detail ||
            Object.values(data).flat().join(' ') ||
            `Request failed (${response.status})`;
        throw new Error(message);
    }

    // 204 No Content
    if (response.status === 204 || response.status === 205) {
        return null;
    }

    return response.json();
}

async function refreshAccessToken() {
    const { refresh } = getTokens();
    if (!refresh) return false;

    try {
        const response = await fetch(`${API_BASE}/token/refresh/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh }),
        });

        if (!response.ok) return false;

        const data = await response.json();
        setTokens(data.access, data.refresh || refresh);
        return true;
    } catch {
        return false;
    }
}

// ── Auth API ──────────────────────────────────────────────────

export async function register({ email, password, passwordConfirm, firstName, lastName }) {
    const data = await apiFetch('/auth/register/', {
        method: 'POST',
        body: JSON.stringify({
            email,
            password,
            password_confirm: passwordConfirm,
            first_name: firstName || '',
            last_name: lastName || '',
        }),
    });
    setTokens(data.tokens.access, data.tokens.refresh);
    return data.user;
}

export async function login({ email, password }) {
    const data = await apiFetch('/auth/login/', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
    setTokens(data.access, data.refresh);
    return data.user;
}

export async function logout() {
    const { refresh } = getTokens();
    try {
        await apiFetch('/auth/logout/', {
            method: 'POST',
            body: JSON.stringify({ refresh }),
        });
    } catch {
        // Logout even if the API call fails
    }
    clearTokens();
}

export async function getMe() {
    return apiFetch('/auth/me/');
}

export async function requestPasswordReset(email) {
    return apiFetch('/auth/password-reset/', {
        method: 'POST',
        body: JSON.stringify({ email }),
    });
}

export async function confirmPasswordReset(uid, token, newPassword) {
    return apiFetch('/auth/password-reset/confirm/', {
        method: 'POST',
        body: JSON.stringify({
            uid,
            token,
            new_password: newPassword,
        }),
    });
}

export async function getSystemConfig() {
    return apiFetch('/auth/system-config/');
}

// ── Prompts API ───────────────────────────────────────────────

export async function getPromptHistory(page = 1) {
    return apiFetch(`/prompts/?page=${page}`);
}

export async function savePrompt({ rawIdea, domain, depth, refinedPrompt, enhancedPrompt }) {
    return apiFetch('/prompts/', {
        method: 'POST',
        body: JSON.stringify({
            raw_idea: rawIdea,
            domain,
            depth,
            refined_prompt: refinedPrompt,
            enhanced_prompt: enhancedPrompt || '',
        }),
    });
}

export async function deletePrompt(id) {
    return apiFetch(`/prompts/${id}/`, {
        method: 'DELETE',
    });
}

// ── Plans API ─────────────────────────────────────────────────

export async function getPlans() {
    return apiFetch('/plans/');
}

export async function getCurrentPlan() {
    return apiFetch('/plans/current/');
}

export async function selectPlan(planId, durationMonths = 1, paymentReference = '') {
    return apiFetch('/plans/select/', {
        method: 'POST',
        body: JSON.stringify({
            plan_id: planId,
            duration_months: durationMonths,
            payment_reference: paymentReference
        }),
    });
}

// ── AI Prompt Generation ──────────────────────────────────────

export async function generateAIPrompt({ rawIdea, domain, depth }) {
    const response = await fetch(`${API_BASE}/prompts/generate/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            raw_idea: rawIdea,
            domain,
            depth,
        }),
    });

    if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `AI generation failed (${response.status})`);
    }

    return response.json();
}
