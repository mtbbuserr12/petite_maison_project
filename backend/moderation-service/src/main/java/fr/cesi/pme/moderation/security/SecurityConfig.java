package fr.cesi.pme.moderation.security;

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
                        .requestMatchers(HttpMethod.POST, "/api/reports").hasRole("membre")
                        .requestMatchers(HttpMethod.GET, "/api/reports", "/api/reports/*").hasRole("moderateur")
                        .requestMatchers(HttpMethod.PUT, "/api/reports/*/decision").hasRole("moderateur")
                        // Seul le serveur de gestion interne publie cette route.
                        .requestMatchers(HttpMethod.GET, "/actuator/prometheus").permitAll()
                        .anyRequest().denyAll())
                .oauth2ResourceServer(resource -> resource.jwt(jwt -> jwt.jwtAuthenticationConverter(converter)))
                .build();
    }

    static Collection<GrantedAuthority> roles(Jwt jwt) {
        if (jwt.getSubject() == null || jwt.getSubject().isBlank()
                || !(jwt.getClaim("realm_access") instanceof Map<?, ?> access)
                || !(access.get("roles") instanceof List<?> roles)) {
            return List.of();
        }
        return List.of("membre", "moderateur").stream().filter(roles::contains)
                .<GrantedAuthority>map(role -> new SimpleGrantedAuthority("ROLE_" + role)).toList();
    }
}
