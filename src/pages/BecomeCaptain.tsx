import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Upload, FileText, ShieldCheck, FileCheck, Camera, Check, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";

type DocKey = "license" | "rc" | "insurance" | "photos";
const docs: { key: DocKey; icon: typeof FileText; label: string; accept: string }[] = [
  { key: "license", icon: FileText, label: "Driving License", accept: "image/*,application/pdf" },
  { key: "rc", icon: FileCheck, label: "RC (Registration Certificate)", accept: "image/*,application/pdf" },
  { key: "insurance", icon: ShieldCheck, label: "Insurance", accept: "image/*,application/pdf" },
  { key: "photos", icon: Camera, label: "Vehicle Photos", accept: "image/*" },
];

const BecomeCaptain = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, isAuthenticated, refreshUser } = useAuth();
  const [files, setFiles] = useState<Record<DocKey, File | null>>({
    license: null,
    rc: null,
    insurance: null,
    photos: null,
  });
  const [submitting, setSubmitting] = useState(false);
  const refs = useRef<Record<DocKey, HTMLInputElement | null>>({
    license: null,
    rc: null,
    insurance: null,
    photos: null,
  });

  const pick = (key: DocKey) => refs.current[key]?.click();
  const onFile = (key: DocKey, f: File | null) => {
    if (f && f.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 5MB per document.", variant: "destructive" });
      return;
    }
    setFiles((p) => ({ ...p, [key]: f }));
  };

  const handleApply = async () => {
    if (!isAuthenticated) {
      toast({ title: "Sign in required", description: "Please sign in to submit your application." });
      navigate("/auth");
      return;
    }
    const missing = docs.filter((d) => !files[d.key]);
    if (missing.length) {
      toast({
        title: "Documents required",
        description: `Please upload: ${missing.map((m) => m.label).join(", ")}`,
        variant: "destructive",
      });
      return;
    }
    try {
      setSubmitting(true);
      await api.captain.apply(
        docs.map((d) => ({ label: d.label, fileName: files[d.key]?.name || "" }))
      );
      await refreshUser();
      toast({
        title: "Application submitted!",
        description: "Saved to MongoDB. We'll review your documents within 24–48 hours.",
      });
      navigate("/dashboard");
    } catch (e: any) {
      toast({ title: "Submission failed", description: e.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const existingStatus = user?.captain_application?.status;

  return (
    <div className="min-h-full bg-background px-4 sm:px-6 md:px-10 py-8 max-w-[700px] mx-auto">
      <Link to="/dashboard" className="inline-flex h-10 w-10 rounded-xl bg-card border border-border items-center justify-center mb-6">
        <ArrowLeft className="h-4 w-4" />
      </Link>

      <div className="text-center mb-8">
        <h1 className="font-display text-2xl md:text-3xl text-foreground">Become a Captain</h1>
        <p className="text-sm text-muted-foreground mt-2">Join our captain partner program and share fuel costs!</p>
        {existingStatus && existingStatus !== "none" && (
          <span className="chip-indigo mt-3 capitalize">Application status: {existingStatus}</span>
        )}
      </div>

      <h2 className="font-display text-base text-foreground mb-3">Upload Documents</h2>
      <div className="space-y-3 mb-8">
        {docs.map((d) => {
          const f = files[d.key];
          return (
            <div key={d.key} className="lambo-card flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-[hsl(var(--indigo-soft))] flex items-center justify-center shrink-0">
                <d.icon className="h-5 w-5 text-[hsl(var(--primary))]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-foreground">{d.label}</p>
                {f && <p className="text-xs text-muted-foreground truncate">{f.name}</p>}
              </div>
              <input
                ref={(el) => (refs.current[d.key] = el)}
                type="file"
                accept={d.accept}
                className="hidden"
                onChange={(e) => onFile(d.key, e.target.files?.[0] ?? null)}
              />
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => pick(d.key)}
                  className="text-xs font-semibold text-[hsl(var(--primary))] inline-flex items-center gap-1.5"
                >
                  {f ? <><Check className="h-3.5 w-3.5" /> Replace</> : <><Upload className="h-3.5 w-3.5" /> Upload</>}
                </button>
                {f && (
                  <button
                    type="button"
                    onClick={() => {
                      const url = URL.createObjectURL(f);
                      window.open(url, "_blank", "noopener,noreferrer");
                    }}
                    title="View uploaded document"
                    aria-label={`View ${d.label}`}
                    className="h-8 w-8 rounded-lg border border-border bg-card inline-flex items-center justify-center text-[hsl(var(--primary))] hover:bg-[hsl(var(--indigo-soft))]"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={handleApply}
        disabled={submitting}
        className="btn-primary w-full h-14 text-base disabled:opacity-60"
      >
        {submitting ? "Submitting…" : "Apply Now"}
      </button>
    </div>
  );
};

export default BecomeCaptain;
