import { useState, type ReactNode } from 'react';
import {
  Save, RotateCcw, Globe, Shield, Coins, Palette, Share2, Plug, HardDrive,
  Plus, Trash2, Check, type LucideIcon,
} from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection, usePersisted, newId } from '../lib/store';
import { ImageSlot, DropArea, FileList } from '../components/ImageUpload';
import { Modal } from '../components/Modal';
import {
  defaultAppSettings, defaultBranding, defaultSocial, defaultIntegration,
  seedUploadTargets, USE_KEYS,
  type AppSettings, type BrandingSettings, type SocialSettings,
  type IntegrationSettings, type UploadTarget,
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

function Panel({ title, sub, children, icon: Icon }: {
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
  const targets = useCollection<UploadTarget>(USE_KEYS.uploadTargets, seedUploadTargets);

  const [media, setMedia] = useCollection<{ id: string; name: string; url: string; size: number; type: string }>(
    USE_KEYS.media,
    [],
  );

  const [addingTarget, setAddingTarget] = useState(false);
  const [tForm, setTForm] = useState({ name: '', bucket: '', maxMb: 5, formats: '' });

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

      {/* tabs — horizontal scroll on phones */}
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
                  <span className="rounded-lg px-3 py-2 text-[11px] font-bold text-white" style={{ background: branding.primaryColor, borderRadius: branding.radius } as never}>
                    {t('set.save')}
                  </span>
                  <span className="rounded-lg px-3 py-2 text-[11px] font-bold text-white" style={{ background: branding.accentColor, borderRadius: branding.radius } as never}>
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
            <Text label="Payment Key" value={integ.paymentKey} onChange={(v) => setInteg({ ...integ, paymentKey: v })} />
            <Text label="Webhook URL" value={integ.webhookUrl} onChange={(v) => setInteg({ ...integ, webhookUrl: v })} />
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

      {/* reset */}
      <div className="mt-4">
        <button
          onClick={() => {
            setApp(defaultAppSettings);
            setBranding(defaultBranding);
            setSocial(defaultSocial);
            setInteg(defaultIntegration);
            targets.reset();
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
        <Text label={t('set.targetName')} value={tForm.name} onChange={(v) => setTForm({ ...tForm, name: v })} />
        <Text label={t('set.bucket')} value={tForm.bucket} onChange={(v) => setTForm({ ...tForm, bucket: v })} />
        <Text label={t('set.maxMb')} type="number" value={tForm.maxMb} onChange={(v) => setTForm({ ...tForm, maxMb: Number(v) || 1 })} />
        <Text label={t('set.formats')} value={tForm.formats} onChange={(v) => setTForm({ ...tForm, formats: v })} />
      </Modal>
    </>
  );
}

export { Check };
