import { useState, type ReactNode } from 'react';
import {
  Save, RotateCcw, Globe, Shield, Coins, Palette, Share2, Plug, HardDrive,
  Plus, Trash2, DollarSign, Truck, CreditCard, type LucideIcon,
} from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection, usePersisted, newId } from '../lib/store';
import { ImageSlot, DropArea, FileList, TextInput } from '../components/ImageUpload';
import { Modal } from '../components/Modal';
import {
  defaultAppSettings, defaultBranding, defaultSocial, defaultIntegration,
  defaultPricing, seedUploadTargets, seedGateways, seedCarriers, USE_KEYS,
  type AppSettings, type BrandingSettings, type SocialSettings,
  type IntegrationSettings, type PricingSettings, type UploadTarget,
  type GatewayRow, type CarrierRow,
} from '../lib/settings';

/* ---------------- shared bits ---------------- */

const INPUT =
  'w-full rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none';

function Label({ children }: { children: ReactNode }) {
  return (
    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
      {children}
    </span>
  );
}

function Text({
  label,
  value,
  onChange,
  type = 'text',
  hint,
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  type?: string;
  hint?: string;
}) {
  return (
    <label className="mb-3 block">
      <Label>{label}</Label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className={INPUT} />
      {hint && <span className="mt-1 block text-[10px] text-[var(--dim)]">{hint}</span>}
    </label>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--line)] p-3.5">
      <div className="min-w-0">
        <div className="text-xs font-bold text-[var(--ink)]">{label}</div>
        {hint && <div className="text-[10px] text-[var(--dim)]">{hint}</div>}
      </div>
      <button
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-[var(--brand)]' : 'bg-[var(--line)]'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? 'start-[22px]' : 'start-0.5'
          }`}
        />
      </button>
    </div>
  );
}

function Panel({
  title,
  sub,
  children,
  icon: Icon,
}: {
  title: string;
  sub?: string;
  children: ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
      <header className="mb-4 flex items-start gap-3">
        {Icon && (
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand)]/10 text-[var(--brand)]">
            <Icon className="h-4 w-4" />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[var(--ink)]">{title}</h2>
          {sub && <p className="mt-0.5 text-[11px] text-[var(--dim)]">{sub}</p>}
        </div>
      </header>
      {children}
    </section>
  );
}

const TABS = [
  { id: 'general', key: 'set.general', icon: Globe },
  { id: 'branding', key: 'set.branding', icon: Palette },
  { id: 'rules', key: 'set.rules', icon: Shield },
  { id: 'economy', key: 'set.economy', icon: Coins },
  { id: 'pricing', key: 'set.pricing', icon: DollarSign },
  { id: 'payments', key: 'set.payments', icon: CreditCard },
  { id: 'shipping', key: 'set.shipping', icon: Truck },
  { id: 'social', key: 'set.social', icon: Share2 },
  { id: 'integrations', key: 'set.integrations', icon: Plug },
  { id: 'uploads', key: 'set.uploads', icon: HardDrive },
] as const;

export default function Settings() {
  const { t } = useI18n();
  const { push } = useToast();
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('general');

  const [app, setApp] = usePersisted<AppSettings>(USE_KEYS.app, defaultAppSettings);
  const [branding, setBranding] = usePersisted<BrandingSettings>(USE_KEYS.branding, defaultBranding);
  const [social, setSocial] = usePersisted<SocialSettings>(USE_KEYS.social, defaultSocial);
  const [integ, setInteg] = usePersisted<IntegrationSettings>(USE_KEYS.integration, defaultIntegration);
  const [pricing, setPricing] = usePersisted<PricingSettings>(USE_KEYS.pricing, defaultPricing);

  // useCollection returns an OBJECT, never a tuple — destructure the fields.
  const targets = useCollection<UploadTarget>(USE_KEYS.uploadTargets, seedUploadTargets);
  const media = useCollection<{ id: string; name: string; url: string; size: number; type: string }>(
    USE_KEYS.media,
    [],
  );
  const gateways = useCollection<GatewayRow>(USE_KEYS.gateways, seedGateways);
  const carriers = useCollection<CarrierRow>(USE_KEYS.carriers, seedCarriers);

  const [addingTarget, setAddingTarget] = useState(false);
  const [tForm, setTForm] = useState({ name: '', bucket: '', maxMb: 5, formats: '' });
  const [gatewayForm, setGatewayForm] = useState<GatewayRow | null>(null);
  const [carrierForm, setCarrierForm] = useState<CarrierRow | null>(null);

  const saveAll = () => push(t('set.savedAll'));

  return (
    <>
      <div className="mb-4 mt-3 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('set.title')}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('set.sub')}</p>
        </div>
        <button
          onClick={saveAll}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white shadow-sm active:scale-[0.98]"
        >
          <Save className="h-4 w-4" />
          {t('set.save')}
        </button>
      </div>

      <div className="no-bar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {TABS.map((x) => (
          <button
            key={x.id}
            onClick={() => setTab(x.id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-[12px] font-bold transition-colors ${
              tab === x.id
                ? 'bg-[var(--brand)] text-white'
                : 'border border-[var(--line)] bg-[var(--surface)] text-[var(--dim)]'
            }`}
          >
            <x.icon className="h-3.5 w-3.5" />
            {t(x.key)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {tab === 'general' && (
          <>
            <Panel title={t('set.general')} sub={t('set.generalSub')} icon={Globe}>
              <Text label={t('set.appName')} value={app.appName} onChange={(v) => setApp({ ...app, appName: v })} />
              <Text label={t('set.tagline')} value={app.tagline} onChange={(v) => setApp({ ...app, tagline: v })} />
              <Text label={t('set.supportEmail')} type="email" value={app.supportEmail} onChange={(v) => setApp({ ...app, supportEmail: v })} />
              <Text label={t('set.website')} value={app.website} onChange={(v) => setApp({ ...app, website: v })} />
              <Text label={t('set.currency')} value={app.currency} onChange={(v) => setApp({ ...app, currency: v })} />
              <Text label={t('set.timezone')} value={app.timezone} onChange={(v) => setApp({ ...app, timezone: v })} />
            </Panel>

            <Panel title={t('set.maintenance')} sub={t('set.maintenanceSub')} icon={Shield}>
              <div className="space-y-3">
                <Toggle
                  label={t('set.maintenance')}
                  hint={t('set.maintenanceHint')}
                  checked={app.maintenance}
                  onChange={(v) => setApp({ ...app, maintenance: v })}
                />
                <label className="block">
                  <Label>{t('set.maintenanceMsg')}</Label>
                  <textarea
                    rows={3}
                    value={app.maintenanceMsg}
                    onChange={(e) => setApp({ ...app, maintenanceMsg: e.target.value })}
                    className={`${INPUT} resize-none`}
                  />
                </label>
              </div>
            </Panel>
          </>
        )}

        {tab === 'branding' && (
          <>
            <Panel title={t('set.branding')} sub={t('set.brandingSub')} icon={Palette}>
              <div className="grid grid-cols-2 gap-3">
                <ImageSlot label={t('set.logo')} url={branding.logo} aspect="1 / 1" onChange={(url) => setBranding({ ...branding, logo: url })} />
                <ImageSlot label={t('set.logoDark')} url={branding.logoDark} aspect="1 / 1" onChange={(url) => setBranding({ ...branding, logoDark: url })} />
                <ImageSlot label={t('set.appIcon')} url={branding.appIcon} aspect="1 / 1" onChange={(url) => setBranding({ ...branding, appIcon: url })} />
                <ImageSlot label={t('set.favicon')} url={branding.favicon} aspect="1 / 1" onChange={(url) => setBranding({ ...branding, favicon: url })} />
              </div>
              <ImageSlot label={t('set.splash')} url={branding.splash} aspect="9 / 16" onChange={(url) => setBranding({ ...branding, splash: url })} hint={t('set.splashHint')} />
              <ImageSlot label={t('set.loginBg')} url={branding.loginBg} onChange={(url) => setBranding({ ...branding, loginBg: url })} />
              <ImageSlot label={t('set.emptyState')} url={branding.emptyState} onChange={(url) => setBranding({ ...branding, emptyState: url })} />
            </Panel>

            <Panel title={t('set.colors')} sub={t('set.colorsSub')} icon={Palette}>
              <label className="mb-3 block">
                <Label>{t('set.primaryColor')}</Label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={branding.primaryColor}
                    onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                    className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-[var(--line)] bg-transparent"
                  />
                  <input value={branding.primaryColor} onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })} className={INPUT} />
                </div>
              </label>
              <label className="mb-3 block">
                <Label>{t('set.accentColor')}</Label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={branding.accentColor}
                    onChange={(e) => setBranding({ ...branding, accentColor: e.target.value })}
                    className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-[var(--line)] bg-transparent"
                  />
                  <input value={branding.accentColor} onChange={(e) => setBranding({ ...branding, accentColor: e.target.value })} className={INPUT} />
                </div>
              </label>
              <Text
                label={t('set.radius')}
                type="number"
                value={branding.radius}
                onChange={(v) => setBranding({ ...branding, radius: Number(v) || 0 })}
              />

              <div className="mt-3 rounded-xl border border-[var(--line)] p-4" style={{ borderRadius: branding.radius }}>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
                  {t('set.preview')}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-2 text-[11px] font-bold text-white" style={{ background: branding.primaryColor, borderRadius: branding.radius }}>
                    {t('set.save')}
                  </span>
                  <span className="px-3 py-2 text-[11px] font-bold text-white" style={{ background: branding.accentColor, borderRadius: branding.radius }}>
                    {t('set.accentColor')}
                  </span>
                </div>
              </div>
            </Panel>
          </>
        )}

        {tab === 'rules' && (
          <Panel title={t('set.rules')} sub={t('set.rulesSub')} icon={Shield}>
            <div className="space-y-3">
              <Toggle label={t('set.registrationOpen')} checked={app.registrationOpen} onChange={(v) => setApp({ ...app, registrationOpen: v })} />
              <Toggle label={t('set.guestMode')} checked={app.guestMode} onChange={(v) => setApp({ ...app, guestMode: v })} />
              <Toggle label={t('set.requireApproval')} checked={app.requireApproval} onChange={(v) => setApp({ ...app, requireApproval: v })} />
            </div>
            <div className="mt-3">
              <Text label={t('set.minAge')} type="number" value={app.minAge} onChange={(v) => setApp({ ...app, minAge: Number(v) || 0 })} />
              <Text label={t('set.maxRooms')} type="number" value={app.maxRoomsPerUser} onChange={(v) => setApp({ ...app, maxRoomsPerUser: Number(v) || 0 })} />
              <Text label={t('set.dailyGiftLimit')} type="number" value={app.dailyGiftLimit} onChange={(v) => setApp({ ...app, dailyGiftLimit: Number(v) || 0 })} />
            </div>
          </Panel>
        )}

        {tab === 'economy' && (
          <>
            <Panel title={t('set.economy')} sub={t('set.economySub')} icon={Coins}>
              <Text label={t('set.commission')} type="number" value={app.commissionPercent} onChange={(v) => setApp({ ...app, commissionPercent: Number(v) || 0 })} hint={t('set.commissionHint')} />
              <Text label={t('set.minWithdrawal')} type="number" value={app.minWithdrawal} onChange={(v) => setApp({ ...app, minWithdrawal: Number(v) || 0 })} />
              <div className="rounded-xl border border-[var(--line)] p-4">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('set.splitPreview')}</p>
                <div className="space-y-1 text-[12px]">
                  <div className="flex justify-between">
                    <span className="text-[var(--dim)]">{t('set.hostShare')}</span>
                    <span className="font-mono font-bold text-[var(--ink)]">{100 - app.commissionPercent}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--dim)]">{t('set.platformShare')}</span>
                    <span className="font-mono font-bold text-[var(--ink)]">{app.commissionPercent}%</span>
                  </div>
                </div>
              </div>
            </Panel>
            <Panel title={t('set.withdrawals')} sub={t('set.withdrawalsSub')} icon={Coins}>
              <Toggle label={t('set.userWithdraw')} hint={t('set.userWithdrawHint')} checked={app.userWithdraw} onChange={(v) => setApp({ ...app, userWithdraw: v })} />
              <div className="mt-3">
                <Text label={t('set.withdrawFee')} type="number" value={app.withdrawFeePercent} onChange={(v) => setApp({ ...app, withdrawFeePercent: Number(v) || 0 })} hint={t('set.withdrawFeeHint')} />
                <Text label={t('set.payoutCycle')} value={app.payoutCycle} onChange={(v) => setApp({ ...app, payoutCycle: v })} hint={t('set.payoutCycleHint')} />
              </div>
            </Panel>
          </>
        )}

        {tab === 'pricing' && (
          <>
            <Panel title={t('set.pricing')} sub={t('set.pricingSub')} icon={DollarSign}>
              <Text label={t('set.coinPrice')} type="number" value={pricing.coinPrice} onChange={(v) => setPricing({ ...pricing, coinPrice: Number(v) || 0 })} hint={t('set.coinPriceHint')} />
              <Text label={t('set.sellPrice')} type="number" value={pricing.sellPrice} onChange={(v) => setPricing({ ...pricing, sellPrice: Number(v) || 0 })} hint={t('set.sellPriceHint')} />
              <Text label={t('set.usdRate')} type="number" value={pricing.usdRate} onChange={(v) => setPricing({ ...pricing, usdRate: Number(v) || 0 })} hint={t('set.usdRateHint')} />
              <Text label={t('set.salaryRate')} type="number" value={pricing.salaryRate} onChange={(v) => setPricing({ ...pricing, salaryRate: Number(v) || 0 })} hint={t('set.salaryRateHint')} />
            </Panel>

            <Panel title={t('set.calculator')} sub={t('set.calculatorSub')} icon={Coins}>
              <div className="mb-3">
                <Text
                  label={t('set.calcCoins')}
                  type="number"
                  value={pricing.calcCoins}
                  onChange={(v) => setPricing({ ...pricing, calcCoins: Number(v) || 0 })}
                />
              </div>
              <div className="space-y-2 rounded-xl border border-[var(--line)] p-4 text-[12px]">
                <div className="flex justify-between">
                  <span className="text-[var(--dim)]">{t('set.buyCost')}</span>
                  <span className="font-mono font-bold text-[var(--ink)]">
                    ${((pricing.calcCoins / 1000) * pricing.coinPrice).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--dim)]">{t('set.sellValue')}</span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    ${((pricing.calcCoins / 1000) * pricing.sellPrice).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[var(--line)] pt-2">
                  <span className="text-[var(--dim)]">{t('set.profit')}</span>
                  <span className="font-mono font-bold text-[var(--ink)]">
                    ${(((pricing.calcCoins / 1000) * (pricing.sellPrice - pricing.coinPrice))).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--dim)]">{t('set.localValue')}</span>
                  <span className="font-mono font-bold text-[var(--ink)]">
                    {(((pricing.calcCoins / 1000) * pricing.sellPrice) * pricing.usdRate).toFixed(2)} EGP
                  </span>
                </div>
              </div>
            </Panel>
          </>
        )}

        {tab === 'payments' && (
          <Panel title={t('set.payments')} sub={t('set.paymentsSub')} icon={CreditCard}>
            <ul className="space-y-2">
              {gateways.items.map((g) => (
                <li key={g.id} className="flex items-center gap-3 rounded-xl border border-[var(--line)] p-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--brand)]/10 text-[var(--brand)] text-[13px] font-bold">
                    {g.name.charAt(0)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12px] font-bold text-[var(--ink)]">{g.name}</div>
                    <div className="truncate font-mono text-[10px] text-[var(--dim)]">
                      {g.provider} · {g.feePercent}% + ${g.feeFixed}
                    </div>
                  </div>
                  <button
                    role="switch"
                    aria-checked={g.active}
                    aria-label={g.name}
                    onClick={() => gateways.update(g.id, { ...g, active: !g.active })}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${g.active ? 'bg-[var(--brand)]' : 'bg-[var(--line)]'}`}
                  >
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${g.active ? 'start-[22px]' : 'start-0.5'}`} />
                  </button>
                  <button onClick={() => setGatewayForm(g)} aria-label={t('tbl.edit')} className="grid h-8 w-8 place-items-center rounded-lg text-[var(--brand)]">
                    <Plus className="hidden h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => gateways.remove(g.id)} aria-label={t('tbl.delete')} className="grid h-8 w-8 place-items-center rounded-lg text-rose-600 dark:text-rose-400">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setGatewayForm({ id: 'new', name: '', provider: 'stripe', key: '', secret: '', feePercent: 2.9, feeFixed: 0.3, currency: 'USD', active: true })}
              className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3.5 py-2 text-[11px] font-bold text-[var(--ink)]"
            >
              <Plus className="h-3.5 w-3.5" />
              {t('set.addGateway')}
            </button>
          </Panel>
        )}

        {tab === 'shipping' && (
          <Panel title={t('set.shipping')} sub={t('set.shippingSub')} icon={Truck}>
            <ul className="space-y-2">
              {carriers.items.map((c) => (
                <li key={c.id} className="flex items-center gap-3 rounded-xl border border-[var(--line)] p-3">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12px] font-bold text-[var(--ink)]">{c.name}</div>
                    <div className="truncate font-mono text-[10px] text-[var(--dim)]">
                      {c.phone} · {c.rate} · {c.etaDays} {t('set.days')}
                    </div>
                  </div>
                  <button
                    role="switch"
                    aria-checked={c.active}
                    aria-label={c.name}
                    onClick={() => carriers.update(c.id, { ...c, active: !c.active })}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${c.active ? 'bg-[var(--brand)]' : 'bg-[var(--line)]'}`}
                  >
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${c.active ? 'start-[22px]' : 'start-0.5'}`} />
                  </button>
                  <button onClick={() => setCarrierForm(c)} aria-label={t('tbl.edit')} className="grid h-8 w-8 place-items-center rounded-lg text-[var(--brand)]">
                    <DollarSign className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => carriers.remove(c.id)} aria-label={t('tbl.delete')} className="grid h-8 w-8 place-items-center rounded-lg text-rose-600 dark:text-rose-400">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setCarrierForm({ id: 'new', name: '', phone: '', rate: '', etaDays: 3, coverage: '', active: true })}
              className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3.5 py-2 text-[11px] font-bold text-[var(--ink)]"
            >
              <Plus className="h-3.5 w-3.5" />
              {t('set.addCarrier')}
            </button>
          </Panel>
        )}

        {tab === 'social' && (
          <Panel title={t('set.social')} sub={t('set.socialSub')} icon={Share2}>
            <Text label="Facebook" value={social.facebook} onChange={(v) => setSocial({ ...social, facebook: v })} />
            <Text label="Instagram" value={social.instagram} onChange={(v) => setSocial({ ...social, instagram: v })} />
            <Text label="TikTok" value={social.tiktok} onChange={(v) => setSocial({ ...social, tiktok: v })} />
            <Text label="YouTube" value={social.youtube} onChange={(v) => setSocial({ ...social, youtube: v })} />
            <Text label="X" value={social.x} onChange={(v) => setSocial({ ...social, x: v })} />
            <Text label="Telegram" value={social.telegram} onChange={(v) => setSocial({ ...social, telegram: v })} />
          </Panel>
        )}

        {tab === 'integrations' && (
          <Panel title={t('set.integrations')} sub={t('set.integrationsSub')} icon={Plug}>
            <div className="mb-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-700 dark:text-amber-300">
              {t('set.keysNote')}
            </div>
            <Text label="Supabase URL" value={integ.supabaseUrl} onChange={(v) => setInteg({ ...integ, supabaseUrl: v })} />
            <Text label="Supabase Anon Key" value={integ.supabaseKey} onChange={(v) => setInteg({ ...integ, supabaseKey: v })} />
            <Text label="Cloudinary Cloud Name" value={integ.cloudName} onChange={(v) => setInteg({ ...integ, cloudName: v })} />
            <Text label="Zego App ID" value={integ.zegoAppId} onChange={(v) => setInteg({ ...integ, zegoAppId: v })} />
            <Text label="Zego Server Key" value={integ.zegoKey} onChange={(v) => setInteg({ ...integ, zegoKey: v })} />
            <Text label="FCM Server Key" value={integ.fcmKey} onChange={(v) => setInteg({ ...integ, fcmKey: v })} />
            <Text label="Notification Provider" value={integ.pushProvider} onChange={(v) => setInteg({ ...integ, pushProvider: v })} hint={t('set.pushHint')} />
            <Text label="Payment Key" value={integ.paymentKey} onChange={(v) => setInteg({ ...integ, paymentKey: v })} />
            <Text label="Webhook URL" value={integ.webhookUrl} onChange={(v) => setInteg({ ...integ, webhookUrl: v })} />
            <Text label="Shipping API" value={integ.shippingApi} onChange={(v) => setInteg({ ...integ, shippingApi: v })} />
          </Panel>
        )}

        {tab === 'uploads' && (
          <>
            <Panel title={t('set.media')} sub={t('set.mediaSub')} icon={HardDrive}>
              <DropArea onFiles={(files) => files.forEach((f) => media.add({ id: newId(), ...f }))} />
              <div className="mt-4">
                <FileList files={media.items} onRemove={media.remove} />
              </div>
              {media.items.length > 0 && (
                <button
                  onClick={() => {
                    media.setItems([]);
                    push(t('up.cleared'), 'bad');
                  }}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-rose-500/30 px-3.5 py-2 text-[11px] font-bold text-rose-600 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {t('up.clearAll')}
                </button>
              )}
            </Panel>

            <Panel title={t('set.uploadTargets')} sub={t('set.uploadTargetsSub')} icon={HardDrive}>
              <ul className="space-y-2">
                {targets.items.map((x) => (
                  <li key={x.id} className="flex items-center gap-3 rounded-xl border border-[var(--line)] p-3">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12px] font-bold text-[var(--ink)]">{x.name}</div>
                      <div className="truncate font-mono text-[10px] text-[var(--dim)]">
                        {x.bucket} · {x.maxMb}MB · {x.formats}
                      </div>
                    </div>
                    <button
                      onClick={() => targets.remove(x.id)}
                      aria-label={t('tbl.delete')}
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => {
                  setTForm({ name: '', bucket: '', maxMb: 5, formats: '' });
                  setAddingTarget(true);
                }}
                className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3.5 py-2 text-[11px] font-bold text-[var(--ink)]"
              >
                <Plus className="h-3.5 w-3.5" />
                {t('add.new')}
              </button>
            </Panel>
          </>
        )}
      </div>

      <div className="mt-4">
        <button
          onClick={() => {
            setApp(defaultAppSettings);
            setBranding(defaultBranding);
            setSocial(defaultSocial);
            setInteg(defaultIntegration);
            setPricing(defaultPricing);
            targets.reset();
            gateways.reset();
            carriers.reset();
            push(t('set.reset'), 'bad');
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3.5 py-2 text-[11px] font-bold text-[var(--dim)] hover:text-[var(--ink)]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t('set.resetAll')}
        </button>
      </div>

      <Modal
        open={addingTarget}
        title={t('set.uploadTargets')}
        onClose={() => setAddingTarget(false)}
        footer={
          <>
            <button
              onClick={() => {
                if (!tForm.name.trim()) return push(t('form.nameRequired'), 'bad');
                targets.add({ id: newId(), ...tForm, maxMb: Number(tForm.maxMb) || 1 });
                push(t('form.created'));
                setAddingTarget(false);
              }}
              className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white"
            >
              {t('form.save')}
            </button>
            <button
              onClick={() => setAddingTarget(false)}
              className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]"
            >
              {t('form.cancel')}
            </button>
          </>
        }
      >
        <TextInput label={t('set.targetName')} value={tForm.name} onChange={(v) => setTForm({ ...tForm, name: v })} />
        <TextInput label={t('set.bucket')} value={tForm.bucket} onChange={(v) => setTForm({ ...tForm, bucket: v })} />
        <TextInput label={t('set.maxMb')} type="number" value={tForm.maxMb} onChange={(v) => setTForm({ ...tForm, maxMb: Number(v) || 1 })} />
        <TextInput label={t('set.formats')} value={tForm.formats} onChange={(v) => setTForm({ ...tForm, formats: v })} />
      </Modal>

      {/* gateway modal */}
      <Modal
        open={!!gatewayForm}
        title={t('set.payments')}
        onClose={() => setGatewayForm(null)}
        footer={
          <>
            <button
              onClick={() => {
                if (!gatewayForm) return;
                if (!gatewayForm.name.trim()) return push(t('form.nameRequired'), 'bad');
                if (gatewayForm.id === 'new') gateways.add({ ...gatewayForm, id: newId() });
                else gateways.update(gatewayForm.id, gatewayForm);
                push(gatewayForm.id === 'new' ? t('form.created') : t('form.updated'));
                setGatewayForm(null);
              }}
              className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white"
            >
              {t('form.save')}
            </button>
            <button onClick={() => setGatewayForm(null)} className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]">
              {t('form.cancel')}
            </button>
          </>
        }
      >
        {gatewayForm && (
          <>
            <TextInput label={t('set.gatewayName')} value={gatewayForm.name} onChange={(v) => setGatewayForm({ ...gatewayForm, name: v })} />
            <TextInput label={t('set.provider')} value={gatewayForm.provider} onChange={(v) => setGatewayForm({ ...gatewayForm, provider: v })} />
            <TextInput label={t('set.publicKey')} value={gatewayForm.key} onChange={(v) => setGatewayForm({ ...gatewayForm, key: v })} />
            <TextInput label={t('set.secretKey')} value={gatewayForm.secret} onChange={(v) => setGatewayForm({ ...gatewayForm, secret: v })} />
            <TextInput label={t('set.feePercent')} type="number" value={gatewayForm.feePercent} onChange={(v) => setGatewayForm({ ...gatewayForm, feePercent: Number(v) || 0 })} />
            <TextInput label={t('set.feeFixed')} type="number" value={gatewayForm.feeFixed} onChange={(v) => setGatewayForm({ ...gatewayForm, feeFixed: Number(v) || 0 })} />
            <TextInput label={t('set.currency')} value={gatewayForm.currency} onChange={(v) => setGatewayForm({ ...gatewayForm, currency: v })} />
          </>
        )}
      </Modal>

      {/* carrier modal */}
      <Modal
        open={!!carrierForm}
        title={t('set.shipping')}
        onClose={() => setCarrierForm(null)}
        footer={
          <>
            <button
              onClick={() => {
                if (!carrierForm) return;
                if (!carrierForm.name.trim()) return push(t('form.nameRequired'), 'bad');
                if (carrierForm.id === 'new') carriers.add({ ...carrierForm, id: newId() });
                else carriers.update(carrierForm.id, carrierForm);
                push(carrierForm.id === 'new' ? t('form.created') : t('form.updated'));
                setCarrierForm(null);
              }}
              className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white"
            >
              {t('form.save')}
            </button>
            <button onClick={() => setCarrierForm(null)} className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]">
              {t('form.cancel')}
            </button>
          </>
        }
      >
        {carrierForm && (
          <>
            <TextInput label={t('set.carrierName')} value={carrierForm.name} onChange={(v) => setCarrierForm({ ...carrierForm, name: v })} />
            <TextInput label={t('set.phone')} value={carrierForm.phone} onChange={(v) => setCarrierForm({ ...carrierForm, phone: v })} />
            <TextInput label={t('set.rate')} value={carrierForm.rate} onChange={(v) => setCarrierForm({ ...carrierForm, rate: v })} />
            <TextInput label={t('set.etaDays')} type="number" value={carrierForm.etaDays} onChange={(v) => setCarrierForm({ ...carrierForm, etaDays: Number(v) || 0 })} />
            <TextInput label={t('set.coverage')} value={carrierForm.coverage} onChange={(v) => setCarrierForm({ ...carrierForm, coverage: v })} />
            <label className="flex cursor-pointer items-center gap-2.5">
              <input type="checkbox" checked={carrierForm.active} onChange={(e) => setCarrierForm({ ...carrierForm, active: e.target.checked })} className="h-4 w-4 accent-indigo-600" />
              <span className="text-xs font-bold text-[var(--ink)]">{t('status.active')}</span>
            </label>
          </>
        )}
      </Modal>
    </>
  );
}
