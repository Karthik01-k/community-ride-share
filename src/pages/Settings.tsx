import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Bell, Moon, Globe, Shield, Trash2, LogOut } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useDarkMode, useLanguage, useT, LANG_LABEL, Lang } from "@/hooks/useAppSettings";
import { useState, useEffect } from "react";

const Row = ({ icon: Icon, title, desc, children }: any) => (
  <div className="flex items-center justify-between gap-4 py-5 border-b border-border last:border-0">
    <div className="flex items-start gap-3 min-w-0">
      <div className="h-10 w-10 rounded-xl bg-[hsl(var(--indigo-soft))] flex items-center justify-center shrink-0">
        <Icon className="h-4 w-4 text-[hsl(var(--primary))]" />
      </div>
      <div className="min-w-0">
        <p className="font-display text-sm text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
      </div>
    </div>
    <div className="shrink-0">{children}</div>
  </div>
);

const Settings = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { logout } = useAuth();
  const [dark, setDark] = useDarkMode();
  const [lang, setLang] = useLanguage();
  const t = useT();
  const [notif, setNotif] = useState<boolean>(() => localStorage.getItem("rb.notif") !== "off");

  useEffect(() => {
    localStorage.setItem("rb.notif", notif ? "on" : "off");
  }, [notif]);

  const signOut = () => {
    logout();
    toast({ title: "Signed out" });
    navigate("/auth");
  };

  return (
    <div className="min-h-full bg-background px-4 sm:px-6 md:px-10 py-8 max-w-[900px] mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/dashboard" className="h-10 w-10 rounded-xl bg-card border border-border flex items-center justify-center">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="font-display text-2xl md:text-3xl text-foreground">{t("s.title")}</h1>
      </div>

      <div className="lambo-card">
        <p className="eyebrow mb-2">{t("s.pref")}</p>
        <Row icon={Bell} title={t("s.notif")} desc={t("s.notif.desc")}>
          <Switch checked={notif} onCheckedChange={(v) => { setNotif(v); toast({ title: v ? "Notifications on" : "Notifications off" }); }} />
        </Row>
        <Row icon={Moon} title={t("s.dark")} desc={dark ? t("s.on") : t("s.off")}>
          <Switch checked={dark} onCheckedChange={(v) => { setDark(v); toast({ title: v ? "Dark mode enabled" : "Light mode enabled" }); }} />
        </Row>
        <Row icon={Globe} title={t("s.language")} desc={LANG_LABEL[lang]}>
          <Select value={lang} onValueChange={(v) => { setLang(v as Lang); toast({ title: `Language: ${LANG_LABEL[v as Lang]}` }); }}>
            <SelectTrigger className="w-[160px] h-9 rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(LANG_LABEL) as Lang[]).map((k) => (
                <SelectItem key={k} value={k}>{LANG_LABEL[k]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Row>
      </div>

      <div className="lambo-card mt-6">
        <p className="eyebrow mb-2">{t("s.account")}</p>
        <Row icon={Shield} title={t("s.privacy")} desc={t("s.privacy.desc")}>
          <button onClick={() => navigate("/profile")} className="text-xs font-semibold text-[hsl(var(--primary))]">{t("s.open")}</button>
        </Row>
        <Row icon={LogOut} title={t("s.signout")} desc={t("s.signout.desc")}>
          <button onClick={signOut} className="text-xs font-semibold text-[hsl(var(--primary))]">{t("s.signout")}</button>
        </Row>
        <Row icon={Trash2} title={t("s.delete")} desc={t("s.delete.desc")}>
          <button
            onClick={() => toast({ title: "Contact support", description: "Reach us via the Support page to delete your account." })}
            className="text-xs font-semibold text-destructive"
          >
            {t("s.request")}
          </button>
        </Row>
      </div>
    </div>
  );
};

export default Settings;
