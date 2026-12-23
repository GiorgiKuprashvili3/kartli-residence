import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { EventsModule } from './events/events.module';
import { HistoryModule } from './history/history.module';
import { AuthModule } from './auth/auth.module';
import { LayoutsModule } from './layouts/layouts.module';
import { UnitsModule } from './units/units.module';
import { ParkingModule } from './parking/parking.module';
import { LeadsModule } from './leads/leads.module';
import { FilesModule } from './files/files.module';
import { MailModule } from './mail/mail.module';
import { ProgressModule } from './progress/progress.module';
import { UploadsModule } from './uploads/uploads.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        type: 'postgres',
        url: cfg.getOrThrow<string>('DATABASE_URL'),
        autoLoadEntities: true,
        synchronize: cfg.get('DB_SYNC') === 'true',
      }),
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    EventsModule,
    HistoryModule,
    MailModule,
    FilesModule,
    AuthModule,
    LayoutsModule,
    UnitsModule,
    ParkingModule,
    LeadsModule,
    ProgressModule,
    UploadsModule,
  ],
})
export class AppModule {}
