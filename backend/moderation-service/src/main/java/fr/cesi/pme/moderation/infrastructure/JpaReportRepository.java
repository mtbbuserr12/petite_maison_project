package fr.cesi.pme.moderation.infrastructure;

import fr.cesi.pme.moderation.application.ReportRepository;
import fr.cesi.pme.moderation.domain.Report;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;
import java.util.UUID;
import java.util.function.UnaryOperator;

@Repository
@Transactional(readOnly = true)
class JpaReportRepository implements ReportRepository {
    private final EntityManager manager;

    JpaReportRepository(EntityManager manager) {
        this.manager = manager;
    }

    @Override
    @Transactional
    public void insert(Report report) {
        try {
            manager.persist(new ReportEntity(report));
            manager.flush();
        } catch (org.hibernate.exception.ConstraintViolationException error) {
            if ("one_active_report".equals(error.getConstraintName())) throw new Report.Duplicate();
            throw error;
        }
    }

    @Override
    public Optional<Report> find(UUID id) {
        return Optional.ofNullable(manager.find(ReportEntity.class, id)).map(ReportEntity::toDomain);
    }

    @Override
    public List<Report> queue(int offset, int limit) {
        return manager.createQuery("""
                from ReportEntity r where r.status not in (DISMISSED, HIDDEN)
                order by r.createdAt, r.id
                """, ReportEntity.class)
                .setFirstResult(offset).setMaxResults(limit)
                .getResultList().stream().map(ReportEntity::toDomain).toList();
    }

    @Override
    @Transactional
    public Report update(UUID id, UnaryOperator<Report> transition) {
        // Verrou limité à la transaction locale. Aucun appel réseau dans la transition.
        var row = manager.find(ReportEntity.class, id, LockModeType.PESSIMISTIC_WRITE);
        if (row == null) throw new NoSuchElementException();
        var updated = transition.apply(row.toDomain());
        row.apply(updated);
        return updated;
    }
}
