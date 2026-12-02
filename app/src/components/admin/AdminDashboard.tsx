import React from 'react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Shield,
  Download,
  CheckCircle2,
  XCircle,
  Sparkles,
  TrendingUp,
  Store,
  DollarSign,
  Scale,
  CloudRain,
  Target,
  FileSpreadsheet,
  MapPin,
  Clock,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { stalls, listings, reservations, impactStats, approveStall, exportImpactCsv } = useApp();

  const pendingStalls = stalls.filter((s) => !s.approved);
  const approvedStalls = stalls.filter((s) => s.approved);

  return (
    <div className="flex flex-col gap-6 pb-20">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col gap-1 max-w-xl">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-emerald-400 text-emerald-300 font-bold text-xs">
              UM Administration & Project Team
            </Badge>
            <span className="text-xs text-slate-300">WIX2002 OCC6 Team 3</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            CampusBite Management & Impact Console
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Monitor university food recovery progress, audit cafeteria operators, and export verified sustainability data.
          </p>
        </div>

        {/* CSV Export Button */}
        <Button
          size="lg"
          onClick={exportImpactCsv}
          className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold shadow-md gap-2 shrink-0"
        >
          <FileSpreadsheet className="size-5" />
          <span>Export CSV</span>
        </Button>
      </div>

      {/* KPI Overview Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 border bg-card">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">Meals Rescued</span>
            <Sparkles className="size-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-black text-foreground mt-2">{impactStats.mealsRescued}</div>
          <span className="text-[11px] text-muted-foreground">Portions diverted from disposal</span>
        </Card>

        <Card className="p-4 border bg-card">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">Total Student Savings</span>
            <DollarSign className="size-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-black text-emerald-600 mt-2">
            RM {impactStats.totalMoneySaved.toFixed(2)}
          </div>
          <span className="text-[11px] text-muted-foreground">Original value - discounted price</span>
        </Card>

        <Card className="p-4 border bg-card">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">Food Waste Diverted</span>
            <Scale className="size-4 text-teal-600" />
          </div>
          <div className="text-3xl font-black text-teal-600 mt-2">{impactStats.foodWasteKg} kg</div>
          <span className="text-[11px] text-muted-foreground">Estimated at ~0.40 kg / meal</span>
        </Card>

        <Card className="p-4 border bg-card">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">Reservation Claim Rate</span>
            <Target className="size-4 text-blue-600" />
          </div>
          <div className="text-3xl font-black text-blue-600 mt-2">{impactStats.claimRate}%</div>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-[11px] font-semibold text-emerald-600">Target: 80%</span>
            <span className="text-[10px] text-muted-foreground">(Project Proposal Target)</span>
          </div>
        </Card>
      </div>

      {/* Pending Stall Approvals Section */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Shield className="size-5 text-amber-500" />
            <span>Pending Stall Operator Approvals</span>
            {pendingStalls.length > 0 && (
              <Badge variant="destructive" className="text-xs">
                {pendingStalls.length} Action Needed
              </Badge>
            )}
          </h2>
          <span className="text-xs text-muted-foreground">Stalls must be approved before posting leftovers</span>
        </div>

        {pendingStalls.length === 0 ? (
          <div className="p-4 rounded-xl border bg-card text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
            <CheckCircle2 className="size-4 text-emerald-600" />
            <span>All campus cafeteria stall applicants have been reviewed and approved!</span>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {pendingStalls.map((stall) => (
              <Card key={stall.id} className="p-4 border border-amber-300 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="size-12 rounded-xl overflow-hidden border shrink-0">
                    <img src={stall.avatar} alt={stall.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-foreground">{stall.name}</span>
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {stall.category}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3 text-primary" />
                      <span>{stall.location}</span>
                      <span>•</span>
                      <Clock className="size-3" />
                      <span>Closes at {stall.closingTime}</span>
                    </div>
                    <span className="text-xs text-muted-foreground italic">
                      Instructions: "{stall.pickupInstructions}"
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => approveStall(stall.id, false)}
                    className="flex-1 sm:flex-initial text-xs"
                  >
                    <XCircle className="size-3.5" data-icon="inline-start" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => approveStall(stall.id, true)}
                    className="flex-1 sm:flex-initial text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <CheckCircle2 className="size-3.5" data-icon="inline-start" />
                    Approve Stall
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Per-Stall Performance Table */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Store className="size-5 text-primary" />
            <span>Stall Impact Breakdown</span>
            <Badge variant="outline" className="text-xs">
              {approvedStalls.length} Approved Stalls
            </Badge>
          </h2>
        </div>

        <div className="border rounded-2xl overflow-hidden bg-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted text-muted-foreground uppercase font-semibold text-[10px] tracking-wider border-b">
                <tr>
                  <th className="p-3.5 pl-4">Stall & Location</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5 text-center">Meals Rescued</th>
                  <th className="p-3.5 text-right">Student Savings (RM)</th>
                  <th className="p-3.5 text-right">Stall Revenue (RM)</th>
                  <th className="p-3.5 text-center">Claim Rate</th>
                  <th className="p-3.5 pr-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {stalls.map((stall) => {
                  const stallRes = reservations.filter(
                    (r) => r.stallId === stall.id && r.status === 'picked_up'
                  );
                  const stallAllRes = reservations.filter(
                    (r) => r.stallId === stall.id && r.status !== 'cancelled'
                  );
                  const stallMeals = stallRes.reduce((acc, r) => acc + r.quantity, 0);
                  const stallSales = stallRes.reduce((acc, r) => acc + r.totalPrice, 0);

                  let stallSavings = 0;
                  stallRes.forEach((r) => {
                    const item = listings.find((l) => l.id === r.listingId);
                    const originalPrice = item ? item.originalPrice : r.unitPrice * 2.2;
                    stallSavings += (originalPrice - r.unitPrice) * r.quantity;
                  });

                  const stallClaimRate =
                    stallAllRes.length > 0
                      ? Math.round((stallRes.length / stallAllRes.length) * 100)
                      : 100;

                  return (
                    <tr key={stall.id} className="hover:bg-muted/30 transition-colors">
                      <td className="p-3.5 pl-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-foreground text-sm">{stall.name}</span>
                          <span className="text-[11px] text-muted-foreground truncate max-w-xs">
                            {stall.location}
                          </span>
                        </div>
                      </td>
                      <td className="p-3.5 text-muted-foreground">{stall.category}</td>
                      <td className="p-3.5 text-center font-bold text-base text-foreground">
                        {stallMeals}
                      </td>
                      <td className="p-3.5 text-right font-bold text-emerald-600">
                        RM {stallSavings.toFixed(2)}
                      </td>
                      <td className="p-3.5 text-right font-medium text-foreground">
                        RM {stallSales.toFixed(2)}
                      </td>
                      <td className="p-3.5 text-center">
                        <Badge
                          variant={stallClaimRate >= 80 ? 'default' : 'secondary'}
                          className={stallClaimRate >= 80 ? 'bg-emerald-600 text-white font-bold' : ''}
                        >
                          {stallClaimRate}%
                        </Badge>
                      </td>
                      <td className="p-3.5 pr-4 text-center">
                        {stall.approved ? (
                          <Badge variant="default" className="bg-emerald-600 text-white text-[10px]">
                            Approved
                          </Badge>
                        ) : (
                          <Badge variant="destructive" className="text-[10px]">
                            Pending
                          </Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
