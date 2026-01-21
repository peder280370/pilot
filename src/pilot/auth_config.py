import os


class KeycloakConfig:
    def __init__(self):
        self.server_url = os.getenv("KEYCLOAK_SERVER_URL", "http://localhost:8080")
        self.realm = os.getenv("KEYCLOAK_REALM", "pilot")
        self.client_id = os.getenv("KEYCLOAK_CLIENT_ID", "pilot-backend")

    def get_issuer(self) -> str:
        return f"{self.server_url}/realms/{self.realm}"

    def get_jwks_url(self) -> str:
        return f"{self.server_url}/realms/{self.realm}/protocol/openid-connect/certs"


keycloak_config = KeycloakConfig()
