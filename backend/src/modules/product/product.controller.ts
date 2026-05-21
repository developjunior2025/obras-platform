import { Controller, Get, Post, Body, Param, Patch, Delete, UseGuards } from '@nestjs/common';
import { ProductService } from './product.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get('categories')
  getCategories() {
    return this.productService.getCategories();
  }

  @Post('categories')
  createCategory(@Body() createCategoryDto: any) {
    return this.productService.createCategory(createCategoryDto);
  }

  @Get('templates')
  getTemplates() {
    return this.productService.getTemplates();
  }

  @Post('templates')
  createTemplate(@Body() createTemplateDto: any) {
    return this.productService.createTemplate(createTemplateDto);
  }

  @Get('templates/:id')
  getTemplateById(@Param('id') id: string) {
    return this.productService.getTemplateById(+id);
  }

  @Patch('templates/:id')
  updateTemplate(@Param('id') id: string, @Body() updateTemplateDto: any) {
    return this.productService.updateTemplate(+id, updateTemplateDto);
  }

  @Delete('templates/:id')
  deactivateTemplate(@Param('id') id: string) {
    return this.productService.deactivateTemplate(+id);
  }

  @Get('templates/:id/suppliers')
  getSupplierInfo(@Param('id') id: string) {
    return this.productService.getSupplierInfo(+id);
  }

  @Get('attributes')
  getAttributes() {
    return this.productService.getAttributes();
  }

  @Post('attributes')
  createAttribute(@Body() createAttributeDto: any) {
    return this.productService.createAttribute(createAttributeDto);
  }
}
