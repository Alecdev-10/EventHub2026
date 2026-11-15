import { createElement, useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle, CircleAlert, CreditCard, TicketCheck, XCircle } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { getPublicCapabilities, getPublicEvent } from "../../api/EventApi";
import { simulatePayment } from "../../api/PaymentApi";
import { useToast } from "../../contexts/ToastContext";
import { formatDate, formatPrice, formatTime } from "../../utils/format";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

const outcomes = [
    { id: "succeeded", title: "Simuler un paiement réussi", note: "Crée un billet utilisable par le scanner.", icon: CheckCircle },
    { id: "failed", title: "Simuler un refus", note: "Aucun billet ne sera créé.", icon: CircleAlert },
    { id: "cancelled", title: "Annuler la tentative", note: "Aucun billet ne sera créé.", icon: XCircle },
];

export default function SimulatedCheckout() {
    const { id } = useParams();
    const { notify } = useToast();
    const [event, setEvent] = useState(null);
    const [enabled, setEnabled] = useState(false);
    const [loading, setLoading] = useState(true);
    const [pending, setPending] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    const attemptRef = useRef(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const [eventData, capabilities] = await Promise.all([getPublicEvent(id), getPublicCapabilities()]);
            setEvent(eventData);
            setEnabled(capabilities.simulatedPaymentsEnabled);
        } catch (requestError) {
            setError(requestError.response?.status === 404 ? "Cet événement n’est pas disponible." : requestError.response?.data?.message ?? "Impossible de charger le paiement.");
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => { load(); }, [load]);

    const submitOutcome = async (outcome) => {
        if (!attemptRef.current || attemptRef.current.outcome !== outcome) {
            attemptRef.current = { outcome, key: crypto.randomUUID() };
        }
        setPending(true);
        setError("");
        try {
            const response = await simulatePayment(id, outcome, attemptRef.current.key);
            setResult(response);
            const success = response.payment.status === "succeeded";
            notify({ tone: success ? "success" : response.payment.status === "failed" ? "error" : "info", title: success ? "Paiement de démonstration réussi" : response.payment.status === "failed" ? "Paiement simulé refusé" : "Tentative annulée", description: success ? "Votre billet EventHub est prêt. Aucun débit réel n’a eu lieu." : "Aucun billet utilisable n’a été créé." });
        } catch (requestError) {
            setError(requestError.response?.data?.message ?? "Le paiement simulé n’a pas abouti. Vous pouvez réessayer.");
        } finally {
            setPending(false);
        }
    };

    if (loading) return <p role="status" className="py-20 text-center text-sm text-ink-muted">Préparation de la démonstration…</p>;
    if (!event) return <Card className="mx-auto max-w-2xl p-7"><h1 className="text-3xl">Paiement indisponible</h1><p role="alert" className="mt-3 text-sm text-ink-muted">{error || "L’événement n’est pas disponible."}</p><Link to={`/events/${id}`} className="mt-6 inline-flex text-sm font-semibold text-brand">Retour à l’événement</Link></Card>;

    if (event.price == null || event.availability !== "available") return <Card className="mx-auto max-w-2xl p-7"><h1 className="text-3xl">Cet achat n’est pas disponible</h1><p className="mt-3 text-sm text-ink-muted">L’événement est gratuit, complet ou les inscriptions sont terminées.</p><Link to={`/events/${id}`} className="mt-6 inline-flex text-sm font-semibold text-brand">Retour à l’événement</Link></Card>;

    const successfulTicket = result?.payment?.status === "succeeded" ? result.ticket : null;

    return (
        <div className="mx-auto max-w-4xl">
            <Link to={`/events/${id}`} className="mb-6 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand hover:text-brand-strong"><ArrowLeft aria-hidden="true" className="h-4 w-4" />Retour à l’événement</Link>
            <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
                <Card className="p-6 sm:p-8">
                    <p className="text-sm font-semibold text-brand">Billet événementiel</p>
                    <h1 className="mt-3 text-4xl">Finaliser votre réservation</h1>
                    <p className="mt-3 text-sm leading-6 text-ink-muted">Cette étape simule un paiement pour la démonstration EventHub.</p>
                    <div className="mt-7 rounded-2xl bg-surface-alt p-5">
                        <h2 className="text-2xl">{event.title}</h2>
                        <p className="mt-3 text-sm text-ink-muted">{formatDate(event.startDate)} · {formatTime(event.startDate)}</p>
                        <p className="mt-1 text-sm text-ink-muted">{event.location}</p>
                        <div className="mt-5 flex items-end justify-between border-t border-border pt-4"><span className="text-sm text-ink-muted">Total · FCFA</span><strong className="text-2xl">{formatPrice(event.price)}</strong></div>
                    </div>
                    <div className="mt-5 flex gap-3 rounded-xl border border-brand/25 bg-brand-subtle/70 p-4 text-sm leading-6 text-brand-strong">
                        <CreditCard aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
                        <p><strong>Paiement simulé — aucun débit réel.</strong> Aucune donnée bancaire n’est demandée. Choisissez un résultat de démonstration ci-dessous.</p>
                    </div>
                    {!enabled && <p role="alert" className="mt-4 text-sm text-danger">La simulation est désactivée sur ce serveur.</p>}
                    {error && <p role="alert" className="mt-4 rounded-lg bg-danger/5 p-3 text-sm text-danger">{error}</p>}
                    <div className="mt-7 grid gap-3">
                        {outcomes.map(({ id: outcome, title, note, icon }) => <button key={outcome} type="button" disabled={pending || !enabled || !!successfulTicket} onClick={() => submitOutcome(outcome)} className="flex min-h-[76px] items-center gap-4 rounded-xl border border-border bg-surface px-4 py-3 text-left transition-colors hover:border-brand hover:bg-brand-subtle/30 focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50">
                            {createElement(icon, { "aria-hidden": true, className: "h-5 w-5 shrink-0 text-brand" })}
                            <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{title}</span><span className="mt-1 block text-xs text-ink-muted">{note}</span></span>
                            {pending && <span className="text-xs text-ink-muted">En cours…</span>}
                        </button>)}
                    </div>
                </Card>

                <aside className="lg:pt-3">
                    {successfulTicket ? (
                        <Card className="overflow-hidden">
                            <div className="bg-ink p-6 text-white"><span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold">Billet · paiement simulé</span><h2 className="mt-5 text-3xl text-white">Votre entrée est prête.</h2><p className="mt-2 text-sm text-white/70">Aucun montant n’a été débité.</p></div>
                            <div className="p-6"><div className="mx-auto grid w-fit place-items-center rounded-xl bg-white p-4 shadow-sm"><QRCodeSVG value={successfulTicket.qrCode} size={180} level="M" title={`QR du billet ${event.title}`} /></div><p className="mt-4 break-all text-center font-mono text-xs text-ink-muted">{successfulTicket.qrCode}</p><p className="mt-3 rounded-lg bg-brand-subtle p-3 text-center text-xs font-semibold text-brand-strong">Ce billet fonctionne dans le scanner de démonstration.</p><Link to="/user/tickets" className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-strong"><TicketCheck aria-hidden="true" className="h-4 w-4" />Retrouver mes billets</Link></div>
                        </Card>
                    ) : result ? (
                        <Card className="p-6"><h2 className="text-2xl">{result.payment.status === "failed" ? "Paiement refusé" : "Tentative annulée"}</h2><p className="mt-3 text-sm leading-6 text-ink-muted">Aucun billet n’a été créé. Vous pouvez choisir un autre scénario ou quitter cette page.</p><button type="button" onClick={() => { setResult(null); attemptRef.current = null; }} className="mt-5 text-sm font-semibold text-brand">Choisir un autre résultat</button></Card>
                    ) : (
                        <div className="rounded-2xl border border-border bg-surface px-6 py-7"><p className="text-sm font-semibold text-ink">Après la simulation</p><p className="mt-2 text-sm leading-6 text-ink-muted">En cas de réussite, EventHub crée un vrai billet de démonstration. L’agent de scan peut ensuite vérifier son QR code.</p></div>
                    )}
                </aside>
            </div>
        </div>
    );
}
