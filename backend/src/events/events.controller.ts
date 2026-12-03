import { Controller, MessageEvent, Sse } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Observable } from 'rxjs';
import { EventsService } from './events.service';

@ApiTags('live')
@Controller()
export class EventsController {
  constructor(private readonly events: EventsService) {}

  /** Live unit/parking updates. Open with `new EventSource('/api/events')`. */
  @Sse('events')
  stream(): Observable<MessageEvent> {
    return this.events.stream();
  }
}
