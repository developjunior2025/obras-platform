import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductCategory } from './entities/product-category.entity';
import { ProductTemplate } from './entities/product-template.entity';
import { ProductSupplierInfo } from './entities/product-supplierinfo.entity';
import { ProductAttribute } from './entities/product-attribute.entity';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(ProductCategory)
    private readonly categoryRepository: Repository<ProductCategory>,
    @InjectRepository(ProductTemplate)
    private readonly templateRepository: Repository<ProductTemplate>,
    @InjectRepository(ProductSupplierInfo)
    private readonly supplierInfoRepository: Repository<ProductSupplierInfo>,
    @InjectRepository(ProductAttribute)
    private readonly attributeRepository: Repository<ProductAttribute>,
  ) {}

  async getCategories() {
    return this.categoryRepository.find();
  }

  async createCategory(dto: any) {
    const cat = this.categoryRepository.create(dto);
    return this.categoryRepository.save(cat);
  }

  async getTemplates() {
    return this.templateRepository.find({ where: { active: true } });
  }

  async createTemplate(dto: any) {
    const template = this.templateRepository.create(dto);
    return this.templateRepository.save(template);
  }

  async getTemplateById(id: number) {
    const template = await this.templateRepository.findOne({ where: { id } });
    if (!template) throw new NotFoundException();
    return template;
  }

  async updateTemplate(id: number, dto: any) {
    await this.templateRepository.update(id, dto);
    return this.getTemplateById(id);
  }

  async deactivateTemplate(id: number) {
    await this.templateRepository.update(id, { active: false });
    return { message: 'Product deactivated', id };
  }

  async getSupplierInfo(productId: number) {
    return this.supplierInfoRepository.find({ where: { product_id: productId } });
  }

  async getAttributes() {
    return this.attributeRepository.find();
  }

  async createAttribute(dto: any) {
    const attr = this.attributeRepository.create(dto);
    return this.attributeRepository.save(attr);
  }
}
