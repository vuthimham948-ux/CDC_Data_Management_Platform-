import { Module } from '@nestjs/common';
import { OdaController } from './oda.controller';
import { OdaService } from './oda.service';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [AuditModule],
  controllers: [OdaController],
  providers: [OdaService],
  exports: [OdaService],
})
export class OdaModule {}
