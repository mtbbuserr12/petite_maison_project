package fr.cesi.pme.community;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import fr.cesi.pme.community.application.ListingRepository;
import fr.cesi.pme.community.domain.Listing;
import org.springframework.transaction.support.TransactionTemplate;

import static org.assertj.core.api.Assertions.*;

@Import(TestDatabase.class)
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ListingIT {
    @Test
    void persistsAcrossTransactions(@Autowired ListingRepository repository, @Autowired TransactionTemplate tx) {
        Listing listing = Listing.publish("owner-it", "Figurine", null, Listing.Type.DON);
        tx.executeWithoutResult(s -> repository.insert(listing));
        tx.executeWithoutResult(s -> {
            Listing saved = repository.findPublished(listing.id()).orElseThrow();
            assertThat(saved.owner()).isEqualTo("owner-it");
            repository.update(saved.edit("owner-it", "BD", "Ancienne", Listing.Type.ECHANGE));
        });
        tx.executeWithoutResult(s -> {
            Listing changed = repository.findPublished(listing.id()).orElseThrow();
            assertThat(changed.title()).isEqualTo("BD");
            assertThat(changed.type()).isEqualTo(Listing.Type.ECHANGE);
            repository.update(changed.withdraw("owner-it"));
        });
        tx.executeWithoutResult(s -> {
            assertThat(repository.findPublished(listing.id())).isEmpty();
            assertThat(repository.published(0, 20)).extracting(Listing::id).doesNotContain(listing.id());
            assertThat(repository.ownedBy("owner-it", 0, 20)).extracting(Listing::status)
                    .containsExactly(Listing.Status.WITHDRAWN);
        });
    }
}
