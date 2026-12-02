import React from 'react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Sparkles,
  Leaf,
  DollarSign,
  Scale,
  CloudRain,
  Target,
  FileSpreadsheet,
  Award,
  Globe,
  Heart,
  Star,
  CheckCircle2,
} from 'lucide-react';

export const ImpactTracker: React.FC = () => {
  const { impactStats, exportImpactCsv, reservations } = useApp();

  const reviews = reservations
    .filter((r) => r.feedback && r.status === 'picked_up')
    .map((r) => ({
      name: r.studentName,
      comment: r.feedback!.comment,
      rating: r.feedback!.rating,
      item: r.item,
      stall: r.stallName,
      date: new Date(r.feedback!.createdAt).toLocaleDateString(),
    }));

  const waterSavedLiters = Math.round(impactStats.mealsRescued * 320);
  const treeSeedlingsEquiv = +(impactStats.carbonSavedKg / 21.7).toFixed(1);

  return (
    <div className="flex flex-col gap-6 pb-20">
      {/* Top Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-green-700 text-white shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col gap-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold w-fit">
            <Leaf className="size-3.5" />
            <span>UM Zero Waste Campaign (UM ZWC) Partner</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            CampusBite Live Impact Tracker
          </h1>
          <p className="text-emerald-50 text-xs sm:text-sm">
            Empowering Universiti Malaya students to fight food waste while saving money. Track our collective environmental and financial milestones in real time.
          </p>
        </div>

        <Button
          onClick={exportImpactCsv}
          className="bg-white text-emerald-900 hover:bg-emerald-50 font-extrabold shadow-md gap-2 shrink-0"
        >
          <FileSpreadsheet className="size-4 text-emerald-700" />
          <span>Download Impact CSV</span>
        </Button>
      </div>

      {/* Main 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 border bg-card relative overflow-hidden">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Meals Rescued</span>
            <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <Sparkles className="size-4" />
            </div>
          </div>
          <div className="text-3xl sm:text-4xl font-black text-foreground mt-3">
            {impactStats.mealsRescued}
          </div>
          <span className="text-xs text-muted-foreground mt-1 block">
            Fresh cafeteria meals saved
          </span>
        </Card>

        <Card className="p-5 border bg-card relative overflow-hidden">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Money Saved</span>
            <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <DollarSign className="size-4" />
            </div>
          </div>
          <div className="text-3xl sm:text-4xl font-black text-emerald-600 dark:text-emerald-400 mt-3">
            RM {impactStats.totalMoneySaved.toFixed(2)}
          </div>
          <span className="text-xs text-muted-foreground mt-1 block">
            Direct savings for UM students
          </span>
        </Card>

        <Card className="p-5 border bg-card relative overflow-hidden">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Waste Diverted</span>
            <div className="p-2 rounded-lg bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
              <Scale className="size-4" />
            </div>
          </div>
          <div className="text-3xl sm:text-4xl font-black text-teal-600 dark:text-teal-400 mt-3">
            {impactStats.foodWasteKg} kg
          </div>
          <span className="text-xs text-muted-foreground mt-1 block">
            Prevented from organic landfill
          </span>
        </Card>

        <Card className="p-5 border bg-card relative overflow-hidden">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Carbon Avoided</span>
            <div className="p-2 rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              <Globe className="size-4" />
            </div>
          </div>
          <div className="text-3xl sm:text-4xl font-black text-blue-600 dark:text-blue-400 mt-3">
            {impactStats.carbonSavedKg} kg
          </div>
          <span className="text-xs text-muted-foreground mt-1 block">
            CO2e greenhouse gas reduction
          </span>
        </Card>
      </div>

      {/* Target Progress Bar (Target: 80% claim rate) */}
      <Card className="p-6 border bg-card">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Target className="size-5 text-emerald-600" />
              <h2 className="text-base font-bold text-foreground">
                Reservation Claim Rate Target: 80%
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              CampusBite aims for at least 80% of all reserved surplus meals to be collected and consumed.
            </p>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-600">{impactStats.claimRate}%</span>
            <Badge
              variant={impactStats.claimRate >= 80 ? 'default' : 'secondary'}
              className={impactStats.claimRate >= 80 ? 'bg-emerald-600 text-white font-bold' : ''}
            >
              {impactStats.claimRate >= 80 ? 'Goal Exceeded! 🎉' : 'In Progress'}
            </Badge>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4 relative w-full bg-muted rounded-full h-3 overflow-hidden">
          <div
            className="bg-emerald-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, impactStats.claimRate)}%` }}
          />
        </div>
        <div className="flex justify-between items-center text-[11px] text-muted-foreground mt-1.5 font-medium">
          <span>0%</span>
          <span className="font-bold text-emerald-700 dark:text-emerald-400">80% Target Milestone</span>
          <span>100%</span>
        </div>
      </Card>

      {/* Environmental Equivalency Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 border flex items-center gap-3 bg-card">
          <div className="size-12 rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950 flex items-center justify-center shrink-0">
            <CloudRain className="size-6" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg text-foreground">{waterSavedLiters.toLocaleString()} L</span>
            <span className="text-xs text-muted-foreground">Water Footprint Saved</span>
          </div>
        </Card>

        <Card className="p-4 border flex items-center gap-3 bg-card">
          <div className="size-12 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 flex items-center justify-center shrink-0">
            <Leaf className="size-6" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg text-foreground">{treeSeedlingsEquiv}</span>
            <span className="text-xs text-muted-foreground">Tree Seedlings Equivalent</span>
          </div>
        </Card>

        <Card className="p-4 border flex items-center gap-3 bg-card">
          <div className="size-12 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950 flex items-center justify-center shrink-0">
            <Award className="size-6" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg text-foreground">{impactStats.activeStallsCount} Stalls</span>
            <span className="text-xs text-muted-foreground">Active UM Zero Waste Partners</span>
          </div>
        </Card>
      </div>

      {/* Sustainable Development Goals (SDG) Alignment */}
      <Card className="p-6 border bg-gradient-to-r from-card to-muted/50">
        <CardHeader className="p-0 pb-3">
          <div className="flex items-center gap-2">
            <Globe className="size-5 text-emerald-600" />
            <CardTitle className="text-base font-bold">UN Sustainable Development Goals (SDGs) Alignment</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="p-3.5 rounded-xl border bg-card flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="size-6 rounded-md bg-amber-500 text-white font-extrabold text-xs flex items-center justify-center">
                2
              </span>
              <span className="font-bold text-xs">SDG 2: Zero Hunger</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed mt-1">
              Affordable nutrition for students facing rising living expenses on campus.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border bg-card flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="size-6 rounded-md bg-orange-600 text-white font-extrabold text-xs flex items-center justify-center">
                12
              </span>
              <span className="font-bold text-xs">SDG 12: Responsible Consumption</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed mt-1">
              Halving per capita food waste at university retail cafeterias by closing time.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border bg-card flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="size-6 rounded-md bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center">
                13
              </span>
              <span className="font-bold text-xs">SDG 13: Climate Action</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed mt-1">
              Mitigating methane emission from organic decomposition in Malaysian landfills.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Student Testimonials & Project Evidence Wall */}
      {reviews.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Heart className="size-5 text-rose-500 fill-current" />
            <span>Student Feedback & Project Evidence Wall</span>
            <Badge variant="secondary" className="text-xs">
              {reviews.length} Verified Reviews
            </Badge>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {reviews.map((rev, i) => (
              <div key={i} className="p-3.5 rounded-xl border bg-card flex flex-col justify-between gap-2 shadow-2xs">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-foreground">{rev.name}</span>
                    <div className="flex items-center text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="size-3 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground italic">"{rev.comment}"</p>
                </div>
                <div className="text-[10px] text-muted-foreground/80 pt-1.5 border-t flex justify-between">
                  <span className="truncate max-w-[150px]">{rev.item}</span>
                  <span>{rev.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
