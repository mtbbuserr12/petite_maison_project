package fr.cesi.pme.moderation.infrastructure;

import fr.cesi.pme.moderation.application.ListingDirectory;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
class CommunityClient implements ListingDirectory {
    @Override
    public String visibleOwner(UUID listingId) {
        // Tant que le canal interne n’est pas raccordé, aucune identité n’est présumée.
        throw new Unavailable();
    }
}
