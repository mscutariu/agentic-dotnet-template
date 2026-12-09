using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

using Starter.Api.Infrastructure.Data;

namespace Starter.Api.Features.Notes;

/// <summary>Vertical slice: all note endpoints. Reference shape for the add-vertical-slice skill.</summary>
public static class NoteEndpoints
{
    public static IEndpointRouteBuilder MapNoteEndpoints(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/notes").WithTags("Notes");

        group.MapGet("/", ListAsync).WithName("ListNotes");
        group.MapGet("/{id:guid}", GetAsync).WithName("GetNote");
        group.MapPost("/", CreateAsync).WithName("CreateNote");

        return routes;
    }

    internal static async Task<Ok<List<NoteResponse>>> ListAsync(AppDbContext db, CancellationToken ct)
    {
        var notes = await db.Notes
            .AsNoTracking()
            .OrderByDescending(n => n.CreatedAt)
            .Select(n => new NoteResponse(n.Id, n.Title, n.Body, n.CreatedAt))
            .ToListAsync(ct);

        return TypedResults.Ok(notes);
    }

    internal static async Task<Results<Ok<NoteResponse>, NotFound>> GetAsync(Guid id, AppDbContext db, CancellationToken ct)
    {
        var note = await db.Notes.AsNoTracking().FirstOrDefaultAsync(n => n.Id == id, ct);
        return note is null ? TypedResults.NotFound() : TypedResults.Ok(NoteResponse.From(note));
    }

    internal static async Task<Results<Created<NoteResponse>, Conflict<string>>> CreateAsync(
        CreateNoteRequest request,
        AppDbContext db,
        TimeProvider clock,
        CancellationToken ct)
    {
        if (await db.Notes.AnyAsync(n => n.Title == request.Title, ct))
        {
            return TypedResults.Conflict($"A note titled '{request.Title}' already exists.");
        }

        var note = new Note
        {
            Title = request.Title,
            Body = request.Body ?? string.Empty,
            CreatedAt = clock.GetUtcNow(),
        };

        db.Notes.Add(note);
        await db.SaveChangesAsync(ct);

        return TypedResults.Created($"/api/notes/{note.Id}", NoteResponse.From(note));
    }
}
