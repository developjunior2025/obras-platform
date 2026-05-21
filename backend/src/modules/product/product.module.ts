import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { ProductCategory } from './entities/product-category.entity';
import { ProductTemplate } from './entities/product-template.entity';
import { ProductSupplierInfo } from './entities/product-supplierinfo.entity';
import { ProductProduct } from './entities/product-product.entity';
import { ProductAttribute } from './entities/product-attribute.entity';
import { ProductAttributeValue } from './entities/product-attribute-value.entity';
import { ProductTemplateAttributeLine } from './entities/product-template-attribute-line.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductCategory,
      ProductTemplate,
      ProductSupplierInfo,
      ProductProduct,
      ProductAttribute,
      ProductAttributeValue,
      ProductTemplateAttributeLine,
    ]),
  ],
  controllers: [ProductController],
  providers: [ProductService],
})
export class ProductModule {}
