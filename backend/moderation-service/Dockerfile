FROM eclipse-temurin:21-jdk-alpine@sha256:c07bb82e004a166b5d3d63b84ad70e2e822f228505e2e0c0b8dfdc2890d22f13 AS build
WORKDIR /src
COPY .mvn .mvn
COPY mvnw pom.xml ./
COPY src/main src/main
# Les tests avec PostgreSQL sont exécutés séparément dans la CI.
RUN --mount=type=cache,target=/root/.m2 sh mvnw -B -ntp -itr -Dmaven.test.skip=true -Dproject.build.outputTimestamp=2026-01-01T00:00:00Z package

FROM eclipse-temurin:21-jre-alpine@sha256:5d7689f47d670aca766b9503a70bccc2d73b4eb9221ae8f714ae958313c4ce70 AS runtime
# Appliquer les correctifs de la branche Alpine de l’image d’exécution.
RUN apk upgrade --no-cache
WORKDIR /app
COPY --from=build /src/target/moderation-service-*.jar /app/service.jar
USER 10001:10001
EXPOSE 18084
ENTRYPOINT ["java", "-jar", "/app/service.jar"]
