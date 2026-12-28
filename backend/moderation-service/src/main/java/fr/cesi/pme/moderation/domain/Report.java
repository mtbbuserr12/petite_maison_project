package fr.cesi.pme.moderation.domain;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

public record Report(UUID id, UUID listingId, String reporter, String reason, Instant createdAt,
                     Status status, Decision decision) {
    public enum Status { PENDING, DISMISSED, HIDE_PENDING, HIDE_FAILED, HIDDEN }
    public static class SelfReport extends RuntimeException {}
    public static class Duplicate extends RuntimeException {}

    public Report {
        Objects.requireNonNull(id);
        Objects.requireNonNull(listingId);
        Objects.requireNonNull(createdAt);
        if (reporter == null || reporter.isBlank()) {
            throw new IllegalArgumentException("Auteur obligatoire");
        }
        if (reason == null || reason.indexOf(0) >= 0 ||
                reason.codePoints().allMatch(c -> Character.isWhitespace(c) || Character.isSpaceChar(c))) {
            throw new IllegalArgumentException("Motif obligatoire et sans caractère nul");
        }
        reason = reason.strip();
        boolean valid = switch (status) {
            case PENDING -> decision == null;
            case DISMISSED -> decision != null && decision.action() == Decision.Action.DISMISS;
            case HIDE_PENDING, HIDE_FAILED, HIDDEN -> decision != null && decision.action() == Decision.Action.HIDE;
        };
        if (!valid) throw new IllegalArgumentException("État incompatible avec la décision");
    }

    public static Report submit(UUID listingId, String owner, String reporter, String reason) {
        if (listingId == null || owner == null || owner.isBlank()) {
            throw new IllegalArgumentException("Annonce et propriétaire obligatoires");
        }
        if (owner.equals(reporter)) throw new SelfReport();
        return new Report(UUID.randomUUID(), listingId, reporter, reason, Instant.now(), Status.PENDING, null);
    }

    public boolean active() {
        return status != Status.DISMISSED && status != Status.HIDDEN;
    }

    public Report decide(Decision.Action action, String moderator) {
        if (decision != null) {
            // Une relance à l’identique conserve l’identifiant et la date de la première décision.
            if (decision.action() == action && decision.moderator().equals(moderator)) return this;
            throw new IllegalStateException("Signalement déjà traité");
        }
        var choice = new Decision(UUID.randomUUID(), action, moderator, Instant.now());
        var next = action == Decision.Action.HIDE ? Status.HIDE_PENDING : Status.DISMISSED;
        return new Report(id, listingId, reporter, reason, createdAt, next, choice);
    }

    public Report recordHideResult(boolean confirmed) {
        if (status != Status.HIDE_PENDING && status != Status.HIDE_FAILED) {
            throw new IllegalStateException("Aucun masquage en attente");
        }
        return new Report(id, listingId, reporter, reason, createdAt,
                confirmed ? Status.HIDDEN : Status.HIDE_FAILED, decision);
    }
}
