import { Test, TestingModule } from '@nestjs/testing';
import { SourceFormController } from './source-form.controller';
import { SourceFormService } from './source-form.service';

describe('SourceFormController', () => {
  let controller: SourceFormController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SourceFormController],
      providers: [SourceFormService],
    }).compile();

    controller = module.get<SourceFormController>(SourceFormController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
