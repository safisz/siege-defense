import { Controller, Get } from '@nestjs/common';

// A controller maps HTTP requests to functions.
// 'health' here + the global 'api' prefix in main.ts = GET /api/health
@Controller('health')
export class HealthController {
  @Get()
  check(): { status: string } {
    return { status: 'ok' };
  }
}
