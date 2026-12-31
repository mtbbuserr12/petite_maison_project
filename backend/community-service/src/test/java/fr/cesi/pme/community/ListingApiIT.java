package fr.cesi.pme.community;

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
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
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

@Import(TestDatabase.class)
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ListingApiIT {
    private static final String DON = """
            {"title":"Figurine","description":"Neuve","type":"DON"}
            """;
    private static final String AUDIENCE = "community-service";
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
        return jwt(owner, role, issuer, audience, seconds, "pme-angular");
    }

    private String jwt(String owner, String role, String issuer, String audience, int seconds, String client) throws Exception {
        var claims = new JWTClaimsSet.Builder().claim("azp", client).subject(owner).issuer(issuer).audience(audience)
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
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + (path.startsWith("/internal/") ? path : "/api/listings" + path)))
                .header("Content-Type", "application/json")
                .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body));
        if (token != null) request.header("Authorization", "Bearer " + token);
        var response = CLIENT.send(request.build(), HttpResponse.BodyHandlers.ofString());
        assertThat(response.statusCode()).as("%s %s", method, path).isEqualTo(expected);
        return response.body().isEmpty() ? null : json.readTree(response.body());
    }

    @Test
    void rejectsUntrustedCredentials() throws Exception {
        request("POST", "", null, DON, 401);
        request("GET", "/mine", null, null, 401);
        request("POST", "", "invalid", DON, 401);
        request("POST", "", jwt("bob", "membre", "https://other.example.test", AUDIENCE, 300), DON, 401);
        request("POST", "", jwt("bob", "membre", ISSUER, "other", 300), DON, 401);
        request("POST", "", jwt("bob", "membre", ISSUER, AUDIENCE, -180), DON, 401);
        request("POST", "", jwt("bob", "moderateur", ISSUER, AUDIENCE, 300), DON, 403);
    }

    @Test
    void rejectsInvalidInputsWithoutWriting() throws Exception {
        String alice = member("invalid-it");
        for (String invalid : List.of("{}", "{", DON.replace("Figurine", "\\u0000"), DON.replace("Neuve", "\\u0000"), "{\"title\":\"  \",\"type\":\"DON\"}",
                "{\"title\":7,\"type\":\"DON\"}", "{\"title\":\"BD\",\"type\":0}",
                "{\"title\":\"BD\",\"type\":\"VENTE\"}", "{\"title\":\"BD\",\"type\":\"DON\",\"owner\":\"bob\"}")) {
            request("POST", "", alice, invalid, 400);
        }
        request("GET", "?page=-1", null, null, 400);
        request("GET", "?size=101", null, null, 400);
        request("GET", "/invalid", null, null, 400);
        assertThat(request("GET", "/mine", alice, null, 200).size()).isZero();
    }

    @Test
    void ownerCanEditAndWithdraw() throws Exception {
        String alice = member("alice");
        String bob = member("bob");
        JsonNode listing = request("POST", "", alice, DON, 201);
        UUID id = UUID.fromString(listing.get("id").asString());
        String path = "/" + id;
        assertThat(db.queryForObject("SELECT owner_id FROM listings WHERE id = ?", String.class, id)).isEqualTo("alice");
        assertThat(request("GET", path, null, null, 200).has("owner")).isFalse();
        assertThat(request("GET", "?size=1", null, null, 200).get(0).get("id").asString()).isEqualTo(id.toString());
        assertThat(request("GET", "/mine", bob, null, 200).size()).isZero();
        request("PUT", path, bob, DON, 403);
        request("DELETE", path, bob, null, 403);
        request("PUT", path, alice, "{}", 400);
        JsonNode edited = request("PUT", path, alice, "{\"title\":\"Livre\",\"type\":\"ECHANGE\"}", 200);
        assertThat(edited.get("type").asString()).isEqualTo("ECHANGE");
        assertThat(request("GET", path, null, null, 200).get("title").asString()).isEqualTo("Livre");
        request("DELETE", path, alice, null, 204);
        request("GET", path, null, null, 404);
        assertThat(request("GET", "/mine", alice, null, 200).get(0).get("status").asString()).isEqualTo("WITHDRAWN");
        assertThat(request("GET", "", null, null, 200).size()).isZero();
    }

    @Test
    void onlyMembersCanWriteAndWithdrawalIsFinal() throws Exception {
        var owner = member("withdrawal-it");
        var path = "/" + request("POST", "", owner, DON, 201).get("id").asString();
        var moderator = jwt("withdrawal-it", "moderateur", ISSUER, AUDIENCE, 300);
        // Le même sujet sans le rôle membre ne peut plus gérer son annonce.
        request("PUT", path, null, DON, 401);
        request("DELETE", path, null, null, 401);
        request("PUT", path, moderator, DON, 403);
        request("DELETE", path, moderator, null, 403);
        request("DELETE", path, owner, null, 204);
        request("PUT", path, owner, DON, 404);
        request("DELETE", path, owner, null, 404);
        request("GET", path, null, null, 404);
        assertThat(request("GET", "/mine", owner, null, 200).get(0).get("status").asString()).isEqualTo("WITHDRAWN");
    }

    @Test
    void paginatesPublicResults() throws Exception {
        String owner = member("pagination-it");
        String first = request("POST", "", owner, DON, 201).get("id").asString();
        String second = request("POST", "", owner, DON, 201).get("id").asString();
        db.update("UPDATE listings SET created_at=now()-interval '1 day' WHERE id=?", UUID.fromString(first));
        assertThat(request("GET", "?size=1", null, null, 200).get(0).get("id").asString()).isEqualTo(second);
        assertThat(request("GET", "?page=1&size=1", null, null, 200).get(0).get("id").asString()).isEqualTo(first);
        request("DELETE", "/" + first, owner, null, 204);
        request("DELETE", "/" + second, owner, null, 204);
    }

    @Test
    void hiddenListingCannotBeReadOrRepublished() throws Exception {
        String owner = member("hidden-it");
        UUID id = UUID.fromString(request("POST", "", owner, DON, 201).get("id").asString());
        String visible = request("POST", "", owner, DON, 201).get("id").asString();
        var route = "/internal/listings/" + id + "/hidden";
        request("PUT", route, owner, null, 403);
        request("PUT", route, serviceToken(), null, 204);
        request("PUT", route, serviceToken(), null, 204);
        assertThat(db.queryForObject("SELECT version FROM listings WHERE id=?", Long.class, id)).isEqualTo(1);
        request("GET", "/internal/listings/" + id, serviceToken(), null, 404);
        request("GET", "/" + id, null, null, 404);
        request("PUT", "/" + id, owner, DON, 404);
        JsonNode page = request("GET", "", null, null, 200);
        assertThat(page.size()).isOne();
        assertThat(page.get(0).get("id").asString()).isEqualTo(visible);
        request("DELETE", "/" + visible, owner, null, 204);
        assertThat(request("GET", "", null, null, 200).size()).isZero();
    }

    private String serviceToken() throws Exception {
        return jwt("service", "membre", ISSUER, AUDIENCE, 300, "moderation-internal");
    }

    @Test
    void restrictsOwnerLookupToTechnicalClient() throws Exception {
        var created = request("POST", "", member("owner-it"), DON, 201);
        var path = "/internal/listings/" + created.get("id").asString();
        request("GET", path, null, null, 401);
        request("GET", path, member("owner-it"), null, 403);
        request("GET", path, jwt("mod", "moderateur", ISSUER, AUDIENCE, 300), null, 403);
        request("POST", "", serviceToken(), DON, 403);
        var result = request("GET", path, serviceToken(), null, 200);
        assertThat(result.get("owner").asString()).isEqualTo("owner-it");
        request("DELETE", "/" + created.get("id").asString(), member("owner-it"), null, 204);
        request("GET", path, serviceToken(), null, 404);
        request("PUT", path + "/hidden", serviceToken(), null, 404);
    }
}
