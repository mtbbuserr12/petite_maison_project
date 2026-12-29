package fr.cesi.pme.community.domain;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

public record Listing(UUID id, String owner, String title, String description, Type type,
                      Status status, Instant createdAt) {
    public enum Type { DON, ECHANGE }
    public enum Status { PUBLISHED, WITHDRAWN, HIDDEN }

    public Listing {
        Objects.requireNonNull(id);
        Objects.requireNonNull(status);
        Objects.requireNonNull(createdAt);
        if (owner == null || owner.isBlank()) {
            throw new IllegalArgumentException("Propriétaire obligatoire");
        }
        if (title == null || title.codePoints().allMatch(c -> Character.isWhitespace(c) || Character.isSpaceChar(c))) {
            throw new IllegalArgumentException("Titre obligatoire");
        }
        if (title.indexOf(0) >= 0 || (description != null && description.indexOf(0) >= 0)) {
            throw new IllegalArgumentException("Caractère nul interdit");
        }
        if (type == null) {
            throw new IllegalArgumentException("Type obligatoire");
        }
    }

    public static Listing publish(String owner, String title, String description, Type type) {
        return new Listing(UUID.randomUUID(), owner, title, description, type, Status.PUBLISHED, Instant.now());
    }

    public static class NotOwner extends RuntimeException {}

    private void checkOwner(String actor) {
        if (!owner.equals(actor)) {
            throw new NotOwner();
        }
        if (status != Status.PUBLISHED) {
            throw new IllegalStateException("Annonce indisponible");
        }
    }

    public Listing edit(String actor, String newTitle, String newDescription, Type newType) {
        checkOwner(actor);
        return new Listing(id, owner, newTitle, newDescription, newType, status, createdAt);
    }

    public Listing withdraw(String actor) {
        checkOwner(actor);
        return new Listing(id, owner, title, description, type, Status.WITHDRAWN, createdAt);
    }

    public Listing hide() {
        if (status == Status.WITHDRAWN) throw new IllegalStateException("Annonce retirée");
        if (status == Status.HIDDEN) return this;
        return new Listing(id, owner, title, description, type, Status.HIDDEN, createdAt);
    }
}
