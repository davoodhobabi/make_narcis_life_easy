import { keepaApiRequest } from "./keepaApiClient.logical";
import { keepaTenantSettingsPath } from "./keepaEndpoints.logical";
import type { KeepaTenantConfigResponse } from "./keepaTenantSettings.type";

export async function keepaFetchTenantSettings(
  domain: string,
  bootstrapApiBaseUrl: string,
): Promise<KeepaTenantConfigResponse> {
  return keepaApiRequest<KeepaTenantConfigResponse>(keepaTenantSettingsPath(domain), {
    skipAuth: true,
    apiBaseUrl: bootstrapApiBaseUrl,
  });
}
