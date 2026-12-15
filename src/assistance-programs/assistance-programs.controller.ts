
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

import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';

import { AssistanceProgramsService } from './assistance-programs.service';
import { CreateAssistanceProgramDto } from './dto/create-assistance-program.dto';
import { UpdateAssistanceProgramDto } from './dto/update-assistance-program.dto';
import { RequirePermission } from '../auth/decorators';

@ApiTags('Assistance Programs')
@ApiBearerAuth()
@Controller('assistance-programs')
export class AssistanceProgramsController {
  constructor(
    private readonly assistanceProgramsService: AssistanceProgramsService,
  ) {}

  // CREATE
  @Post()
  @RequirePermission('programs:create')
  @ApiOperation({
    summary: 'Create assistance program',
    description:
      'Creates a new agricultural assistance program. Requires the programs:create permission.',
  })
  @ApiResponse({
    status: 201,
    description: 'Assistance program successfully created.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid assistance program information.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing or invalid JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  create(
    @Body() dto: CreateAssistanceProgramDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.assistanceProgramsService.create(dto, req.user.id);
  }

  // READ ALL
  @Get()
  @RequirePermission('programs:read')
  @ApiOperation({
    summary: 'Get all assistance programs',
    description:
      'Retrieves all registered agricultural assistance programs.',
  })
  @ApiResponse({
    status: 200,
    description: 'Assistance programs successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing or invalid JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  findAll() {
    return this.assistanceProgramsService.findAll();
  }

  // READ ONE
  @Get(':id')
  @RequirePermission('programs:read')
  @ApiOperation({
    summary: 'Get assistance program by ID',
    description:
      'Retrieves the details of a specific assistance program using its ID.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Assistance program ID',
    example: 2,
  })
  @ApiResponse({
    status: 200,
    description: 'Assistance program successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing or invalid JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  @ApiResponse({
    status: 404,
    description: 'Assistance program not found.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.assistanceProgramsService.findOne(id);
  }

  // UPDATE
  @Patch(':id')
  @RequirePermission('programs:update')
  @ApiOperation({
    summary: 'Update assistance program',
    description:
      'Updates the information of an existing assistance program. Requires the programs:update permission.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Assistance program ID to update',
    example: 2,
  })
  @ApiResponse({
    status: 200,
    description: 'Assistance program successfully updated.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid update information.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing or invalid JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  @ApiResponse({
    status: 404,
    description: 'Assistance program not found.',
  })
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
  @ApiOperation({
    summary: 'Delete assistance program',
    description:
      'Deletes or deactivates an assistance program according to the service implementation. Requires the programs:delete permission.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Assistance program ID to delete',
    example: 2,
  })
  @ApiResponse({
    status: 200,
    description: 'Assistance program successfully deleted.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing or invalid JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  @ApiResponse({
    status: 404,
    description: 'Assistance program not found.',
  })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number } },
  ) {
    return this.assistanceProgramsService.remove(id, req.user.id);
  }
}
