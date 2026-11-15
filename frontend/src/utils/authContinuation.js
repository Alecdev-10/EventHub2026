export function buildAuthIntent(eventId, intent) {
    const id = String(eventId);
    const from = intent === "purchase" ? `/events/${id}/checkout` : `/events/${id}`;
    return { from, intent, eventId: id };
}

export function getPostAuthDestination(state, role) {
    const eventId = String(state?.eventId ?? "");
    const intent = state?.intent;

    if (role === "participant" && /^\d+$/.test(eventId) && ["register", "purchase"].includes(intent)) {
        const expectedPath = intent === "purchase" ? `/events/${eventId}/checkout` : `/events/${eventId}`;
        if (state.from === expectedPath) {
            return {
                path: expectedPath,
                state: intent === "register" ? { resumeIntent: "register" } : null,
            };
        }
    }

    return { path: role === "scanAgent" ? "/scan-agent" : role === "participant" ? "/user" : "/login", state: null };
}
