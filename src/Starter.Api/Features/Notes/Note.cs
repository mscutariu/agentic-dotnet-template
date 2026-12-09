using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

using Starter.Api.Infrastructure.Data;

namespace Starter.Api.Features.Notes;

/// <summary>A note owned by a tenant. Reference entity for the vertical-slice pattern; replace with your own domain.</summary>
public sealed class Note : ITenantOwned
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public Guid TenantId { get; set; }

    public required string Title { get; init; }

    public string Body { get; init; } = string.Empty;

    public DateTimeOffset CreatedAt { get; init; }
}

internal sealed class NoteConfiguration : IEntityTypeConfiguration<Note>
{
    public void Configure(EntityTypeBuilder<Note> builder)
    {
        builder.HasKey(n => n.Id);
        builder.Property(n => n.Title).HasMaxLength(200);
        builder.Property(n => n.Body).HasMaxLength(4000);
        builder.HasIndex(n => new { n.TenantId, n.Title }).IsUnique();
    }
}
