package fr.cesi.pme.community.infrastructure;

import fr.cesi.pme.community.domain.Listing;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "listings")
class ListingEntity {
    @Id
    private UUID id;
    @Column(name = "owner_id", updatable = false)
    private String owner;
    private String title;
    private String description;
    @Enumerated(EnumType.STRING)
    private Listing.Type type;
    @Enumerated(EnumType.STRING)
    private Listing.Status status;
    @Column(updatable = false)
    private Instant createdAt;
    @Version
    private long version;

    protected ListingEntity() {}

    ListingEntity(Listing listing) {
        id = listing.id();
        owner = listing.owner();
        createdAt = listing.createdAt();
        apply(listing);
    }

    void apply(Listing listing) {
        title = listing.title();
        description = listing.description();
        type = listing.type();
        status = listing.status();
    }

    Listing toDomain() {
        return new Listing(id, owner, title, description, type, status, createdAt);
    }
}
