using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

using Starter.Api.Features.Notes;
using Starter.Api.Infrastructure.Tenancy;

namespace Starter.Api.Infrastructure.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options, ITenantContext tenant) : DbContext(options)
{
    public DbSet<Note> Notes => Set<Note>();

    // Read per query so the filter uses the current request's tenant.
    private Guid CurrentTenantId => tenant.TenantId;

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        // Test-only provider (SQLite) cannot ORDER BY DateTimeOffset. Store as ticks there; SQL Server keeps datetimeoffset.
        // See docs/adr/0003-test-strategy.md.
        if (Database.ProviderName == "Microsoft.EntityFrameworkCore.Sqlite")
        {
            configurationBuilder.Properties<DateTimeOffset>().HaveConversion<DateTimeOffsetToBinaryConverter>();
        }
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

        // Tenant isolation: every ITenantOwned entity is filtered by the current tenant.
        modelBuilder.Entity<Note>().HasQueryFilter(n => n.TenantId == CurrentTenantId);
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        foreach (var entry in ChangeTracker.Entries<ITenantOwned>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.TenantId = tenant.TenantId;
            }
            else if (entry.State == EntityState.Modified && entry.Property(e => e.TenantId).IsModified)
            {
                throw new InvalidOperationException("TenantId cannot be changed.");
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}
