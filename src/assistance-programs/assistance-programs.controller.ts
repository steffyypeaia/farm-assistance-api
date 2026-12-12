
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  Req,
} from '@nestjs/common';

import { AssistanceProgramsService } from './assistance-programs.service';
import { CreateAssistanceProgramDto } from './dto/create-assistance-program.dto';
import { UpdateAssistanceProgramDto } from './dto/update-assistance-program.dto';
import { RequirePermission } from '../auth/decorators';

@Controller('assistance-programs')
export class AssistanceProgramsController {
  constructor(
    private readonly assistanceProgramsService: AssistanceProgramsService,
  ) {}

  // CREATE
  @Post()
  @RequirePermission('programs:create')
  create(
    @Body() dto: CreateAssistanceProgramDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.assistanceProgramsService.create(dto, req.user.id);
  }

  // READ ALL
  @Get()
  @RequirePermission('programs:read')
  findAll() {
    return this.assistanceProgramsService.findAll();
  }

  // READ ONE
  @Get(':id')
  @RequirePermission('programs:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.assistanceProgramsService.findOne(id);
  }

  // UPDATE
  @Patch(':id')
  @RequirePermission('programs:update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAssistanceProgramDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.assistanceProgramsService.update(
      id,
      dto,
      req.user.id,
    );
  }

  // DELETE
  @Delete(':id')
  @RequirePermission('programs:delete')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number } },
  ) {
    return this.assistanceProgramsService.remove(id, req.user.id);
  }
}
