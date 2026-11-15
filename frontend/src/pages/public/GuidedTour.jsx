import { createElement, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, CheckCircle, CircleAlert, ClipboardList, MapPin, ShieldCheck, TicketCheck, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { sampleCheckoutOutcomes, sampleEvent, sampleScans, tourChapters } from "../../data/guidedTourFixtures";
import Card from "../../components/ui/Card";

const scanIcons = { success: CheckCircle, warning: CircleAlert, danger: XCircle };

function ParticipantPreview() {
    const [outcome, setOutcome] = useState("succeeded");
    const selectedOutcome = sampleCheckoutOutcomes.find((item) => item.id === outcome);
    return (
        <Card className="overflow-hidden bg-surface">
            <div className="relative h-36 overflow-hidden bg-ink sm:h-48">
                <div aria-hidden="true" className="absolute -right-8 -top-20 h-60 w-60 rounded-full border border-white/15" />
                <div aria-hidden="true" className="absolute -right-1 -top-12 h-44 w-44 rounded-full border border-brand/70" />
                <div className="absolute bottom-4 left-5"><span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink">Aperçu fictif</span></div>
            </div>
            <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3"><h3 className="text-2xl">{sampleEvent.title}</h3><span className="text-sm font-semibold text-brand">{sampleEvent.price}</span></div>
                <p className="mt-4 flex items-center gap-2 text-sm text-ink-muted"><CalendarDays className="h-4 w-4 text-brand" />{sampleEvent.date}</p>
                <p className="mt-2 flex items-center gap-2 text-sm text-ink-muted"><MapPin className="h-4 w-4 text-brand" />{sampleEvent.location}</p>
                <div className="mt-5 rounded-xl border border-brand/20 bg-brand-subtle/40 p-4">
                    <p className="text-sm font-semibold">Paiement simulé</p>
                    <p className="mt-1 text-xs leading-5 text-ink-muted">Aucune donnée bancaire demandée. Aucun débit réel.</p>
                    <div className="mt-3 flex flex-wrap gap-2" aria-label="Choisir un résultat de paiement fictif">
                        {sampleCheckoutOutcomes.map((item) => <button key={item.id} type="button" aria-pressed={outcome === item.id} onClick={() => setOutcome(item.id)} className={["min-h-9 rounded-full border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand", outcome === item.id ? "border-brand bg-brand text-white" : "border-brand/20 bg-surface text-brand-strong hover:bg-white"].join(" ")}>{item.label}</button>)}
                    </div>
                    <p role="status" aria-live="polite" className="mt-3 text-xs font-medium text-ink">{selectedOutcome.message}</p>
                </div>
                {outcome === "succeeded" && <div className="mt-4 rounded-xl border border-dashed border-brand/40 p-4 text-center">
                    <TicketCheck aria-hidden="true" className="mx-auto h-6 w-6 text-brand" />
                    <p className="mt-2 text-xs font-bold tracking-wide text-brand-strong">{sampleEvent.ticketCode}</p>
                    <p className="mt-1 text-xs text-ink-muted">Billet fictif, sans QR scannable.</p>
                </div>}
            </div>
        </Card>
    );
}

function ScannerPreview({ selected, onSelect }) {
    const result = sampleScans.find((scan) => scan.id === selected);
    const Icon = scanIcons[result.tone];
    return (
        <Card className="p-5 sm:p-7">
            <div className="rounded-2xl bg-ink p-6 text-white sm:p-8">
                <p className="text-xs font-semibold text-white/55">APERÇU DE CONTRÔLE · DÉMO</p>
                <div className="mx-auto mt-7 grid aspect-square max-w-48 place-items-center rounded-2xl border border-dashed border-white/30 bg-white/5">
                    <ShieldCheck aria-hidden="true" className="h-16 w-16 text-white/60" />
                </div>
                <div className="mt-6 rounded-xl bg-white p-4 text-center text-ink">
                    <p className="text-xs text-ink-muted">Résultat exemple</p>
                    <p className="mt-1 text-xl font-semibold">{result.label}</p>
                    <p className="mt-1 text-sm text-ink-muted">{result.note}</p>
                </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2" aria-label="Choisir un résultat de démonstration">
                {sampleScans.map((scan) => <button key={scan.id} type="button" aria-pressed={selected === scan.id} onClick={() => onSelect(scan.id)} className={["min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand", selected === scan.id ? "border-ink bg-ink text-white" : "border-border bg-surface text-ink-muted hover:border-ink"].join(" ")}>{scan.label}</button>)}
            </div>
        </Card>
    );
}

function OrganizationPreview() {
    return (
        <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-border bg-surface-alt px-5 py-4"><div><p className="text-xs text-ink-muted">Espace organisation</p><h3 className="mt-1 text-xl">Vue d’ensemble</h3></div><span className="rounded-full bg-brand-subtle px-3 py-1 text-xs font-semibold text-brand-strong">Exemple</span></div>
            <div className="grid gap-px bg-border sm:grid-cols-2">
                {[["Événements", "Programme et publication", CalendarDays], ["Billets", "Inscriptions et capacités", TicketCheck], ["Équipes", "Rôles et accès", ShieldCheck], ["Activité", "Suivi des opérations", ClipboardList]].map(([title, note, Icon]) => <div key={title} className="bg-surface p-5">{createElement(Icon, { "aria-hidden": true, className: "h-5 w-5 text-brand" })}<p className="mt-4 font-semibold">{title}</p><p className="mt-1 text-sm text-ink-muted">{note}</p></div>)}
            </div>
            <p className="bg-surface-alt px-5 py-4 text-xs leading-5 text-ink-muted">Aperçu illustratif. L’adresse de connexion à l’administration n’est pas affichée ici.</p>
        </Card>
    );
}

export default function GuidedTour() {
    const [chapterIndex, setChapterIndex] = useState(0);
    const [scanResult, setScanResult] = useState("valid");
    const chapter = tourChapters[chapterIndex];

    return (
        <div className="mx-auto max-w-6xl">
            <Link to="/events" className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand hover:text-brand-strong"><ArrowLeft aria-hidden="true" className="h-4 w-4" />Retour aux événements</Link>
            <header className="mt-6 max-w-3xl">
                <p className="text-sm font-semibold text-brand">Visite guidée interactive</p>
                <h1 className="mt-3 text-4xl sm:text-6xl">EventHub, en situation.</h1>
                <p className="mt-5 text-base leading-7 text-ink-muted">Explorez les trois espaces et leurs gestes clés. Tout ce qui suit est fictif : aucune inscription, aucun scan et aucun paiement ne sont envoyés.</p>
            </header>
            <div className="mt-9 flex flex-wrap gap-2 border-b border-border pb-4" role="tablist" aria-label="Espaces EventHub">
                {tourChapters.map((item, index) => <button key={item.id} type="button" role="tab" aria-selected={chapterIndex === index} onClick={() => setChapterIndex(index)} className={["min-h-11 rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand", chapterIndex === index ? "bg-ink text-white" : "bg-surface text-ink-muted hover:bg-brand-subtle hover:text-brand-strong"].join(" ")}>{item.label}</button>)}
            </div>
            <section className="tour-panel-enter grid gap-8 py-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center" role="tabpanel" key={chapter.id}>
                <div>
                    <span className="inline-flex rounded-full bg-brand-subtle px-3 py-1.5 text-xs font-semibold text-brand-strong">Démonstration · données fictives</span>
                    <h2 className="mt-5 text-4xl sm:text-5xl">{chapter.title}</h2>
                    <p className="mt-4 max-w-lg text-base leading-7 text-ink-muted">{chapter.description}</p>
                    <div className="mt-7 flex flex-wrap gap-3">
                        <Link to="/events" className="inline-flex min-h-12 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-strong">Voir les événements</Link>
                        <Link to="/register" className="inline-flex min-h-12 items-center rounded-full border border-border bg-surface px-5 text-sm font-semibold text-ink hover:border-brand">Créer un compte</Link>
                    </div>
                    <div className="mt-9 flex items-center gap-3">
                        <button type="button" disabled={chapterIndex === 0} onClick={() => setChapterIndex((index) => index - 1)} aria-label="Section précédente" className="grid h-11 w-11 place-items-center rounded-full border border-border text-ink transition-colors hover:border-brand disabled:opacity-40"><ArrowLeft className="h-4 w-4" /></button>
                        <span className="text-sm text-ink-muted">{chapterIndex + 1} / {tourChapters.length}</span>
                        <button type="button" disabled={chapterIndex === tourChapters.length - 1} onClick={() => setChapterIndex((index) => index + 1)} aria-label="Section suivante" className="grid h-11 w-11 place-items-center rounded-full border border-border text-ink transition-colors hover:border-brand disabled:opacity-40"><ArrowRight className="h-4 w-4" /></button>
                    </div>
                </div>
                <div className="min-w-0">{chapter.preview === "participant" ? <ParticipantPreview /> : chapter.preview === "scanner" ? <ScannerPreview selected={scanResult} onSelect={setScanResult} /> : <OrganizationPreview />}</div>
            </section>
        </div>
    );
}
