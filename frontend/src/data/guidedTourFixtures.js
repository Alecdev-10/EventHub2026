export const tourChapters = [
    {
        id: "participant",
        label: "Participant",
        title: "Un billet, sans détour.",
        description: "Retrouvez les rendez-vous ouverts, choisissez votre place et gardez votre billet au même endroit.",
        preview: "participant",
    },
    {
        id: "scanAgent",
        label: "Agent de scan",
        title: "Une entrée contrôlée en un instant.",
        description: "L’agent vérifie le billet, l’événement associé et son statut avant d’autoriser l’accès.",
        preview: "scanner",
    },
    {
        id: "organization",
        label: "Organisation",
        title: "Toute l’équipe suit le même programme.",
        description: "Les organisateurs préparent les événements et coordonnent les équipes depuis leur espace de gestion.",
        preview: "organization",
    },
];

export const sampleEvent = {
    title: "Rencontre des équipes",
    date: "Samedi 24 octobre · 18 h 30",
    location: "Cotonou, Bénin",
    price: "5 000 FCFA",
    ticketCode: "DÉMO · AUCUN ACCÈS RÉEL",
};

export const sampleCheckoutOutcomes = [
    { id: "succeeded", label: "Réussite", message: "Billet de démonstration créé · aucun débit réel." },
    { id: "failed", label: "Refus", message: "Paiement simulé refusé · aucun billet créé." },
    { id: "cancelled", label: "Annulation", message: "Tentative annulée · aucun billet créé." },
];

export const sampleScans = [
    { id: "valid", label: "Billet valide", note: "Entrée autorisée", tone: "success" },
    { id: "duplicate", label: "Déjà utilisé", note: "Vérifiez auprès du responsable", tone: "warning" },
    { id: "invalid", label: "Billet invalide", note: "Accès refusé", tone: "danger" },
];
