import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { NoteList } from './note-list';
import { Note } from './note.model';

describe('NoteList', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NoteList],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('renders one row per note', async () => {
    const fixture = TestBed.createComponent(NoteList);
    fixture.detectChanges();

    const notes: Note[] = [{ id: '1', title: 'First note', body: 'Body', createdAt: '2026-12-01T10:00:00Z' }];
    http.expectOne('/api/notes').flush(notes);
    await fixture.whenStable();

    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('First note');
  });

  it('shows empty state when there are no notes', async () => {
    const fixture = TestBed.createComponent(NoteList);
    fixture.detectChanges();

    http.expectOne('/api/notes').flush([]);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('No notes yet.');
  });
});
