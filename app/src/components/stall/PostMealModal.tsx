import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import type { Listing } from '@/types';
import {
  PlusCircle,
  Sparkles,
  Image as ImageIcon,
  UploadCloud,
  Check,
  RotateCcw,
  Camera,
  X,
  Pencil,
} from 'lucide-react';

interface PostMealModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingListing?: Listing | null;
}

const SAMPLE_FOOD_PHOTOS = [
  { label: 'Nasi Campur Bento', url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&auto=format&fit=crop&q=80' },
  { label: 'Malay Curry & Rice', url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80' },
  { label: 'Artisan Pastries', url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop&q=80' },
  { label: 'Sandwich Panini', url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&auto=format&fit=crop&q=80' },
  { label: 'Noodles & Wok', url: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&auto=format&fit=crop&q=80' },
  { label: 'Dessert & Drink', url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80' },
];

const compressImage = (file: File, maxWidth = 800, maxHeight = 600, quality = 0.82): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};

export const PostMealModal: React.FC<PostMealModalProps> = ({ open, onOpenChange, editingListing }) => {
  const { createListing, updateListing, currentUser, stalls } = useApp();

  const currentStall = stalls.find((s) => s.id === currentUser.stallId || s.ownerId === currentUser.id) || stalls[0];

  const [item, setItem] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Listing['category']>('Rice & Noodle');
  const [dietaryTags, setDietaryTags] = useState<Listing['dietaryTags']>(['Halal']);
  const [originalPrice, setOriginalPrice] = useState<number | string>(10.0);
  const [discountedPrice, setDiscountedPrice] = useState<number | string>(4.0);
  const [quantityTotal, setQuantityTotal] = useState<number | string>(5);
  const [pickupHours, setPickupHours] = useState(2.5);
  const [photo, setPhoto] = useState(SAMPLE_FOOD_PHOTOS[0].url);
  const [isCustomUpload, setIsCustomUpload] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      if (editingListing) {
        setItem(editingListing.item);
        setDescription(editingListing.description);
        setCategory(editingListing.category);
        setDietaryTags(editingListing.dietaryTags);
        setOriginalPrice(editingListing.originalPrice);
        setDiscountedPrice(editingListing.discountedPrice);
        setQuantityTotal(editingListing.quantityTotal);
        setPhoto(editingListing.photo);
        setIsCustomUpload(editingListing.photo.startsWith('data:'));
        setUploadedFileName(editingListing.photo.startsWith('data:') ? 'Custom Meal Photo' : '');
      } else {
        setItem('');
        setDescription('');
        setCategory('Rice & Noodle');
        setDietaryTags(['Halal']);
        setOriginalPrice(10.0);
        setDiscountedPrice(4.0);
        setQuantityTotal(5);
        setPickupHours(2.5);
        setPhoto(SAMPLE_FOOD_PHOTOS[0].url);
        setIsCustomUpload(false);
        setUploadedFileName('');
      }
    }
  }, [open, editingListing]);

  const toggleDietaryTag = (tag: 'Halal' | 'Vegetarian' | 'Vegan' | 'No Beef') => {
    if (dietaryTags.includes(tag)) {
      setDietaryTags(dietaryTags.filter((t) => t !== tag));
    } else {
      setDietaryTags([...dietaryTags, tag]);
    }
  };

  const handleProcessFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (e.g. JPG, PNG, WEBP).');
      return;
    }

    try {
      setIsProcessingImage(true);
      const compressedDataUrl = await compressImage(file);
      setPhoto(compressedDataUrl);
      setIsCustomUpload(true);
      setUploadedFileName(file.name);
    } catch (err) {
      console.error('Error processing uploaded image:', err);
      alert('Could not read image file. Please try another image.');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleProcessFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleProcessFile(file);
    }
  };

  const handleSelectPreset = (presetUrl: string) => {
    setPhoto(presetUrl);
    setIsCustomUpload(false);
    setUploadedFileName('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item.trim()) return;

    if (editingListing) {
      updateListing(editingListing.id, {
        item,
        description,
        category,
        dietaryTags,
        originalPrice: Number(originalPrice),
        discountedPrice: Number(discountedPrice),
        quantityTotal: Number(quantityTotal),
        pickupWindowHours: Number(pickupHours),
        photo,
      });
    } else {
      createListing({
        item,
        description,
        category,
        dietaryTags,
        originalPrice: Number(originalPrice),
        discountedPrice: Number(discountedPrice),
        quantityTotal: Number(quantityTotal),
        pickupWindowHours: Number(pickupHours),
        photo,
      });
    }

    onOpenChange(false);
  };

  const discountPercent =
    Number(originalPrice) > 0 && Number(discountedPrice) > 0
      ? Math.round(((Number(originalPrice) - Number(discountedPrice)) / Number(originalPrice)) * 100)
      : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl p-5 sm:p-6 max-h-[92vh] overflow-y-auto">
        <DialogHeader className="gap-1.5">
          <div className="flex items-center gap-2">
            <Badge variant="default" className="bg-emerald-600 text-white font-semibold">
              {editingListing ? 'Update Listing' : 'Fast Posting (<30s)'}
            </Badge>
            <span className="text-xs text-muted-foreground">{currentStall?.name}</span>
          </div>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            {editingListing ? (
              <Pencil className="size-5 text-emerald-600" />
            ) : (
              <PlusCircle className="size-5 text-emerald-600" />
            )}
            <span>{editingListing ? 'Edit Leftover Listing' : "Post Today's Surplus Leftovers"}</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {editingListing
              ? 'Adjust item details, discounted price, quantity, or extend pickup time.'
              : 'List leftover food before closing time so students can claim it before it goes to waste.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">Item Name *</label>
            <Input
              placeholder="e.g. Nasi Ayam Berempah with Veggies & Sambal"
              value={item}
              onChange={(e) => setItem(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">Short Description & Inclusions</label>
            <Textarea
              placeholder="e.g. Prepared at lunch, kept warm in insulated trays. Bring your own container for an extra treat!"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-foreground">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="h-9 px-3 rounded-md border border-input bg-card text-xs font-medium"
              >
                <option value="Rice & Noodle">Rice & Noodle</option>
                <option value="Bakery & Pastry">Bakery & Pastry</option>
                <option value="Western & Snacks">Western & Snacks</option>
                <option value="Beverages & Desserts">Beverages & Desserts</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-foreground">Dietary Labels</label>
              <div className="flex flex-wrap gap-1.5">
                {(['Halal', 'Vegetarian', 'Vegan', 'No Beef'] as const).map((tag) => {
                  const isChecked = dietaryTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleDietaryTag(tag)}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                        isChecked
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'border-border bg-card text-muted-foreground'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-muted/60 border">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-muted-foreground">Original (RM)</label>
              <Input
                type="number"
                step="0.5"
                min="1"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                Discounted (RM) *
              </label>
              <Input
                type="number"
                step="0.5"
                min="0.5"
                value={discountedPrice}
                onChange={(e) => setDiscountedPrice(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-muted-foreground">Total Quantity *</label>
              <Input
                type="number"
                min="1"
                max="50"
                value={quantityTotal}
                onChange={(e) => setQuantityTotal(e.target.value)}
                required
              />
            </div>
          </div>

          {discountPercent > 0 && (
            <div className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
              <Sparkles className="size-4" />
              <span>
                Students save <strong>{discountPercent}%</strong> per meal (RM{' '}
                {(Number(originalPrice) - Number(discountedPrice)).toFixed(2)} off)
              </span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center justify-between">
              <span>{editingListing ? 'Reset Pickup Window From Now' : 'Pickup Window Duration'}</span>
              <span className="text-muted-foreground font-normal">Until stall closing ({currentStall?.closingTime})</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 2.5, 3].map((hrs) => (
                <button
                  key={hrs}
                  type="button"
                  onClick={() => setPickupHours(hrs)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all ${
                    pickupHours === hrs
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {hrs} {hrs === 1 ? 'Hour' : 'Hours'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <Camera className="size-3.5 text-primary" />
                <span>Food Image (Upload Your Own or Drag & Drop)</span>
              </label>
              {isCustomUpload && (
                <Badge variant="secondary" className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold">
                  <Check className="size-3" data-icon="inline-start" />
                  Custom Photo Active
                </Badge>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-4 transition-all flex flex-col items-center justify-center text-center gap-2 group ${
                isDragging
                  ? 'border-primary bg-primary/10 ring-2 ring-primary/30 scale-[1.01]'
                  : isCustomUpload
                  ? 'border-emerald-500/80 bg-emerald-50/30 dark:bg-emerald-950/20'
                  : 'border-border hover:border-primary/60 hover:bg-muted/40'
              }`}
            >
              {isCustomUpload ? (
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
                  <div className="relative size-20 rounded-xl overflow-hidden border shadow-xs shrink-0">
                    <img src={photo} alt="Uploaded meal" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 flex flex-col items-center sm:items-start text-center sm:text-left min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-foreground truncate max-w-[220px]">
                        {uploadedFileName || 'Custom Meal Photo'}
                      </span>
                      <Badge variant="outline" className="text-[9px] px-1 py-0 border-emerald-600 text-emerald-600">
                        Uploaded
                      </Badge>
                    </div>
                    <span className="text-[11px] text-muted-foreground mt-0.5">
                      Drop another image or click to replace this photo.
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectPreset(SAMPLE_FOOD_PHOTOS[0].url);
                    }}
                    className="text-xs h-7 text-muted-foreground hover:text-destructive shrink-0 gap-1"
                  >
                    <X className="size-3" />
                    Reset
                  </Button>
                </div>
              ) : (
                <>
                  <div className="size-11 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                    {isProcessingImage ? (
                      <RotateCcw className="size-5 animate-spin" />
                    ) : (
                      <UploadCloud className="size-5" />
                    )}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-semibold text-foreground">
                      {isDragging ? 'Release to upload your food photo!' : 'Drop your food photo here, or click to browse'}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Snap a photo from your phone or choose an image (JPG, PNG, WEBP)
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-col gap-1.5 mt-1">
              <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                <ImageIcon className="size-3" />
                <span>Or pick from standard cafeteria presets:</span>
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {SAMPLE_FOOD_PHOTOS.map((p) => {
                  const isSelected = !isCustomUpload && photo === p.url;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => handleSelectPreset(p.url)}
                      className={`relative rounded-lg overflow-hidden border aspect-video group text-left transition-all ${
                        isSelected
                          ? 'ring-2 ring-primary border-primary shadow-xs'
                          : 'opacity-70 hover:opacity-100 hover:border-foreground/30'
                      }`}
                    >
                      <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                      <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[8px] px-1 py-0.5 truncate font-medium">
                        {p.label}
                      </span>
                      {isSelected && (
                        <div className="absolute top-1 right-1 size-3.5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
                          <Check className="size-2.5" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-[2] bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
              {editingListing ? 'Save Listing Changes' : 'Publish Listing Now'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
