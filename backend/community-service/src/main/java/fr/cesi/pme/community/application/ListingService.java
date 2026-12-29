package fr.cesi.pme.community.application;

import fr.cesi.pme.community.domain.Listing;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class ListingService {
    public static class NotFound extends RuntimeException {}

    private final ListingRepository repository;

    public ListingService(ListingRepository repository) {
        this.repository = repository;
    }

    public List<Listing> published(int page, int size) {
        return repository.published(offset(page, size), size);
    }

    public List<Listing> mine(String owner, int page, int size) {
        return repository.ownedBy(owner, offset(page, size), size);
    }

    private int offset(int page, int size) {
        if (page < 0 || size < 1 || size > 100 || page > Integer.MAX_VALUE / size) {
            throw new IllegalArgumentException("Pagination invalide");
        }
        return page * size;
    }

    public Listing detail(UUID id) {
        return repository.findPublished(id).orElseThrow(NotFound::new);
    }

    @Transactional
    public Listing create(String owner, String title, String description, Listing.Type type) {
        Listing listing = Listing.publish(owner, title, description, type);
        repository.insert(listing);
        return listing;
    }

    @Transactional
    public Listing edit(UUID id, String actor, String title, String description, Listing.Type type) {
        Listing listing = detail(id).edit(actor, title, description, type);
        repository.update(listing);
        return listing;
    }

    @Transactional
    public void withdraw(UUID id, String actor) {
        repository.update(detail(id).withdraw(actor));
    }

    @Transactional
    public void hide(UUID id) {
        var listing = repository.find(id).orElseThrow(NotFound::new);
        try {
            repository.update(listing.hide());
        } catch (IllegalStateException withdrawn) {
            throw new NotFound();
        }
    }
}
