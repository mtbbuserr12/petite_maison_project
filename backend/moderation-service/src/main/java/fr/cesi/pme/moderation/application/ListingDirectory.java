package fr.cesi.pme.moderation.application;

import java.util.UUID;

public interface ListingDirectory {
    String visibleOwner(UUID listingId);

    class Unavailable extends RuntimeException {}
}
