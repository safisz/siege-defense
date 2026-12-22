import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

// The server's entry point: build the app from AppModule, then listen for requests.
const app = await NestFactory.create(AppModule);
app.setGlobalPrefix('api');
await app.listen(process.env.PORT ?? 3000);
