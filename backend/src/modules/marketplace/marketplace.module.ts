import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarketplaceService } from './marketplace.service';
import { MarketplaceController } from './marketplace.controller';
import { MarketplaceListing } from './entities/marketplace-listing.entity';
import { MarketplaceListingCategory } from './entities/marketplace-listing-category.entity';
import { MarketplaceReview } from './entities/marketplace-review.entity';
import { MarketplaceOrder } from './entities/marketplace-order.entity';
import { MarketplaceOrderLine } from './entities/marketplace-order-line.entity';
import { MarketplaceConversation } from './entities/marketplace-conversation.entity';
import { MarketplaceMessage } from './entities/marketplace-message.entity';
import { ResUser } from '../res/entities/res-user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MarketplaceListing,
      MarketplaceListingCategory,
      MarketplaceReview,
      MarketplaceOrder,
      MarketplaceOrderLine,
      MarketplaceConversation,
      MarketplaceMessage,
      ResUser,
    ]),
  ],
  controllers: [MarketplaceController],
  providers: [MarketplaceService],
})
export class MarketplaceModule {}
