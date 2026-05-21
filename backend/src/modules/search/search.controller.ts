import { Controller, Get, Query } from '@nestjs/common';

@Controller('search')
export class SearchController {
  // GET /search?q=cemento&type=listing
  @Get()
  globalSearch(
    @Query('q') q: string,
    @Query('type') type: 'listing' | 'contractor' | 'product',
  ) {
    // TODO: integrate Elasticsearch for full-text search
    // For now returns a structured stub response ready to be wired up
    return {
      query: q,
      type: type ?? 'all',
      results: [],
      total: 0,
    };
  }
}
