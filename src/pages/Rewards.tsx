import { Link } from "react-router-dom";
import { ArrowLeft, Copy, Gift, Users, Share2, Check } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

const SHARE_URL = typeof window !== "undefined" ? window.location.origin : "https://ridebuddy.app";

const Rewards = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  const referralCode = user?.referral_code || "RAID100";
  const earnings = user?.referral_earnings ?? 1250;
  const count = user?.referral_count ?? 12;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);
      toast({ title: "Referral code copied", description: referralCode });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast({ title: "Couldn't copy", variant: "destructive" });
    }
  };

  const invite = async () => {
    const shareData = {
      title: "Join me on RideBuddy",
      text: `Ride smarter across India with RideBuddy. Use my code ${referralCode} and we both earn ₹100!`,
      url: SHARE_URL,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        toast({ title: "Invite sent" });
      } else {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        toast({ title: "Invite link copied", description: "Share it with your friends." });
      }
    } catch (e: any) {
      if (e?.name !== "AbortError") toast({ title: "Couldn't share", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-full bg-background px-4 sm:px-6 md:px-10 py-8 max-w-[700px] mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/dashboard" className="h-10 w-10 rounded-xl bg-card border border-border flex items-center justify-center">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="font-display text-xl text-foreground">Rewards</h1>
      </div>

      <div
        className="rounded-3xl p-6 mb-6 text-white"
        style={{ background: "linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--violet)) 100%)" }}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="font-display text-xl">Invite Your Friends</p>
            <p className="text-sm text-white/80 mt-1">Earn ₹100 on every referral</p>
            <div className="mt-4 bg-white/15 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] text-white/70 uppercase tracking-wider">Referral Code</p>
                <p className="font-display tracking-wider">{referralCode}</p>
              </div>
              <button
                onClick={copy}
                aria-label="Copy code"
                className="h-9 w-9 rounded-lg bg-white/20 hover:bg-white/30 transition flex items-center justify-center shrink-0"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <Gift className="h-20 w-20 opacity-80 hidden sm:block" />
        </div>
      </div>

      <h2 className="font-display text-lg text-foreground mb-3">Your Rewards</h2>
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="lambo-card">
          <p className="text-xs text-muted-foreground">Total Earnings</p>
          <p className="font-display text-2xl text-foreground mt-1">₹{earnings.toLocaleString("en-IN")}</p>
        </div>
        <div className="lambo-card">
          <p className="text-xs text-muted-foreground">Total Referrals</p>
          <p className="font-display text-2xl text-foreground mt-1">{count}</p>
        </div>
      </div>

      <h2 className="font-display text-lg text-foreground mb-3">Recent Rewards</h2>
      <div className="space-y-3 mb-6">
        {[
          { d: "Referral Bonus", sub: "Friend completed first ride", v: 100 },
          { d: "Welcome Bonus", sub: "Account verification bonus", v: 100 },
        ].map((r) => (
          <div key={r.d} className="lambo-card flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-[hsl(var(--mint-soft))] flex items-center justify-center">
              <Users className="h-4 w-4 text-[hsl(var(--mint))]" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm text-foreground">{r.d}</p>
              <p className="text-xs text-muted-foreground">{r.sub}</p>
            </div>
            <p className="font-display text-base text-[hsl(var(--mint))]">+₹{r.v}</p>
          </div>
        ))}
      </div>

      <button
        onClick={invite}
        className="w-full h-14 rounded-2xl bg-[hsl(var(--coral))] text-white font-semibold text-sm hover:opacity-90 transition flex items-center justify-center gap-2"
      >
        <Share2 className="h-4 w-4" /> Invite Now
      </button>
    </div>
  );
};

export default Rewards;
