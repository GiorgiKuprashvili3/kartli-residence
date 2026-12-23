import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Request } from 'express';

/**
 * Counts requests per visitor. Behind a proxy `req.ip` is the proxy's own address, which would make
 * all visitors share one limit. CLIENT_IP_HEADER names the header where the proxy puts the visitor's
 * address. Only set it to a header the proxy always overwrites, or visitors can fake it.
 */
@Injectable()
export class ClientIpThrottlerGuard extends ThrottlerGuard {
  protected override async getTracker(req: Request): Promise<string> {
    const header = process.env.CLIENT_IP_HEADER;
    return (header && req.get(header)) || req.ip || 'unknown';
  }
}
