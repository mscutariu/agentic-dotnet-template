import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component } from '@angular/core';

import { Note } from './note.model';

@Component({
  selector: 'app-note-list',
  imports: [DatePipe],
  templateUrl: './note-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NoteList {
  protected readonly notes = httpResource<Note[]>(() => '/api/notes', { defaultValue: [] });
}
