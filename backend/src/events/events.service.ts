import { Injectable, MessageEvent } from '@nestjs/common';
import { interval, map, merge, Observable, Subject } from 'rxjs';

export interface LiveEvent {
  type: 'unit' | 'parking';
  code: string;
  status: string;
  price: number;
}

/** Pushes status and price changes to every open browser (Server-Sent Events). */
@Injectable()
export class EventsService {
  private readonly subject = new Subject<LiveEvent>();

  emit(e: LiveEvent) {
    this.subject.next(e);
  }

  stream(): Observable<MessageEvent> {
    const ping = interval(25_000).pipe(map(() => ({ data: { type: 'ping' } }) as MessageEvent));
    return merge(this.subject.pipe(map((e) => ({ data: e }) as MessageEvent)), ping);
  }
}
