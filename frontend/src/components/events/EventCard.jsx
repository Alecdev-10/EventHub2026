import { CalendarDays, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import ImageWithFallback from "../ImageWithFallback";
import Card from "../ui/Card";
import Button from "../ui/Button";
import EventAvailability from "./EventAvailability";
import { formatDate, formatPrice } from "../../utils/format";

export default function EventCard({ event, onAction, actionLabel, actionDisabled, registered }) {
    return (
        <Card className="group flex h-full flex-col overflow-hidden transition-shadow duration-base hover:shadow-md">
            <Link to={`/events/${event.id}`} className="relative block overflow-hidden" aria-label={`Découvrir ${event.title}`}>
                <ImageWithFallback src={event.image || undefined} alt="" className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]" />
                <div className="absolute bottom-3 left-3"><EventAvailability value={event.availability} /></div>
            </Link>
            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                    <h2 className="text-2xl leading-tight"><Link to={`/events/${event.id}`} className="hover:text-brand">{event.title}</Link></h2>
                    {registered && <span className="shrink-0 rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">Inscrit</span>}
                </div>
                <div className="mt-4 grid gap-2.5 text-sm text-ink-muted">
                    <p className="flex items-center gap-2"><CalendarDays aria-hidden="true" className="h-4 w-4 text-brand" />{formatDate(event.startDate)}</p>
                    <p className="flex items-center gap-2"><MapPin aria-hidden="true" className="h-4 w-4 text-brand" />{event.location}</p>
                </div>
                <div className="mt-auto flex items-end justify-between gap-4 pt-7">
                    <p className="text-lg font-semibold text-ink">{formatPrice(event.price)}</p>
                    <Button type="button" disabled={actionDisabled || registered} onClick={() => onAction(event)}>
                        {registered ? "Déjà inscrit" : actionLabel}
                    </Button>
                </div>
            </div>
        </Card>
    );
}
