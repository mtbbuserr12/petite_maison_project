package fr.cesi.pme.moderation;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import fr.cesi.pme.moderation.application.ListingDirectory;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import java.util.NoSuchElementException;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class ReportApiIT extends TestDatabase {
    @MockitoBean ListingDirectory listings;
    private static final String AUDIENCE = "moderation-service";
    private static final String ISSUER = "https://issuer.example.test/realms/pme";
    private static final HttpClient CLIENT = HttpClient.newHttpClient();
    private static HttpServer keys;
    private static RSAKey key;

    @Test
    void managementIsNotExposedOnApplicationPort() throws Exception {
        for (String endpoint : List.of("prometheus", "env", "health")) {
            URI uri = URI.create("http://127.0.0.1:" + port + "/actuator/" + endpoint);
            var result = CLIENT.send(HttpRequest.newBuilder(uri).GET().build(), HttpResponse.BodyHandlers.discarding());
            assertThat(result.statusCode()).isIn(401, 403, 404);
        }
    }

    @LocalServerPort int port;
    @Autowired JdbcTemplate db;
    @Autowired JsonMapper json;

    // Publier uniquement la clé publique éphémère pour tester le vrai décodeur JWT sans Keycloak en CI.
    @DynamicPropertySource
    static void issuer(DynamicPropertyRegistry registry) throws Exception {
        key = new RSAKeyGenerator(2048).keyID("test").generate();
        keys = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        keys.createContext("/keys", exchange -> {
            byte[] body = new JWKSet(key.toPublicJWK()).toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, body.length);
            try (var output = exchange.getResponseBody()) {
                output.write(body);
            }
        });
        keys.start();
        String prefix = "spring.security.oauth2.resourceserver.jwt.";
        registry.add(prefix + "issuer-uri", () -> ISSUER);
        registry.add(prefix + "jwk-set-uri", () -> "http://127.0.0.1:" + keys.getAddress().getPort() + "/keys");
    }

    @AfterAll
    static void stopServer() {
        if (keys != null) keys.stop(0);
    }

    private String jwt(String owner, String role, String issuer, String audience, int seconds) throws Exception {
        var claims = new JWTClaimsSet.Builder().subject(owner).issuer(issuer).audience(audience)
                .expirationTime(Date.from(Instant.now().plusSeconds(seconds)))
                .claim("realm_access", Map.of("roles", List.of(role))).build();
        var token = new SignedJWT(new JWSHeader.Builder(JWSAlgorithm.RS256).keyID(key.getKeyID()).build(), claims);
        token.sign(new RSASSASigner(key));
        return token.serialize();
    }

    private String member(String owner) throws Exception {
        return jwt(owner, "membre", ISSUER, AUDIENCE, 300);
    }

    private JsonNode request(String method, String path, String token, String body, int expected) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/reports" + path))
                .header("Content-Type", "application/json")
                .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body));
        if (token != null) request.header("Authorization", "Bearer " + token);
        var response = CLIENT.send(request.build(), HttpResponse.BodyHandlers.ofString());
        assertThat(response.statusCode()).as("%s %s", method, path).isEqualTo(expected);
        return response.body().isEmpty() ? null : json.readTree(response.body());
    }

    private static String body(UUID id) {
        return """
                {"listingId":"%s","reason":"Hors sujet"}
                """.formatted(id);
    }

    @Test
    void enforcesIdentityAndRole() throws Exception {
        var input = body(UUID.randomUUID());
        request("POST", "", null, input, 401);
        request("POST", "", jwt("bob", "membre", ISSUER, "community-service", 300), input, 401);
        request("POST", "", jwt("bob", "membre", ISSUER, AUDIENCE, -180), input, 401);
        request("POST", "", jwt("mod", "moderateur", ISSUER, AUDIENCE, 300), input, 403);
    }

    @Test
    void storesReporterFromTokenAndRejectsDuplicate() throws Exception {
        var listing = UUID.randomUUID();
        when(listings.visibleOwner(listing)).thenReturn("owner");
        var receipt = request("POST", "", member("bob"), body(listing), 201);
        assertThat(receipt.get("status").asString()).isEqualTo("PENDING");
        assertThat(receipt.has("reporter")).isFalse();
        var id = UUID.fromString(receipt.get("id").asString());
        assertThat(db.queryForObject("select reporter from reports where id=?", String.class, id)).isEqualTo("bob");
        request("POST", "", member("bob"), body(listing), 409);
        request("POST", "", member("other"), body(listing), 201);
    }

    @Test
    void refusesInvalidReportsWithoutWriting() throws Exception {
        var listing = UUID.randomUUID();
        var token = member("bob");
        when(listings.visibleOwner(listing)).thenReturn("owner", "bob")
                .thenThrow(new NoSuchElementException()).thenThrow(new ListingDirectory.Unavailable());
        request("POST", "", token, "{}", 400);
        request("POST", "", token, body(listing).replace("{", "{\"reporter\":\"other\","), 400);
        request("POST", "", token, body(listing).replace("Hors sujet", " "), 400);
        request("POST", "", token, body(listing), 403);
        request("POST", "", token, body(listing), 404);
        request("POST", "", token, body(listing), 503);
        assertThat(db.queryForObject("select count(*) from reports where listing_id=?", Integer.class, listing)).isZero();
    }

    private static final String DISMISS = "{\"action\":\"DISMISS\"}";
    private static final String HIDE = "{\"action\":\"HIDE\"}";

    private String moderator() throws Exception {
        return jwt("mod", "moderateur", ISSUER, AUDIENCE, 300);
    }

    private String createReport(UUID listing) throws Exception {
        when(listings.visibleOwner(listing)).thenReturn("owner");
        return "/" + request("POST", "", member("bob"), body(listing), 201).get("id").asString();
    }

    @Test
    void restrictsModerationToModerator() throws Exception {
        var path = createReport(UUID.randomUUID());
        request("GET", "", null, null, 401);
        request("GET", "", member("bob"), null, 403);
        request("GET", path, member("bob"), null, 403);
        request("PUT", path + "/decision", member("bob"), HIDE, 403);
        request("GET", "?size=101", moderator(), null, 400);
        request("GET", "/" + UUID.randomUUID(), moderator(), null, 404);
        request("PUT", path + "/decision", moderator(), "{\"action\":0}", 400);
    }

    @Test
    void listsAndDismissesWithoutDisclosingUsers() throws Exception {
        var listing = UUID.randomUUID();
        var path = createReport(listing);
        var queue = request("GET", "", moderator(), null, 200);
        assertThat(queue.toString()).contains(listing.toString());
        var detail = request("GET", path, moderator(), null, 200);
        assertThat(detail.get("reason").asString()).isEqualTo("Hors sujet");
        assertThat(detail.has("reporter")).isFalse();
        var result = request("PUT", path + "/decision", moderator(), DISMISS, 200);
        assertThat(result.get("status").asString()).isEqualTo("DISMISSED");
        verify(listings, never()).hide(any(), any());
        assertThat(request("GET", "", moderator(), null, 200).toString()).doesNotContain(listing.toString());
        request("PUT", path + "/decision", moderator(), HIDE, 409);
    }

    @Test
    void hidesOnlyAfterConfirmation() throws Exception {
        var path = createReport(UUID.randomUUID());
        var result = request("PUT", path + "/decision", moderator(), HIDE, 200);
        assertThat(result.get("status").asString()).isEqualTo("HIDDEN");
        request("PUT", path + "/decision", moderator(), HIDE, 200);
        verify(listings, times(1)).hide(any(), any());
    }

    @Test
    void retriesAfterLostResponseWithOnePersistedDecision() throws Exception {
        var listing = UUID.randomUUID();
        var path = createReport(listing);
        var decision = path + "/decision";
        var effects = new java.util.HashSet<UUID>();
        doAnswer(call -> {
            UUID key = call.getArgument(1);
            // Simuler le succès distant suivi de la perte de la première réponse.
            if (effects.add(key)) throw new ListingDirectory.Unavailable();
            return null;
        }).when(listings).hide(eq(listing), any());

        var failed = request("PUT", decision, moderator(), HIDE, 503);
        assertThat(failed.get("status").asString()).isEqualTo("HIDE_FAILED");
        assertThat(request("GET", path, moderator(), null, 200).get("status").asString()).isEqualTo("HIDE_FAILED");
        request("PUT", decision, moderator(), DISMISS, 409);
        request("PUT", decision, member("bob"), HIDE, 403);
        var otherModerator = jwt("second-moderator", "moderateur", ISSUER, AUDIENCE, 300);
        request("PUT", decision, otherModerator, HIDE, 409);
        verify(listings, times(1)).hide(eq(listing), any());
        var confirmed = request("PUT", decision, moderator(), HIDE, 200);
        assertThat(confirmed.get("status").asString()).isEqualTo("HIDDEN");
        request("PUT", decision, moderator(), HIDE, 200);
        var stored = db.queryForObject("select decision_id from reports where listing_id=?", UUID.class, listing);
        assertThat(effects).containsExactly(stored);
        verify(listings, times(2)).hide(listing, stored);
    }
}
