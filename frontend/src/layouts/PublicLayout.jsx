import { Link, NavLink, Outlet } from "react-router-dom";
import { Compass, TicketCheck } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import Logo from "../components/Logo";
import BrandFooter from "../components/ui/BrandFooter";

const linkClass = ({ isActive }) => [
    "inline-flex min-h-10 items-center rounded-full px-3 text-sm font-semibold transition-colors",
    isActive ? "bg-brand-subtle text-brand-strong" : "text-ink-muted hover:bg-surface-alt hover:text-ink",
].join(" ");

export default function PublicLayout() {
    const { isAuthenticated, role } = useAuth();
    const accountPath = role === "scanAgent" ? "/scan-agent" : "/user";
    const hasFrontendAccount = role === "participant" || role === "scanAgent";

    return (
        <div className="min-h-screen bg-surface-alt">
            <header className="border-b border-border bg-surface/95">
                <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
                    <Link to="/" aria-label="EventHub, accueil"><Logo /></Link>
                    <nav aria-label="Navigation principale" className="flex items-center gap-1 sm:gap-2">
                        <NavLink to="/events" className={linkClass}>Événements</NavLink>
                        <NavLink to="/decouvrir" className={linkClass}><Compass aria-hidden="true" className="mr-2 h-4 w-4" />Découvrir</NavLink>
                        <Link to="/contact" className="hidden min-h-10 items-center rounded-full px-3 text-sm font-semibold text-ink-muted transition-colors hover:bg-surface-alt hover:text-ink md:inline-flex">Contact</Link>
                        {isAuthenticated && hasFrontendAccount ? (
                            <Link to={accountPath} className="ml-1 inline-flex min-h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-strong">
                                <TicketCheck aria-hidden="true" className="h-4 w-4" /><span className="hidden sm:inline">Mon espace</span>
                            </Link>
                        ) : (
                            <div className="ml-1 flex items-center gap-2">
                                <Link to="/login" className="hidden min-h-10 items-center px-3 text-sm font-semibold text-ink-muted hover:text-ink sm:inline-flex">Connexion</Link>
                                <Link to="/register" className="inline-flex min-h-10 items-center rounded-full bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-strong">Créer un compte</Link>
                            </div>
                        )}
                    </nav>
                </div>
            </header>
            <main className="mx-auto min-h-[calc(100vh-150px)] max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
                <Outlet />
            </main>
            <div className="border-t border-border bg-surface px-5 py-5 sm:px-8"><BrandFooter className="mx-auto max-w-7xl" /></div>
        </div>
    );
}
