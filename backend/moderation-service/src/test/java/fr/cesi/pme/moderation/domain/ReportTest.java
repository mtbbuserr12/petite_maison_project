package fr.cesi.pme.moderation.domain;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.UUID;

import static fr.cesi.pme.moderation.domain.Decision.Action.*;
import static fr.cesi.pme.moderation.domain.Report.Status.*;
import static org.assertj.core.api.Assertions.*;

class ReportTest {
    private final UUID listing = UUID.randomUUID();
    private final Report report = Report.submit(listing, "owner", "member", "  Hors sujet  ");

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"   ", "\t\n", "\u00a0", "a\0b"})
    void rejectsInvalidReasons(String reason) {
        assertThatIllegalArgumentException().isThrownBy(() -> Report.submit(listing, "a", "b", reason));
    }

    @Test
    void requiresTwoDistinctUsersAndAListing() {
        assertThatThrownBy(() -> Report.submit(listing, "a", "a", "motif")).isInstanceOf(Report.SelfReport.class);
        assertThatIllegalArgumentException().isThrownBy(() -> Report.submit(listing, "", "a", "motif"));
        assertThatIllegalArgumentException().isThrownBy(() -> Report.submit(listing, "a", null, "motif"));
        assertThatIllegalArgumentException().isThrownBy(() -> Report.submit(null, "a", "b", "motif"));
    }

    @Test
    void dismissesWithoutHiding() {
        assertThat(report.reason()).isEqualTo("Hors sujet");
        assertThat(report.status()).isEqualTo(PENDING);
        assertThat(report.active()).isTrue();
        var closed = report.decide(DISMISS, "mod");
        assertThat(closed.status()).isEqualTo(DISMISSED);
        assertThat(closed.active()).isFalse();
        assertThatIllegalStateException().isThrownBy(() -> closed.recordHideResult(true));
        assertThatIllegalStateException().isThrownBy(() -> closed.decide(HIDE, "mod"));
    }

    @Test
    void keepsOneDecisionUntilConfirmation() {
        var pending = report.decide(HIDE, "mod");
        assertThat(pending.status()).isEqualTo(HIDE_PENDING);
        var failed = pending.recordHideResult(false);
        assertThat(failed.status()).isEqualTo(HIDE_FAILED);
        assertThat(failed.active()).isTrue();
        assertThatIllegalStateException().isThrownBy(() -> failed.decide(HIDE, "other"));
        var hidden = failed.decide(HIDE, "mod").recordHideResult(true);
        assertThat(hidden.decision()).isEqualTo(pending.decision());
        assertThat(hidden.status()).isEqualTo(HIDDEN);
        assertThat(hidden.active()).isFalse();
        assertThat(hidden.decide(HIDE, "mod")).isSameAs(hidden);
    }

    @Test
    void rejectsInvalidDecisionsAndInconsistentState() {
        assertThatIllegalArgumentException().isThrownBy(() -> report.decide(null, "mod"));
        assertThatIllegalArgumentException().isThrownBy(() -> report.decide(HIDE, " "));
        assertThatIllegalArgumentException().isThrownBy(() -> new Report(report.id(), listing,
                "member", "motif", report.createdAt(), HIDDEN, null));
    }
}
