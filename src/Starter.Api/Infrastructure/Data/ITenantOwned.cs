namespace Starter.Api.Infrastructure.Data;

/// <summary>Marks an entity as tenant-scoped. <see cref="AppDbContext"/> applies a global query filter and stamps TenantId on insert.</summary>
public interface ITenantOwned
{
    Guid TenantId { get; set; }
}
