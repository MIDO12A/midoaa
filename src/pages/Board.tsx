import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Filter, CalendarDays, Share2, Sliders, Plus, MoreHorizontal, MessageSquare, Paperclip, Link2, Pencil, UserPlus, Check } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { AvatarStack, Thumb } from '../components/Avatar';
import { Modal, Field } from '../components/Modal';
import {
  seedTasks, columns, priorityTone, projects, members, avatarTint, initials,
  type TaskItem, type ColumnId, type Priority,
} from '../lib/board';
import type { Dict } from '../lib/i18n';

function TaskCard({
  task,
  onOpen,
  onDragStart,
  dragging,
}: {
  task: TaskItem;
  onOpen: () => void;
  onDragStart: () => void;
  dragging: boolean;
}) {
  const { t } = useI18n();
  const tone = priorityTone[task.priority];

  return (
    <article
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', task.id);
        onDragStart();
      }}
      className={`anim-up group cursor-grab rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3.5 shadow-[0_1px_2px_rgba(16,16,30,0.04)] transition-shadow hover:shadow-md active:cursor-grabbing ${
        dragging ? 'dragging' : ''
      }`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <span
          style={{ background: tone.bg, color: tone.fg }}
          className="rounded-md px-2 py-0.5 text-[10px] font-bold"
        >
          {t(tone.key as keyof Dict)}
        </span>
        <button
          onClick={onOpen}
          aria-label={t('board.editTask')}
          className="rounded-md p-1 text-[var(--dim)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--ink)]"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      <button onClick={onOpen} className="block w-full text-start">
        <h4 className="text-[15px] font-bold leading-snug text-[var(--ink)]">{task.title}</h4>
        <p className="mt-1 line-clamp-3 text-[12px] leading-relaxed text-[var(--dim)]">{task.desc}</p>
      </button>

      {task.thumb && task.thumb !== 'none' && (
        <div className="mt-3">
          <Thumb kind={task.thumb} />
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-2">
        <AvatarStack names={task.assignees} size={26} />
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 text-[11px] text-[var(--dim)]">
            <MessageSquare className="h-3.5 w-3.5" />
            {task.comments}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-[var(--dim)]">
            <Paperclip className="h-3.5 w-3.5" />
            {task.files}
          </span>
        </div>
      </div>
    </article>
  );
}

export default function Board() {
  const { t } = useI18n();
  const { push } = useToast();
  const { id } = useParams();
  const navigate = useNavigate();

  const projectId = id ?? 'mobile-app';
  const project = projects.find((p) => p.id === projectId) ?? projects[0];

  const [tasks, setTasks] = useState<TaskItem[]>(() => seedTasks);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<ColumnId | null>(null);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<TaskItem | null>(null);
  const [form, setForm] = useState<TaskItem>(blankTask(projectId));

  useEffect(() => {
    setForm(blankTask(projectId));
  }, [projectId]);

  const visible = useMemo(() => tasks.filter((x) => x.projectId === projectId), [tasks, projectId]);

  const byColumn = (col: ColumnId) => visible.filter((x) => x.column === col);

  const move = (taskId: string, to: ColumnId) => {
    setTasks((s) =>
      s.map((x) =>
        x.id === taskId
          ? { ...x, column: to, priority: to === 'done' ? 'completed' : x.priority === 'completed' ? 'low' : x.priority }
          : x,
      ),
    );
    const col = columns.find((c) => c.id === to);
    if (col) push(`${t('board.movedTo')} ${t(col.label as keyof Dict)}`);
  };

  const openEdit = (task: TaskItem) => {
    setEditing(task);
    setForm({ ...task });
    setOpen(true);
  };

  const save = () => {
    if (!form.title.trim()) {
      push(t('form.nameRequired'), 'bad');
      return;
    }
    if (editing) {
      setTasks((s) => s.map((x) => (x.id === editing.id ? form : x)));
      push(t('form.updated'));
    } else {
      setTasks((s) => [...s, form]);
      push(t('form.created'));
    }
    setOpen(false);
  };

  return (
    <>
      {/* project heading */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: project.tint }} />
            <select
              value={projectId}
              onChange={(e) => navigate(`/project/${e.target.value}`)}
              aria-label={t('board.switchProject')}
              className="max-w-full truncate bg-transparent text-3xl font-extrabold tracking-tight text-[var(--ink)] focus:outline-none sm:text-4xl"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => push(t('toast.copied'), 'info')}
              aria-label={t('board.copyLink')}
              className="rounded-lg p-1.5 text-[var(--dim)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--ink)]"
            >
              <Link2 className="h-4 w-4" />
            </button>
            <button
              onClick={() => push(t('toast.soon'), 'info')}
              aria-label={t('board.rename')}
              className="rounded-lg bg-[var(--chip)] p-2 text-[var(--brand)] transition-colors hover:brightness-95"
            >
              <Pencil className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden text-[12px] font-semibold text-[var(--brand)] sm:inline">
            <UserPlus className="me-1 inline h-3.5 w-3.5" />
            {t('board.invite')}
          </span>
          <AvatarStack names={members.map((m) => m.name)} max={5} size={30} />
        </div>
      </div>

      {/* toolbar */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-[12px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--chip)]">
          <Filter className="h-3.5 w-3.5 text-[var(--dim)]" />
          {t('board.filter')}
        </button>
        <button className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-[12px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--chip)]">
          <CalendarDays className="h-3.5 w-3.5 text-[var(--dim)]" />
          {t('board.today')}
        </button>

        <div className="ms-auto flex items-center gap-2">
          <button
            onClick={() => push(t('toast.soon'), 'info')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-[12px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--chip)]"
          >
            <Share2 className="h-3.5 w-3.5 text-[var(--dim)]" />
            {t('board.share')}
          </button>
          <button
            onClick={() => {
              setEditing(null);
              setForm(blankTask(projectId));
              setOpen(true);
            }}
            aria-label={t('board.addTask')}
            className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand)] text-white shadow-sm transition-transform active:scale-95"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            onClick={() => push(t('toast.soon'), 'info')}
            aria-label={t('board.viewOptions')}
            className="grid h-9 w-9 place-items-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--dim)] transition-colors hover:text-[var(--ink)]"
          >
            <Sliders className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* board */}
      <div className="no-bar -mx-1 flex gap-4 overflow-x-auto px-1 pb-4">
        {columns.map((col) => {
          const items = byColumn(col.id);
          return (
            <section
              key={col.id}
              onDragOver={(e) => {
                e.preventDefault();
                setOverColumn(col.id);
              }}
              onDragLeave={() => setOverColumn((c) => (c === col.id ? null : c))}
              onDrop={(e) => {
                e.preventDefault();
                const id2 = e.dataTransfer.getData('text/plain');
                if (id2) move(id2, col.id);
                setDraggingId(null);
                setOverColumn(null);
              }}
              className={`w-[85vw] shrink-0 rounded-2xl bg-[var(--chip)] p-3 transition-colors sm:w-[340px] lg:w-auto lg:flex-1 ${
                overColumn === col.id ? 'drop-active' : ''
              }`}
            >
              <header className="mb-3 flex items-center gap-2 px-1">
                <span className="h-2 w-2 rounded-full" style={{ background: col.bar }} />
                <h3 className="text-[13px] font-bold text-[var(--ink)]">{t(col.label as keyof Dict)}</h3>
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[var(--surface)] px-1.5 text-[10px] font-bold text-[var(--dim)]">
                  {items.length}
                </span>
                <button
                  onClick={() => {
                    setEditing(null);
                    setForm({ ...blankTask(projectId), column: col.id });
                    setOpen(true);
                  }}
                  aria-label={t('board.addTask')}
                  className="ms-auto grid h-6 w-6 place-items-center rounded-md bg-[var(--brand)] text-white transition-transform active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </header>

              <div className="mb-3 h-[3px] w-full rounded-full" style={{ background: col.bar }} />

              <div className="space-y-3">
                {items.length === 0 && (
                  <p className="rounded-xl border border-dashed border-[var(--line)] py-8 text-center text-[11px] text-[var(--dim)]">
                    {t('board.empty')}
                  </p>
                )}
                {items.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    dragging={draggingId === task.id}
                    onDragStart={() => setDraggingId(task.id)}
                    onOpen={() => openEdit(task)}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <Modal
        open={open}
        title={editing ? t('board.editTask') : t('board.addTask')}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button
              onClick={save}
              className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white"
            >
              {t('form.save')}
            </button>
            <button
              onClick={() => setOpen(false)}
              className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)] hover:text-[var(--ink)]"
            >
              {t('form.cancel')}
            </button>
          </>
        }
      >
        <Field label={t('board.taskTitle')} value={form.title} onChange={(v) => setForm((f) => ({ ...f, title: v }))} />
        <label className="mb-3 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
            {t('board.taskDesc')}
          </span>
          <textarea
            value={form.desc}
            onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))}
            rows={3}
            className="w-full resize-none rounded-xl border border-[var(--line)] bg-black/[0.02] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--brand)] focus:outline-none dark:bg-white/[0.04]"
          />
        </label>
        <Field
          label={t('board.priority')}
          type="select"
          options={['low', 'high', 'completed']}
          value={form.priority}
          onChange={(v) => setForm((f) => ({ ...f, priority: v as Priority }))}
        />
        <Field
          label={t('board.column')}
          type="select"
          options={['todo', 'progress', 'done']}
          value={form.column}
          onChange={(v) => setForm((f) => ({ ...f, column: v as ColumnId }))}
        />
        <Field
          label={t('board.comments')}
          type="number"
          value={String(form.comments)}
          onChange={(v) => setForm((f) => ({ ...f, comments: Number(v) || 0 }))}
        />
        <Field
          label={t('board.files')}
          type="number"
          value={String(form.files)}
          onChange={(v) => setForm((f) => ({ ...f, files: Number(v) || 0 }))}
        />

        <div className="mb-1">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
            {t('board.assignees')}
          </span>
          <div className="flex flex-wrap gap-2">
            {members.map((m) => {
              const on = form.assignees.includes(m.name);
              return (
                <button
                  key={m.name}
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      assignees: on
                        ? f.assignees.filter((n) => n !== m.name)
                        : [...f.assignees, m.name],
                    }))
                  }
                  className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                    on
                      ? 'border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]'
                      : 'border-[var(--line)] text-[var(--dim)]'
                  }`}
                >
                  <span
                    style={{ background: avatarTint(m.name) }}
                    className="grid h-5 w-5 place-items-center rounded-full text-[8px] font-bold text-white"
                  >
                    {initials(m.name)}
                  </span>
                  {m.name}
                  {on && <Check className="h-3 w-3" />}
                </button>
              );
            })}
          </div>
        </div>
      </Modal>
    </>
  );
}

function blankTask(projectId: string): TaskItem {
  return {
    id: 'n' + Date.now(),
    title: '',
    desc: '',
    priority: 'low',
    column: 'todo',
    projectId,
    assignees: [],
    comments: 0,
    files: 0,
    thumb: 'none',
  };
}
