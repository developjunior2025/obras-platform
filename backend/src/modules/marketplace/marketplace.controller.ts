import { Controller, Get, Post, Body, Patch, Param, UseGuards } from '@nestjs/common';
import { MarketplaceService } from './marketplace.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('marketplace')
export class MarketplaceController {
  constructor(private readonly marketplaceService: MarketplaceService) {}

  @Get('listings')
  getListings() {
    return this.marketplaceService.getListings();
  }

  @Get('contractors')
  getContractors() {
    return this.marketplaceService.getContractors();
  }

  @UseGuards(JwtAuthGuard)
  @Get('listings/my')
  getMyListings() {
    return this.marketplaceService.getMyListings();
  }

  @Get('listings/:id')
  getListingById(@Param('id') id: string) {
    return this.marketplaceService.getListingById(+id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('listings')
  createListing(@Body() createListingDto: any) {
    return this.marketplaceService.createListing(createListingDto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('listings/:id')
  updateListing(@Param('id') id: string, @Body() updateListingDto: any) {
    return this.marketplaceService.updateListing(+id, updateListingDto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('listings/:id/publish')
  publishListing(@Param('id') id: string) {
    return this.marketplaceService.publishListing(+id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('listings/:id/pause')
  pauseListing(@Param('id') id: string) {
    return this.marketplaceService.pauseListing(+id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('orders/checkout')
  checkoutOrder(@Body() checkoutDto: any) {
    return this.marketplaceService.checkoutOrder(checkoutDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('orders')
  getOrders() {
    return this.marketplaceService.getOrders();
  }

  @UseGuards(JwtAuthGuard)
  @Get('orders/:id')
  getOrderById(@Param('id') id: string) {
    return this.marketplaceService.getOrderById(+id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('orders/:id/status')
  updateOrderStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.marketplaceService.updateOrderStatus(+id, status);
  }

  @UseGuards(JwtAuthGuard)
  @Post('conversations')
  createConversation(@Body() createConvDto: any) {
    return this.marketplaceService.createConversation(createConvDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('conversations')
  getConversations() {
    return this.marketplaceService.getConversations();
  }

  @UseGuards(JwtAuthGuard)
  @Post('conversations/:id/messages')
  sendMessage(@Param('id') id: string, @Body() messageDto: any) {
    return this.marketplaceService.sendMessage(+id, messageDto);
  }
}
