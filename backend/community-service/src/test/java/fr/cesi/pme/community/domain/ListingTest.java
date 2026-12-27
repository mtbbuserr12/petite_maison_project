package fr.cesi.pme.community.domain;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.*;

class ListingTest {
    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"   ", "\t\n", "\u2003", "\u00A0"})
    void rejectsBlankTitle(String title) {
        assertThatIllegalArgumentException()
                .isThrownBy(() -> Listing.publish("alice", title, null, Listing.Type.DON))
                .withMessageContaining("Titre");
    }

    @ParameterizedTest
    @EnumSource(Listing.Type.class)
    void publishesValidListing(Listing.Type type) {
        Listing listing = Listing.publish("alice", "Figurine", null, type);
        assertThat(listing.type()).isEqualTo(type);
        assertThat(listing.status()).isEqualTo(Listing.Status.PUBLISHED);
        assertThat(listing.title()).isEqualTo("Figurine");
        assertThat(listing.owner()).isEqualTo("alice");
    }

    @Test
    void requiresTypeAndOwner() {
        assertThatIllegalArgumentException().isThrownBy(() -> Listing.publish("alice", "BD", null, null));
        assertThatIllegalArgumentException().isThrownBy(() -> Listing.publish(" ", "BD", null, Listing.Type.DON));
    }

    @Test
    void onlyOwnerCanEditOrWithdraw() {
        Listing listing = Listing.publish("alice", "BD", null, Listing.Type.DON);
        assertThatThrownBy(() -> listing.edit("bob", "Livre", null, Listing.Type.DON))
                .isInstanceOf(Listing.NotOwner.class);
        assertThatThrownBy(() -> listing.withdraw("bob")).isInstanceOf(Listing.NotOwner.class);
        assertThatIllegalArgumentException().isThrownBy(() -> listing.edit("alice", "  ", null, Listing.Type.DON));
        assertThatIllegalStateException().isThrownBy(() -> listing.withdraw("alice").withdraw("alice"));
    }
}
