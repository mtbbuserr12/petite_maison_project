package fr.cesi.pme.community.security;

import jakarta.servlet.DispatcherType;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;

import java.util.Collection;
import java.util.List;
import java.util.Map;

@Configuration
class SecurityConfig {
    @Bean
    SecurityFilterChain api(HttpSecurity http) throws Exception {
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(SecurityConfig::roles);
        // API sans session ni authentification par cookie, uniquement des jetons Bearer.
        return http.csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .requestMatchers("/api/listings/mine").hasRole("membre")
                        .requestMatchers(HttpMethod.GET, "/api/listings", "/api/listings/*").permitAll()
                        .requestMatchers("/api/listings", "/api/listings/*").hasRole("membre")
                        .requestMatchers(HttpMethod.GET, "/internal/listings/*").hasAuthority("listing:moderate")
                        .requestMatchers(HttpMethod.PUT, "/internal/listings/*/hidden").hasAuthority("listing:moderate")
                        // Seul le serveur de gestion interne publie cette route.
                        .requestMatchers(HttpMethod.GET, "/actuator/prometheus").permitAll()
                        .anyRequest().denyAll())
                .oauth2ResourceServer(resource -> resource.jwt(jwt -> jwt.jwtAuthenticationConverter(converter)))
                .build();
    }

    static Collection<GrantedAuthority> roles(Jwt jwt) {
        // Client confidentiel limité au flux client_credentials, distinct du client Angular.
        if ("moderation-internal".equals(jwt.getClaimAsString("azp"))
                && jwt.getSubject() != null && !jwt.getSubject().isBlank()) {
            return List.of(new SimpleGrantedAuthority("listing:moderate"));
        }
        if (jwt.getSubject() == null || jwt.getSubject().isBlank()
                || !(jwt.getClaim("realm_access") instanceof Map<?, ?> access)
                || !(access.get("roles") instanceof List<?> roles)) {
            return List.of();
        }
        return List.of("membre", "moderateur").stream().filter(roles::contains)
                .<GrantedAuthority>map(role -> new SimpleGrantedAuthority("ROLE_" + role)).toList();
    }
}
