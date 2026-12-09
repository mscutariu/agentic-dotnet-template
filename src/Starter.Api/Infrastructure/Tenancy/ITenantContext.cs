namespace Starter.Api.Infrastructure.Tenancy;

/// <summary>The tenant of the current request. Resolved once per request by <see cref="TenantResolutionMiddleware"/>.</summary>
public interface ITenantContext
{
    Guid TenantId { get; }

    bool IsResolved { get; }
}

internal sealed class TenantContext : ITenantContext
{
    private Guid? _tenantId;

    public Guid TenantId => _tenantId ?? throw new InvalidOperationException("Tenant has not been resolved for this request.");

    public bool IsResolved => _tenantId.HasValue;

    public void Set(Guid tenantId) => _tenantId = tenantId;
}
