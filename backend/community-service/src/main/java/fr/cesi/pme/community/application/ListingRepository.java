package fr.cesi.pme.community.application;

import fr.cesi.pme.community.domain.Listing;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ListingRepository {
    void insert(Listing listing);
    Optional<Listing> find(UUID id);
    default Optional<Listing> findPublished(UUID id) {
        return find(id).filter(listing -> listing.status() == Listing.Status.PUBLISHED);
    }
    List<Listing> published(int offset, int limit);
    List<Listing> ownedBy(String owner, int offset, int limit);
    void update(Listing listing);
}
