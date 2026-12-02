import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import type { Listing } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CountdownTimer } from '../common/CountdownTimer';
import { ReserveModal } from './ReserveModal';
import { Search, MapPin, Sparkles, Filter, Leaf, ArrowUpDown, Clock } from 'lucide-react';

export const BrowseListings: React.FC = () => {
  const { listings, stalls, currentUser } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStallId, setSelectedStallId] = useState<string>('all');
  const [dietaryFilter, setDietaryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'discount' | 'price' | 'expiring'>('discount');
  const [activeListingForReserve, setActiveListingForReserve] = useState<Listing | null>(null);

  const categories = ['all', 'Rice & Noodle', 'Bakery & Pastry', 'Western & Snacks', 'Beverages & Desserts'];

  const filteredListings = listings
    .filter((l) => {
      if (l.status === 'cancelled') return false;

      // Search matches
      const matchesSearch =
        l.item.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.stallName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.stallLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.description.toLowerCase().includes(searchQuery.toLowerCase());

      // Category matches
      const matchesCat = selectedCategory === 'all' || l.category === selectedCategory;

      // Stall matches
      const matchesStall = selectedStallId === 'all' || l.stallId === selectedStallId;

      // Dietary matches
      const matchesDiet =
        dietaryFilter === 'all' || l.dietaryTags.some((d) => d.toLowerCase() === dietaryFilter.toLowerCase());

      return matchesSearch && matchesCat && matchesStall && matchesDiet;
    })
    .sort((a, b) => {
      if (sortBy === 'discount') {
        const discountA = (a.originalPrice - a.discountedPrice) / a.originalPrice;
        const discountB = (b.originalPrice - b.discountedPrice) / b.originalPrice;
        return discountB - discountA;
      }
      if (sortBy === 'price') {
        return a.discountedPrice - b.discountedPrice;
      }
      if (sortBy === 'expiring') {
        return new Date(a.pickupWindowEnd).getTime() - new Date(b.pickupWindowEnd).getTime();
      }
      return 0;
    });

  const activeCount = filteredListings.filter((l) => l.status === 'active').length;

  return (
    <div className="flex flex-col gap-6 pb-20">
      {/* Hero Banner with UM Campus Zero Waste Focus */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-green-700 text-white p-6 sm:p-8 shadow-lg">
        <div className="relative z-10 max-w-2xl flex flex-col gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold w-fit">
            <Leaf className="size-3.5" />
            <span>UM Zero Waste Campaign · Surplus Rescue</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            Rescue Delicious Surplus Food Across Universiti Malaya
          </h1>
          <p className="text-emerald-50 text-xs sm:text-sm font-normal max-w-xl">
            Save up to 65% on fresh cafeteria meals, artisan pastries, and healthy bento boxes. Help UM achieve zero food waste today!
          </p>
        </div>
        <div className="absolute -right-8 -bottom-10 opacity-15 pointer-events-none">
          <Sparkles className="size-64" />
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row gap-2.5 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by food name, stall, or college (e.g. KK12, FSKTM, Nasi Campur)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-card text-sm h-10"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Stall filter dropdown */}
            <select
              value={selectedStallId}
              onChange={(e) => setSelectedStallId(e.target.value)}
              className="h-10 px-3 rounded-lg border border-input bg-card text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All UM Stalls</option>
              {stalls
                .filter((s) => s.approved)
                .map((stall) => (
                  <option key={stall.id} value={stall.id}>
                    {stall.name}
                  </option>
                ))}
            </select>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="h-10 px-3 rounded-lg border border-input bg-card text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="discount">Highest Discount %</option>
              <option value="price">Lowest Price (RM)</option>
              <option value="expiring">Expiring Soonest</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => {
            const isSel = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  isSel
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                }`}
              >
                {cat === 'all' ? 'All Dishes' : cat}
              </button>
            );
          })}

          <div className="h-4 w-px bg-border mx-1 shrink-0" />

          {/* Quick Dietary Filters */}
          {['all', 'Halal', 'Vegetarian'].map((diet) => (
            <button
              key={diet}
              onClick={() => setDietaryFilter(diet)}
              className={`whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                dietaryFilter === diet
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-border text-muted-foreground hover:bg-muted'
              }`}
            >
              {diet === 'all' ? 'Any Diet' : `🌱 ${diet}`}
            </button>
          ))}
        </div>
      </div>

      {/* Listing Counter Status */}
      <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
        <span>
          Showing <strong>{activeCount}</strong> active meals ready for pickup
        </span>
        <span className="flex items-center gap-1">
          <Clock className="size-3.5" />
          Live inventory countdown active
        </span>
      </div>

      {/* Listings Grid */}
      {filteredListings.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border rounded-2xl bg-card">
          <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-3 text-muted-foreground">
            <Search className="size-8" />
          </div>
          <h3 className="font-bold text-lg">No surplus meals match your search</h3>
          <p className="text-xs text-muted-foreground max-w-sm mt-1 mb-4">
            Try adjusting your filters, searching for a different stall, or check back around cafeteria closing hours!
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedStallId('all');
              setDietaryFilter('all');
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredListings.map((listing) => {
            const discountPct = Math.round(
              ((listing.originalPrice - listing.discountedPrice) / listing.originalPrice) * 100
            );
            const isExpired = listing.status === 'expired' || new Date(listing.pickupWindowEnd).getTime() <= Date.now();
            const isSoldOut = listing.status === 'sold_out' || listing.quantityLeft <= 0;
            const isUnavailable = isSoldOut || isExpired || listing.status !== 'active';

            return (
              <Card
                key={listing.id}
                className={`overflow-hidden border transition-all duration-200 flex flex-col hover:shadow-md ${
                  isUnavailable ? 'opacity-65 grayscale-25' : 'hover:border-primary/40'
                }`}
              >
                {/* Photo & Badge Overlays */}
                <div className="relative aspect-video w-full overflow-hidden bg-muted">
                  <img
                    src={listing.photo}
                    alt={listing.item}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    loading="lazy"
                  />
                  {/* Discount percentage tag */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1">
                    <Badge variant="default" className="bg-emerald-600 text-white font-bold text-xs shadow-sm">
                      {discountPct}% OFF
                    </Badge>
                    {listing.dietaryTags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="bg-white/90 dark:bg-black/80 backdrop-blur-xs text-[10px] shadow-sm font-semibold"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  {/* Pickup Countdown Tag */}
                  <div className="absolute bottom-2.5 right-2.5">
                    <CountdownTimer deadline={listing.pickupWindowEnd} />
                  </div>
                </div>

                {/* Content */}
                <CardContent className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="flex flex-col gap-1.5">
                    {/* Stall & Location */}
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 text-primary shrink-0" />
                      <span className="font-semibold text-foreground truncate">{listing.stallName}</span>
                      <span className="text-muted-foreground/60">•</span>
                      <span className="truncate">{listing.stallLocation}</span>
                    </div>

                    {/* Meal Name */}
                    <h3 className="font-bold text-base text-foreground leading-snug line-clamp-1">
                      {listing.item}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {listing.description}
                    </p>
                  </div>

                  {/* Pricing & Reservation CTA */}
                  <div className="pt-2 border-t border-border/80 flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                          RM {listing.discountedPrice.toFixed(2)}
                        </span>
                        <span className="text-xs text-muted-foreground line-through">
                          RM {listing.originalPrice.toFixed(2)}
                        </span>
                      </div>
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {isExpired ? (
                          <span className="text-destructive font-semibold">Pickup Window Ended</span>
                        ) : isSoldOut ? (
                          <span className="text-destructive font-semibold">Sold Out</span>
                        ) : (
                          <span>
                            <strong className="text-foreground">{listing.quantityLeft}</strong> left
                          </span>
                        )}
                      </span>
                    </div>

                    <Button
                      size="sm"
                      disabled={isUnavailable}
                      onClick={() => setActiveListingForReserve(listing)}
                      className={isUnavailable ? 'opacity-50' : 'bg-primary hover:bg-primary/90 text-primary-foreground font-semibold'}
                    >
                      {isExpired ? 'Expired' : isSoldOut ? 'Claimed' : 'Reserve Meal'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Reservation Dialog Modal */}
      {activeListingForReserve && (
        <ReserveModal
          listing={activeListingForReserve}
          open={!!activeListingForReserve}
          onOpenChange={(open) => !open && setActiveListingForReserve(null)}
        />
      )}
    </div>
  );
};
