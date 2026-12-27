package fr.cesi.pme.community.application;

import fr.cesi.pme.community.domain.Listing;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ListingRepository {
    void insert(Listing listing);
    Optional<Listing> findPublished(UUID id);
    List<Listing> published(int offset, int limit);
    List<Listing> ownedBy(String owner, int offset, int limit);
    void update(Listing listing);
}
