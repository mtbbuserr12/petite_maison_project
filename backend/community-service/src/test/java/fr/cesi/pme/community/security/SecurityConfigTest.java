package fr.cesi.pme.community.security;

import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;
import java.util.List;
import java.util.Map;
import static org.assertj.core.api.Assertions.assertThat;

class SecurityConfigTest {
    @Test
    void acceptsOnlyRecognizedRealmRolesWithSubject() {
        var builder = Jwt.withTokenValue("fixture").header("alg", "RS256")
                .claim("realm_access", Map.of("roles", List.of("moderateur", "admin")));
        assertThat(SecurityConfig.roles(builder.build())).isEmpty();
        assertThat(SecurityConfig.roles(builder.subject("bob").build()))
                .extracting("authority").containsExactly("ROLE_moderateur");
        assertThat(SecurityConfig.roles(builder.claim("realm_access", Map.of()).build())).isEmpty();
    }
}
