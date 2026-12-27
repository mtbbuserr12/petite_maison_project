package fr.cesi.pme.community.web;

import fr.cesi.pme.community.application.ListingService;
import fr.cesi.pme.community.domain.Listing;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/listings")
class ListingController {
    record Request(String title, String description, Listing.Type type) {}

    record Response(UUID id, String title, String description, Listing.Type type,
                    Listing.Status status, Instant createdAt) {
        static Response from(Listing listing) {
            return new Response(listing.id(), listing.title(), listing.description(),
                    listing.type(), listing.status(), listing.createdAt());
        }
    }

    private final ListingService listings;

    ListingController(ListingService listings) {
        this.listings = listings;
    }

    @GetMapping
    List<Response> published(@RequestParam(defaultValue = "0") int page,
                             @RequestParam(defaultValue = "20") int size) {
        return listings.published(page, size).stream().map(Response::from).toList();
    }

    @GetMapping("/mine")
    List<Response> mine(@AuthenticationPrincipal Jwt jwt, @RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "20") int size) {
        return listings.mine(jwt.getSubject(), page, size).stream().map(Response::from).toList();
    }

    @GetMapping("/{id}")
    Response detail(@PathVariable UUID id) {
        return Response.from(listings.detail(id));
    }

    @PostMapping
    ResponseEntity<Response> create(@AuthenticationPrincipal Jwt jwt, @RequestBody Request request) {
        Listing listing = listings.create(jwt.getSubject(), request.title(), request.description(), request.type());
        return ResponseEntity.created(URI.create("/api/listings/" + listing.id())).body(Response.from(listing));
    }

    @PutMapping("/{id}")
    Response edit(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt, @RequestBody Request request) {
        return Response.from(listings.edit(id, jwt.getSubject(), request.title(), request.description(), request.type()));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void withdraw(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt) {
        listings.withdraw(id, jwt.getSubject());
    }
}
