import { Module } from '@nestjs/common';
// app
import { AppController } from './app.controller';
import { AppService } from './app.service';
// for environment variables
import { ConfigModule, ConfigService } from '@nestjs/config';
// Observe
import { createObserveModule } from '@nestjs/observe';
export const { ObserveModule, ObserveInstrument } = createObserveModule();
// for postgreSQL
import { DrizzleModule } from './db/drizzle.module';
// rate limiting
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
// modules
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { CrossingModule } from './crossing/crossing.module';
import { WaitTimeModule } from './wait-time/wait-time.module';
import { CbpModule } from './cbp/cbp.module';
import { PostsModule } from './posts/posts.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
    }),
    ObserveModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        appKey: configService.get('OBSERVE_APP_KEY'),
        appSecret: configService.get('OBSERVE_APP_SECRET'),
        serviceId: 'easyborder-backend',
      }),
    }),
    DrizzleModule,
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute window
        limit: 100, // 100 requests per minute
      },
    ]),
    UserModule,
    AuthModule,
    CrossingModule,
    WaitTimeModule,
    CbpModule,
    PostsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
