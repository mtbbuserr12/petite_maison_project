package fr.cesi.pme.community.application;

import fr.cesi.pme.community.domain.Listing;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;
import static org.mockito.Mockito.*;

class ListingServiceTest {
    @Test
    void rejectsInvalidInputBeforePersistence() {
        ListingRepository repository = mock(ListingRepository.class);
        ListingService service = new ListingService(repository);
        assertThatIllegalArgumentException().isThrownBy(() -> service.create("alice", " ", null, Listing.Type.DON));
        assertThatIllegalArgumentException().isThrownBy(() -> service.published(-1, 1));
        assertThatIllegalArgumentException().isThrownBy(() -> service.published(0, 0));
        assertThatIllegalArgumentException().isThrownBy(() -> service.published(0, 101));
        assertThatIllegalArgumentException().isThrownBy(() -> service.published(Integer.MAX_VALUE, 2));
        verifyNoInteractions(repository);
    }
}
