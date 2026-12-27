'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Copy,
  Eye,
  GripVertical,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteProjectAction,
  duplicateProjectAction,
  reorderProjectsAction,
  updateProjectStatusAction,
} from '@/app/actions/admin';
import type { PortfolioCategory, PortfolioProject, PublishStatus } from '@/lib/types';
import { cn, getStatusBadgeClasses } from '@/lib/utils';

interface SortableRowProps {
  project: PortfolioProject;
  isPending: boolean;
  onStatusChange: (id: string, status: PublishStatus) => void;
  onDuplicate: (id: string) => void;
  onDelete: (project: PortfolioProject) => void;
}

function SortableProjectRow({
  project,
  isPending,
  onStatusChange,
  onDuplicate,
  onDelete,
}: SortableRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: project.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex flex-col gap-4 rounded-lg border border-[#F5F4EF]/10 bg-[#191D24] p-4 transition-colors md:flex-row md:items-center md:justify-between',
        isDragging && 'z-20 border-[#B7F36B] shadow-2xl'
      )}
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none rounded p-1 text-[#A3A7B0]/60 hover:text-[#B7F36B] active:cursor-grabbing"
          aria-label="Drag to reorder"
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <div className="h-14 w-20 shrink-0 overflow-hidden rounded-sm border border-[#F5F4EF]/10 bg-[#111318]">
          {project.cover_image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={project.cover_image_url}
              alt={project.cover_alt || project.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[10px] text-[#A3A7B0]">
              No cover
            </div>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-display text-base font-semibold text-[#F5F4EF]">
              {project.title}
            </h3>
            {project.is_featured && (
              <Star className="h-3.5 w-3.5 fill-[#B7F36B] text-[#B7F36B]" />
            )}
            <span
              className={cn(
                'rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-[0.12em]',
                getStatusBadgeClasses(project.status)
              )}
            >
              {project.status}
            </span>
          </div>
          <p className="mt-1 truncate text-xs text-[#A3A7B0]">
            {project.category?.name || 'Uncategorized'}
            {project.subcategory ? ` / ${project.subcategory.name}` : ''}
            {project.project_date ? ` · ${project.project_date}` : ''}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pl-9 md:pl-0">
        {project.status !== 'published' ? (
          <button
            type="button"
            disabled={isPending}
            onClick={() => onStatusChange(project.id, 'published')}
            className="rounded-full border border-[#B7F36B]/35 bg-[#B7F36B]/10 px-3 py-1 text-[11px] font-medium text-[#B7F36B] hover:bg-[#B7F36B]/20"
          >
            Publish
          </button>
        ) : (
          <button
            type="button"
            disabled={isPending}
            onClick={() => onStatusChange(project.id, 'unpublished')}
            className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] font-medium text-amber-300"
          >
            Unpublish
          </button>
        )}

        <Link
          href={`/admin/preview/project/${project.id}`}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#F5F4EF]/10 bg-[#111318] text-[#A3A7B0] hover:text-[#B7F36B]"
          title="Preview"
        >
          <Eye className="h-3.5 w-3.5" />
        </Link>
        <Link
          href={`/admin/projects/${project.id}`}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#F5F4EF]/10 bg-[#111318] text-[#A3A7B0] hover:text-[#B7F36B]"
          title="Edit"
        >
          <Pencil className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          disabled={isPending}
          onClick={() => onDuplicate(project.id)}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#F5F4EF]/10 bg-[#111318] text-[#A3A7B0] hover:text-[#F5F4EF]"
          title="Duplicate"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => onDelete(project)}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#F5F4EF]/10 bg-[#111318] text-rose-400 hover:bg-rose-500/10"
          title="Delete"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

interface ProjectsManagerProps {
  initialProjects: PortfolioProject[];
  categories: PortfolioCategory[];
  initialStatusFilter?: string;
}

export function ProjectsManager({
  initialProjects,
  categories,
  initialStatusFilter = 'all',
}: ProjectsManagerProps) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const filtered = projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.client_name || '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchesCat = categoryFilter === 'all' || p.category_id === categoryFilter;
    return matchesSearch && matchesStatus && matchesCat;
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    if (search || statusFilter !== 'all' || categoryFilter !== 'all') {
      setFeedback({ type: 'err', text: 'Clear filters before dragging to reorder all projects.' });
      return;
    }

    const oldIndex = projects.findIndex((p) => p.id === active.id);
    const newIndex = projects.findIndex((p) => p.id === over.id);
    const next = arrayMove(projects, oldIndex, newIndex);
    setProjects(next);

    startTransition(async () => {
      const res = await reorderProjectsAction(next.map((p) => p.id));
      setFeedback({ type: res.ok ? 'ok' : 'err', text: res.ok ? res.message : res.error });
      router.refresh();
    });
  };

  const handleStatusChange = (id: string, status: PublishStatus) => {
    startTransition(async () => {
      const res = await updateProjectStatusAction(id, status);
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error });
        return;
      }
      setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
      setFeedback({ type: 'ok', text: res.message });
      router.refresh();
    });
  };

  const handleDuplicate = (id: string) => {
    startTransition(async () => {
      const res = await duplicateProjectAction(id);
      setFeedback({ type: res.ok ? 'ok' : 'err', text: res.ok ? res.message : res.error });
      router.refresh();
    });
  };

  const handleDelete = (project: PortfolioProject) => {
    if (!window.confirm(`Permanently delete "${project.title}"?`)) return;
    startTransition(async () => {
      const res = await deleteProjectAction(project.id);
      if (!res.ok) {
        setFeedback({ type: 'err', text: res.error });
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
      setFeedback({ type: 'ok', text: res.message });
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.22em] text-[#B7F36B]">
            Portfolio Works
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#F5F4EF]">
            Projects Manager
          </h1>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#B7F36B] px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#111318] hover:bg-[#c5f882]"
        >
          <Plus className="h-4 w-4" />
          New Project
        </Link>
      </div>

      {feedback && (
        <div
          className={cn(
            'flex items-center justify-between rounded-md border px-4 py-2.5 text-xs',
            feedback.type === 'ok'
              ? 'border-[#B7F36B]/30 bg-[#B7F36B]/10 text-[#B7F36B]'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          )}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)}>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A3A7B0]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-md border border-[#F5F4EF]/12 bg-[#191D24] py-2.5 pl-9 pr-3 text-sm text-[#F5F4EF] focus:border-[#B7F36B] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-[#F5F4EF]/12 bg-[#191D24] px-3 py-2.5 text-sm text-[#F5F4EF] focus:border-[#B7F36B] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="unpublished">Unpublished</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-md border border-[#F5F4EF]/12 bg-[#191D24] px-3 py-2.5 text-sm text-[#F5F4EF] focus:border-[#B7F36B] focus:outline-none"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Drag and Drop List */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#F5F4EF]/15 py-16 text-center">
          <p className="font-display text-base text-[#F5F4EF]">No projects match these filters</p>
          <Link
            href="/admin/projects/new"
            className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#B7F36B] hover:underline"
          >
            <Plus className="h-3.5 w-3.5" /> Create your first project
          </Link>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={filtered.map((p) => p.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {filtered.map((project) => (
                <SortableProjectRow
                  key={project.id}
                  project={project}
                  isPending={isPending}
                  onStatusChange={handleStatusChange}
                  onDuplicate={handleDuplicate}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
