import Keycloak from 'keycloak-js';

export interface AuthUser {
  id: string;
  email?: string;
  username: string;
  name?: string;
  roles: string[];
}

const keycloakConfig = {
  url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8080',
  realm: import.meta.env.VITE_KEYCLOAK_REALM || 'pilot',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'pilot-frontend',
};

export const keycloak = new Keycloak(keycloakConfig);

export function getAuthUser(): AuthUser | null {
  if (!keycloak.authenticated || !keycloak.tokenParsed) {
    return null;
  }

  const token = keycloak.tokenParsed as Record<string, unknown>;
  const realmAccess = token.realm_access as { roles?: string[] } | undefined;

  return {
    id: token.sub as string,
    email: token.email as string | undefined,
    username: token.preferred_username as string,
    name: [token.given_name, token.family_name].filter(Boolean).join(' ') || undefined,
    roles: realmAccess?.roles || [],
  };
}

export function getAccountUrl(): string {
  return `${keycloakConfig.url}/realms/${keycloakConfig.realm}/account`;
}
