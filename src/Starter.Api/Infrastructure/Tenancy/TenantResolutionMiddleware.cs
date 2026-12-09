namespace Starter.Api.Infrastructure.Tenancy;

/// <summary>
/// Resolves the tenant from the <c>X-Tenant-Id</c> header.
/// PLACEHOLDER: replace with a claim from the validated access token (see docs/adr/0002-tenant-isolation.md).
/// Requests under /api without a valid tenant get 400.
/// </summary>
internal sealed class TenantResolutionMiddleware(RequestDelegate next)
{
    public const string HeaderName = "X-Tenant-Id";

    public async Task InvokeAsync(HttpContext context, TenantContext tenant)
    {
        if (context.Request.Path.StartsWithSegments("/api"))
        {
            if (!Guid.TryParse(context.Request.Headers[HeaderName], out var tenantId) || tenantId == Guid.Empty)
            {
                await Results.Problem(
                        title: "Tenant required",
                        detail: $"Header '{HeaderName}' must contain a non-empty GUID.",
                        statusCode: StatusCodes.Status400BadRequest)
                    .ExecuteAsync(context);
                return;
            }

            tenant.Set(tenantId);
        }

        await next(context);
    }
}

internal static class TenancyExtensions
{
    public static IServiceCollection AddTenancy(this IServiceCollection services)
    {
        services.AddScoped<TenantContext>();
        services.AddScoped<ITenantContext>(sp => sp.GetRequiredService<TenantContext>());
        return services;
    }

    public static IApplicationBuilder UseTenancy(this IApplicationBuilder app) =>
        app.UseMiddleware<TenantResolutionMiddleware>();
}
