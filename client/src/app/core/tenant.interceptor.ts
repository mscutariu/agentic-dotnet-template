import { HttpInterceptorFn } from '@angular/common/http';

/**
 * DEV PLACEHOLDER: sends a fixed tenant id on /api calls.
 * Replace with the tenant claim from the auth token once OAuth is added (see docs/adr/0002-tenant-isolation.md).
 */
export const DEV_TENANT_ID = '11111111-1111-1111-1111-111111111111';

export const tenantInterceptor: HttpInterceptorFn = (req, next) =>
  req.url.startsWith('/api')
    ? next(req.clone({ setHeaders: { 'X-Tenant-Id': DEV_TENANT_ID } }))
    : next(req);
