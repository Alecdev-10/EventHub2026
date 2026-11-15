import { BadgeCheck, CircleAlert, TicketX } from "lucide-react";
import Badge from "../ui/Badge";

const labels = {
    available: ["Places disponibles", "success", BadgeCheck],
    full: ["Complet", "warning", CircleAlert],
    closed: ["Inscriptions terminées", "neutral", TicketX],
};

export default function EventAvailability({ value }) {
    const [label, tone, Icon] = labels[value] ?? labels.closed;
    return <Badge tone={tone}><Icon aria-hidden="true" className="h-3.5 w-3.5" />{label}</Badge>;
}
