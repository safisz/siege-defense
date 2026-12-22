import { Module } from '@nestjs/common';
import { HealthModule } from './health/health.module.js';

// The root module. Each new feature module (auth, users, games...) gets imported here.
@Module({ imports: [HealthModule] })
export class AppModule {}
