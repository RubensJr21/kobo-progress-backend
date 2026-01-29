import { Test, TestingModule } from '@nestjs/testing';
import { SourceFormService } from './source-form.service';

describe('SourceFormService', () => {
  let service: SourceFormService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SourceFormService],
    }).compile();

    service = module.get<SourceFormService>(SourceFormService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
