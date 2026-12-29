package fr.cesi.pme.moderation.application;

import java.util.UUID;

public interface ListingDirectory {
    String visibleOwner(UUID listingId);

    void hide(UUID listingId, UUID decisionId);

    class Unavailable extends RuntimeException {}
}
