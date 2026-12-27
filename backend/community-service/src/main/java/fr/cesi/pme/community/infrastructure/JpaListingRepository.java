package fr.cesi.pme.community.infrastructure;

import fr.cesi.pme.community.application.ListingRepository;
import fr.cesi.pme.community.domain.Listing;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
class JpaListingRepository implements ListingRepository {
    private static final String ORDER = " order by l.createdAt desc, l.id desc";
    private final EntityManager manager;

    JpaListingRepository(EntityManager manager) {
        this.manager = manager;
    }

    @Override
    public void insert(Listing listing) {
        manager.persist(new ListingEntity(listing));
    }

    @Override
    public Optional<Listing> findPublished(UUID id) {
        return Optional.ofNullable(manager.find(ListingEntity.class, id))
                .map(ListingEntity::toDomain)
                .filter(listing -> listing.status() == Listing.Status.PUBLISHED);
    }

    @Override
    public List<Listing> published(int offset, int limit) {
        return page(manager.createQuery("from ListingEntity l where l.status = :status" + ORDER, ListingEntity.class)
                .setParameter("status", Listing.Status.PUBLISHED), offset, limit);
    }

    @Override
    public List<Listing> ownedBy(String owner, int offset, int limit) {
        return page(manager.createQuery("from ListingEntity l where l.owner = :owner" + ORDER, ListingEntity.class)
                .setParameter("owner", owner), offset, limit);
    }

    private List<Listing> page(TypedQuery<ListingEntity> query, int offset, int limit) {
        return query.setFirstResult(offset).setMaxResults(limit).getResultList()
                .stream().map(ListingEntity::toDomain).toList();
    }

    @Override
    public void update(Listing listing) {
        // La transaction conserve la version lue pour détecter les écritures concurrentes.
        manager.find(ListingEntity.class, listing.id()).apply(listing);
    }
}
