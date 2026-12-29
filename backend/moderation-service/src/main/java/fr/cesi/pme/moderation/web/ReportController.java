package fr.cesi.pme.moderation.web;

import fr.cesi.pme.moderation.application.ReportService;
import fr.cesi.pme.moderation.domain.Report;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import fr.cesi.pme.moderation.domain.Decision;
import org.springframework.http.ResponseEntity;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/reports")
class ReportController {
    private final ReportService service;

    ReportController(ReportService service) {
        this.service = service;
    }

    record Submission(UUID listingId, String reason) {}
    record Receipt(UUID id, Report.Status status) {}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Receipt submit(@AuthenticationPrincipal Jwt jwt, @RequestBody Submission input) {
        var report = service.submit(input.listingId(), jwt.getSubject(), input.reason());
        return new Receipt(report.id(), report.status());
    }

    record Choice(Decision.Action action) {}
    record View(UUID id, UUID listingId, String reason, Report.Status status, Instant createdAt) {
        static View from(Report report) {
            return new View(report.id(), report.listingId(), report.reason(), report.status(), report.createdAt());
        }
    }

    @GetMapping
    List<View> queue(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return service.queue(page, size).stream().map(View::from).toList();
    }

    @GetMapping("/{id}")
    View detail(@PathVariable UUID id) {
        return View.from(service.find(id));
    }

    @PutMapping("/{id}/decision")
    ResponseEntity<View> decide(@PathVariable UUID id, @RequestBody Choice input, @AuthenticationPrincipal Jwt jwt) {
        var result = service.decide(id, input.action(), jwt.getSubject());
        var status = result.active() ? HttpStatus.SERVICE_UNAVAILABLE : HttpStatus.OK;
        return ResponseEntity.status(status).body(View.from(result));
    }
}
