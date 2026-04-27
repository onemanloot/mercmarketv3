/**
 * Placeholder for future Torn API integration.
 *
 * MercNet is intentionally manual-first and opt-in only.
 * Do not add automation for attacks, scraping, gameplay actions, or abusive flows here.
 * Future safe uses could include public profile verification or voluntary API-key based proof.
 */
export type TornPublicProfile = {
  tornId: string;
  name: string;
  level?: number;
  factionName?: string;
  lastAction?: string;
};

export async function getPublicTornProfile(_tornId: string): Promise<TornPublicProfile | null> {
  // TODO: Add safe, rate-limited, user-consented Torn API calls here later.
  return null;
}

export async function verifyOptInMercIdentity(_tornId: string, _proofCode: string): Promise<boolean> {
  // TODO: Implement a manual/consented verification process later.
  return false;
}
