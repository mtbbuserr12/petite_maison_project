package fr.cesi.pme.moderation.domain;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

public record Decision(UUID id, Action action, String moderator, Instant decidedAt) {
    public enum Action { DISMISS, HIDE }

    public Decision {
        Objects.requireNonNull(id);
        Objects.requireNonNull(decidedAt);
        if (action == null || moderator == null || moderator.isBlank()) {
            throw new IllegalArgumentException("Décision et modérateur obligatoires");
        }
    }
}
