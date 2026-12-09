using System.Net;
using System.Net.Http.Json;

using Starter.Api.Features.Notes;
using Starter.Api.Tests.Infrastructure;

namespace Starter.Api.Tests.Features.Notes;

public sealed class NoteEndpointsTests : IAsyncLifetime
{
    private readonly ApiFactory _factory = new();

    public async ValueTask InitializeAsync() => await _factory.EnsureDatabaseAsync();

    public async ValueTask DisposeAsync() => await _factory.DisposeAsync();

    private static CreateNoteRequest ValidRequest(string title = "First note") => new(title, "Body text");

    [Fact]
    public async Task Create_ValidRequest_Returns201AndNote()
    {
        var client = _factory.CreateTenantClient(Guid.NewGuid());

        var response = await client.PostAsJsonAsync("/api/notes", ValidRequest(), TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<NoteResponse>(TestContext.Current.CancellationToken);
        Assert.NotNull(body);
        Assert.Equal("First note", body.Title);
        Assert.Equal("Body text", body.Body);
    }

    [Theory]
    [InlineData("")]
    [InlineData(" ")]
    public async Task Create_MissingTitle_Returns400(string title)
    {
        var client = _factory.CreateTenantClient(Guid.NewGuid());

        var response = await client.PostAsJsonAsync("/api/notes", new CreateNoteRequest(title, null), TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Create_TitleTooLong_Returns400()
    {
        var client = _factory.CreateTenantClient(Guid.NewGuid());

        var response = await client.PostAsJsonAsync(
            "/api/notes", new CreateNoteRequest(new string('x', 201), null), TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Create_DuplicateTitleSameTenant_Returns409()
    {
        var client = _factory.CreateTenantClient(Guid.NewGuid());
        await client.PostAsJsonAsync("/api/notes", ValidRequest(), TestContext.Current.CancellationToken);

        var response = await client.PostAsJsonAsync("/api/notes", ValidRequest(), TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Create_SameTitleDifferentTenants_BothSucceed()
    {
        var a = _factory.CreateTenantClient(Guid.NewGuid());
        var b = _factory.CreateTenantClient(Guid.NewGuid());

        var ra = await a.PostAsJsonAsync("/api/notes", ValidRequest(), TestContext.Current.CancellationToken);
        var rb = await b.PostAsJsonAsync("/api/notes", ValidRequest(), TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.Created, ra.StatusCode);
        Assert.Equal(HttpStatusCode.Created, rb.StatusCode);
    }

    [Fact]
    public async Task List_OnlyReturnsCurrentTenantNotes()
    {
        var a = _factory.CreateTenantClient(Guid.NewGuid());
        var b = _factory.CreateTenantClient(Guid.NewGuid());
        await a.PostAsJsonAsync("/api/notes", ValidRequest("A-1"), TestContext.Current.CancellationToken);
        await b.PostAsJsonAsync("/api/notes", ValidRequest("B-1"), TestContext.Current.CancellationToken);

        var listA = await a.GetFromJsonAsync<List<NoteResponse>>("/api/notes", TestContext.Current.CancellationToken);

        var only = Assert.Single(listA!);
        Assert.Equal("A-1", only.Title);
    }

    [Fact]
    public async Task Get_OtherTenantsNote_Returns404()
    {
        var a = _factory.CreateTenantClient(Guid.NewGuid());
        var b = _factory.CreateTenantClient(Guid.NewGuid());
        var created = await (await a.PostAsJsonAsync("/api/notes", ValidRequest(), TestContext.Current.CancellationToken))
            .Content.ReadFromJsonAsync<NoteResponse>(TestContext.Current.CancellationToken);

        var response = await b.GetAsync($"/api/notes/{created!.Id}", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task AnyApiCall_WithoutTenantHeader_Returns400()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/notes", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
