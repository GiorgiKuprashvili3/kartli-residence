import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProgressEntry } from './progress-entry.entity';
import { ProgressController } from './progress.controller';

@Module({ imports: [TypeOrmModule.forFeature([ProgressEntry])], controllers: [ProgressController] })
export class ProgressModule {}
