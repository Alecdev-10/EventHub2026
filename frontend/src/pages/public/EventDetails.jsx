import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, MapPin, TicketCheck } from "lucide-react";
import { getPublicCapabilities, getPublicEvent, getMyTickets, registerForEvent } from "../../api/EventApi";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { buildAuthIntent } from "../../utils/authContinuation";
import { formatDate, formatPrice, formatTime } from "../../utils/format";
import ImageWithFallback from "../../components/ImageWithFallback";
import EventAvailability from "../../components/events/EventAvailability";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";

export default function PublicEventDetails() {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, role } = useAuth();
    const { notify } = useToast();
    const [event, setEvent] = useState(null);
    const [registered, setRegistered] = useState(false);
    const [simulationEnabled, setSimulationEnabled] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [pending, setPending] = useState(false);
    const resumeStarted = useRef(false);

    const load = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const [publicEvent, capabilities] = await Promise.all([getPublicEvent(id), getPublicCapabilities()]);
            setEvent(publicEvent);
            setSimulationEnabled(capabilities.simulatedPaymentsEnabled);
            if (isAuthenticated && role === "participant") {
                try {
                    const tickets = await getMyTickets();
                    setRegistered(tickets.some((ticket) => Number(ticket.eventId) === Number(id)
                        && ["confirmed", "checkedIn"].includes(ticket.status)));
                } catch { setRegistered(false); }
            } else setRegistered(false);
        } catch (requestError) {
            setError(requestError.response?.status === 404 ? "not-found" : "unavailable");
        } finally {
            setLoading(false);
        }
    }, [id, isAuthenticated, role]);

    useEffect(() => { load(); }, [load]);

    const handleAction = useCallback(() => {
        if (!event) return;
        if (!isAuthenticated || role !== "participant") {
            navigate("/login", { state: buildAuthIntent(event.id, event.price == null ? "register" : "purchase") });
            return;
        }
        if (event.price != null) {
            navigate(`/events/${event.id}/checkout`);
            return;
        }
        setPending(true);
        registerForEvent(event.id).then(() => {
            setRegistered(true);
            notify({ tone: "success", title: "Inscription confirmée", description: event.title });
        }).catch((requestError) => {
            notify({ tone: "error", title: "Inscription impossible", description: requestError.response?.data?.message ?? "Vérifiez votre connexion puis réessayez." });
        }).finally(() => setPending(false));
    }, [event, isAuthenticated, navigate, notify, role]);

    useEffect(() => {
        if (!loading && event && location.state?.resumeIntent === "register" && isAuthenticated && role === "participant" && !registered && !resumeStarted.current) {
            resumeStarted.current = true;
            handleAction();
        }
    }, [event, handleAction, isAuthenticated, location.state, loading, registered, role]);

    if (loading) return <p role="status" className="py-20 text-center text-sm text-ink-muted">Chargement de l’événement…</p>;
    if (error || !event) return <Card className="mx-auto max-w-3xl p-8"><h1 className="text-3xl">{error === "not-found" ? "Cet événement n’est pas disponible" : "Impossible de charger cet événement"}</h1><p className="mt-3 text-sm text-ink-muted">{error === "not-found" ? "Il a peut-être été retiré du programme." : "Vérifiez votre connexion au serveur."}</p><Link to="/events" className="mt-6 inline-flex text-sm font-semibold text-brand">Voir les événements</Link></Card>;

    const isPaid = event.price != null;
    const unavailable = event.availability !== "available";
    const disabled = unavailable || pending || (isPaid && !simulationEnabled);
    const actionLabel = registered ? "Vous êtes inscrit" : unavailable ? (event.availability === "full" ? "Complet" : "Inscriptions terminées") : isPaid ? simulationEnabled ? "Continuer vers le paiement" : "Paiement indisponible" : "Participer à l’événement";

    return (
        <div className="mx-auto max-w-5xl">
            <Link to="/events" className="mb-6 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand hover:text-brand-strong"><ArrowLeft aria-hidden="true" className="h-4 w-4" />Tous les événements</Link>
            <Card className="overflow-hidden">
                <div className="relative">
                    <ImageWithFallback src={event.image || undefined} alt={event.title} className="h-64 w-full object-cover sm:h-[26rem]" />
                    <div className="absolute bottom-5 left-5"><EventAvailability value={event.availability} /></div>
                </div>
                <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1fr_19rem]">
                    <div>
                        <h1 className="max-w-3xl text-4xl sm:text-5xl">{event.title}</h1>
                        <div className="mt-6 grid gap-3 text-sm text-ink-muted sm:grid-cols-2">
                            <p className="flex items-center gap-2.5"><CalendarDays aria-hidden="true" className="h-4 w-4 text-brand" /><span>{formatDate(event.startDate)} · {formatTime(event.startDate)}</span></p>
                            <p className="flex items-center gap-2.5"><MapPin aria-hidden="true" className="h-4 w-4 text-brand" />{event.location}</p>
                        </div>
                        <div className="mt-8 border-t border-border pt-6">
                            <h2 className="text-2xl">À propos</h2>
                            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink-muted">{event.description}</p>
                        </div>
                    </div>
                    <aside className="h-fit rounded-2xl border border-border bg-surface-alt p-5 sm:p-6">
                        <p className="text-sm text-ink-muted">Accès à l’événement</p>
                        <p className="mt-2 text-3xl font-semibold text-ink">{formatPrice(event.price)}</p>
                        <p className="mt-2 text-xs leading-5 text-ink-muted">Aucune liste de participants n’est affichée ici.</p>
                        {isPaid && simulationEnabled && <p className="mt-4 rounded-xl border border-brand/20 bg-brand-subtle px-3 py-3 text-xs leading-5 text-brand-strong">Paiement de démonstration : aucun débit réel ne sera effectué.</p>}
                        <Button type="button" className="mt-5 w-full" disabled={disabled || registered} loading={pending} onClick={handleAction}>
                            <TicketCheck aria-hidden="true" className="h-4 w-4" />{actionLabel}
                        </Button>
                        {!isAuthenticated && <p className="mt-3 text-center text-xs text-ink-muted">La connexion sera demandée pour continuer.</p>}
                    </aside>
                </div>
            </Card>
        </div>
    );
}
