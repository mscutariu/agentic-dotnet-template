using System.ComponentModel.DataAnnotations;

namespace Starter.Api.Features.Notes;

/// <summary>Request to create a note. Validated by the built-in minimal API validation (AddValidation).</summary>
public sealed record CreateNoteRequest(
    [property: Required, StringLength(200, MinimumLength = 1)] string Title,
    [property: StringLength(4000)] string? Body);

public sealed record NoteResponse(Guid Id, string Title, string Body, DateTimeOffset CreatedAt)
{
    public static NoteResponse From(Note note) => new(note.Id, note.Title, note.Body, note.CreatedAt);
}
