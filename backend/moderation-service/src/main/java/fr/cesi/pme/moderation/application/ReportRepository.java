package fr.cesi.pme.moderation.application;

import fr.cesi.pme.moderation.domain.Report;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.function.UnaryOperator;

public interface ReportRepository {
    void insert(Report report);
    Optional<Report> find(UUID id);
    List<Report> queue(int offset, int limit);
    Report update(UUID id, UnaryOperator<Report> transition);
}
