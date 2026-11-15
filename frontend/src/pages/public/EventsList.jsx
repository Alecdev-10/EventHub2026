import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Search } from "lucide-react";
import { getPublicCapabilities, getPublicEvents, getMyTickets, registerForEvent } from "../../api/EventApi";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { buildAuthIntent } from "../../utils/authContinuation";
import EventCard from "../../components/events/EventCard";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";

function describeError(error) {
    return error.response?.data?.message ?? "Les événements ne peuvent pas être chargés pour le moment.";
}

export default function EventsList() {
    const navigate = useNavigate();
    const { isAuthenticated, role } = useAuth();
    const { notify } = useToast();
    const [events, setEvents] = useState([]);
    const [tickets, setTickets] = useState([]);
    const [capabilities, setCapabilities] = useState({ simulatedPaymentsEnabled: false });
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [pendingId, setPendingId] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        setLoadError("");
        try {
            const [eventData, capabilityData] = await Promise.all([getPublicEvents(), getPublicCapabilities()]);
            setEvents(eventData);
            setCapabilities(capabilityData);
            if (isAuthenticated && role === "participant") {
                try { setTickets(await getMyTickets()); } catch { setTickets([]); }
            } else setTickets([]);
        } catch (error) {
            setLoadError(describeError(error));
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated, role]);

    useEffect(() => { load(); }, [load]);

    const filteredEvents = useMemo(() => {
        const normalizedQuery = query.trim().toLocaleLowerCase("fr");
        if (!normalizedQuery) return events;
        return events.filter((event) => `${event.title} ${event.location}`.toLocaleLowerCase("fr").includes(normalizedQuery));
    }, [events, query]);

    const handleAction = async (event) => {
        if (!isAuthenticated || role !== "participant") {
            navigate("/login", { state: buildAuthIntent(event.id, event.price == null ? "register" : "purchase") });
            return;
        }
        if (event.price != null) {
            navigate(`/events/${event.id}/checkout`);
            return;
        }
        setPendingId(event.id);
        try {
            await registerForEvent(event.id);
            setTickets((current) => [...current, { eventId: event.id, status: "confirmed" }]);
            notify({ tone: "success", title: "Inscription confirmée", description: event.title });
            await load();
        } catch (error) {
            notify({ tone: "error", title: "Inscription impossible", description: describeError(error) });
        } finally {
            setPendingId(null);
        }
    };

    const isRegistered = (eventId) => tickets.some((ticket) => Number(ticket.eventId) === Number(eventId)
        && ["confirmed", "checkedIn"].includes(ticket.status));
    return (
        <div>
            <section className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-9 text-white sm:px-10 sm:py-12 lg:px-14">
                <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10" />
                <div aria-hidden="true" className="pointer-events-none absolute -right-2 -top-10 h-64 w-64 rounded-full border border-brand/60" />
                <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
                    <div className="max-w-3xl">
                        <p className="mb-4 text-sm font-semibold text-white/60">Votre prochain moment d’équipe commence ici</p>
                        <h1 className="max-w-3xl text-4xl leading-[1.04] text-white sm:text-6xl">Des événements à vivre ensemble.</h1>
                        <p className="mt-5 max-w-xl text-base leading-7 text-white/70">Parcourez les rendez-vous ouverts au public, puis choisissez le moment qui rassemble votre équipe.</p>
                    </div>
                    <Link to="/decouvrir" className="inline-flex min-h-12 items-center gap-2 self-start rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10 lg:self-auto">
                        Voir comment ça marche <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    </Link>
                </div>
            </section>

            <section className="pt-10 sm:pt-14" aria-labelledby="upcoming-events-heading">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold text-brand">À l’affiche</p>
                        <h2 id="upcoming-events-heading" className="mt-2 text-3xl sm:text-4xl">Les prochains rendez-vous</h2>
                    </div>
                    <label className="relative block w-full sm:max-w-xs">
                        <span className="sr-only">Rechercher un événement</span>
                        <Search aria-hidden="true" className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ville ou événement" className="min-h-12 w-full rounded-full border border-border bg-surface pl-11 pr-4 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10" />
                    </label>
                </div>

                {loading ? <p role="status" className="py-16 text-center text-sm text-ink-muted">Les prochains événements arrivent…</p> : loadError ? (
                    <Card><EmptyState title="Événements indisponibles" description={loadError} action={<Button type="button" variant="outline" onClick={load}>Réessayer</Button>} /></Card>
                ) : filteredEvents.length === 0 ? (
                    <Card><EmptyState title={query ? "Aucun résultat" : "Aucun événement publié"} description={query ? "Essayez une autre ville ou un autre nom." : "Les événements publiés par votre entreprise apparaîtront ici."} /></Card>
                ) : (
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {filteredEvents.map((event) => {
                            const registered = isRegistered(event.id);
                            const unavailable = event.availability !== "available";
                            const paidUnavailable = event.price != null && !capabilities.simulatedPaymentsEnabled;
                            const label = paidUnavailable ? "Paiement indisponible" : event.price == null ? "Participer" : "Choisir ce billet";
                            return <EventCard key={event.id} event={event} registered={registered} actionLabel={label} actionDisabled={unavailable || paidUnavailable || pendingId === event.id} onAction={handleAction} />;
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}
