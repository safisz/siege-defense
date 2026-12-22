import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';

// A module groups everything belonging to one feature.
@Module({ controllers: [HealthController] })
export class HealthModule {}
