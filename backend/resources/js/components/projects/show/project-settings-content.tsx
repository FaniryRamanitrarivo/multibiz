import * as React from 'react';
import { Minus, Plus, X, Calendar, Tag, Trash2, Download, Archive } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DateInput } from '@/components/ui/date-input';
import { Switch } from '@/components/ui/switch';
import { NumberStepper } from '@/components/ui/number-stepper';
import { cn } from '@/lib/utils';
import { useForm, usePage } from '@inertiajs/react';
import type { ProjectShowData } from '@/components/projects/show/project-show.types';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

type ProjectSettingsContentProps = {
    project: ProjectShowData & {
        profitableThreshold?: number;
        watchThreshold?: number;
        verdictFromBatches?: string;
        calendarSteps?: CalendarStep[];
        expenseCategories?: CategoryItem[];
        salesCategories?: CategoryItem[];
        unitLabel?: string;
        cycleLabel?: string;
        weightUnit?: string;
        recipeSummary?: string;
    };
    takenColors: string[];
};

const PROJECT_COLORS = [
    { value: 'b1', label: 'Ambre', bg: '#D97706' },
    { value: 'b2', label: 'Rose', bg: '#DB2777' },
    { value: 'b3', label: 'Cyan', bg: '#0891B2' },
    { value: 'b4', label: 'Violet', bg: '#7C3AED' },
    { value: 'b5', label: 'Olive', bg: '#65A30D' },
    { value: 'b6', label: 'Ardoise', bg: '#475569' },
] as const;

const VERDICT_THRESHOLDS = [
    { value: '1', label: '1 bande' },
    { value: '2', label: '2 bandes' },
    { value: '3', label: '3 bandes' },
] as const;

type SettingsState = {
    name: string;
    startedOn: string;
    graphColor: string;
    projectTemplate: string;
    description: string;
    profitableThreshold: number;
    watchThreshold: number;
    verdictFromBatches: string;
    calendarSteps: CalendarStep[];
    modules: Record<string, boolean>;
    expenseCategories: CategoryItem[];
    salesCategories: CategoryItem[];
    unitLabel: string;
    cycleLabel: string;
    weightUnit: string;
    recipeSummary: string;
};

type CalendarStep = {
    id: string;
    day: string;
    title: string;
    subtitle: string;
    isTask: boolean;
};

type CategoryItem = {
    id: string;
    name: string;
    count: number;
};

function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function ProjectSettingsContent({ project, takenColors }: ProjectSettingsContentProps) {
    const { url } = usePage();
    const projectUrl = `/projects/${project.id}`;

    const form = useForm<Partial<SettingsState>>({
        name: project.name,
        startedOn: project.startedOn,
        graphColor: project.color.replace('var(--', '').replace(')', ''),
        projectTemplate: project.template,
        description: project.description ?? '',
        profitableThreshold: project.profitableThreshold ?? 250000,
        watchThreshold: project.watchThreshold ?? 8,
        verdictFromBatches: project.verdictFromBatches ?? '2',
        calendarSteps: project.calendarSteps ?? [],
        modules: {
            lots: project.modules.includes('lots'),
            animals: project.modules.includes('animals'),
            weight: project.modules.includes('weight'),
            sales: project.modules.includes('sales'),
            stock: project.modules.includes('stock'),
        },
        expenseCategories: project.expenseCategories ?? [],
        salesCategories: project.salesCategories ?? [],
        unitLabel: project.unitLabel ?? '',
        cycleLabel: project.cycleLabel ?? '',
        weightUnit: project.weightUnit ?? '',
        recipeSummary: project.recipeSummary ?? '',
    });

    const [localSettings, setLocalSettings] = React.useState<SettingsState>({
        name: project.name,
        startedOn: project.startedOn,
        graphColor: project.color.replace('var(--', '').replace(')', ''),
        projectTemplate: project.template,
        description: project.description ?? '',
        profitableThreshold: project.profitableThreshold ?? 250000,
        watchThreshold: project.watchThreshold ?? 8,
        verdictFromBatches: project.verdictFromBatches ?? '2',
        calendarSteps: project.calendarSteps ?? [],
        modules: {
            lots: project.modules.includes('lots'),
            animals: project.modules.includes('animals'),
            weight: project.modules.includes('weight'),
            sales: project.modules.includes('sales'),
            stock: project.modules.includes('stock'),
        },
        expenseCategories: project.expenseCategories ?? [],
        salesCategories: project.salesCategories ?? [],
        unitLabel: project.unitLabel ?? '',
        cycleLabel: project.cycleLabel ?? '',
        weightUnit: project.weightUnit ?? '',
        recipeSummary: project.recipeSummary ?? '',
    });

    const [showCalendarModal, setShowCalendarModal] = React.useState<{ editing?: CalendarStep; index?: number } | null>(null);
    const [calendarModalData, setCalendarModalData] = React.useState<{ day: string; title: string; subtitle: string; isTask: boolean }>({
        day: '',
        title: '',
        subtitle: '',
        isTask: false,
    });
    const [showExpenseCategoryModal, setShowExpenseCategoryModal] = React.useState<string | null>(null);
    const [expenseCategoryName, setExpenseCategoryName] = React.useState('');
    const [showSalesCategoryModal, setShowSalesCategoryModal] = React.useState<string | null>(null);
    const [salesCategoryName, setSalesCategoryName] = React.useState('');

    const updateSetting = <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
        setLocalSettings((prev) => ({ ...prev, [key]: value }));
        // Also update the Inertia form for submission
        form.setData(key, value as never);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.transform((data) => {
            const enabledModules = Object.entries(data.modules ?? {})
                .filter(([, enabled]) => enabled)
                .map(([module]) => module);

            return {
                name: data.name,
                project_template: project.template,
                graph_color: data.graphColor,
                started_on: data.startedOn,
                seed_budget: project.seedBudget,
                goal_type: project.goalType,
                goal_target: project.goalTarget,
                goal_due_on: project.goalDueOn,
                modules: enabledModules,
                description: data.description,
                profitable_threshold: data.profitableThreshold,
                watch_threshold: data.watchThreshold,
                verdict_from_batches: data.verdictFromBatches
                    ? Number(data.verdictFromBatches)
                    : null,
                calendar_steps: (data.calendarSteps ?? []).map((step) => ({
                    id: step.id,
                    day: step.day,
                    title: step.title,
                    subtitle: step.subtitle,
                    is_task: step.isTask,
                })),
                expense_categories: data.expenseCategories ?? [],
                sales_categories: data.salesCategories ?? [],
                unit_label: data.unitLabel,
                cycle_label: data.cycleLabel,
                weight_unit: data.weightUnit,
                recipe_summary: data.recipeSummary,
            };
        });
        form.put(projectUrl, {
            onError: (errors) => {
                console.error('Validation errors:', errors);
            },
        });
    };

    const isColorTaken = (colorValue: string) =>
        takenColors.includes(colorValue) && colorValue !== localSettings.graphColor;

    // Calendar step handlers
    const openCalendarModal = (step?: CalendarStep, index?: number) => {
        if (step) {
            setCalendarModalData({ day: step.day, title: step.title, subtitle: step.subtitle, isTask: step.isTask });
        } else {
            const nextDay = localSettings.calendarSteps.length > 0
                ? String(Math.max(...localSettings.calendarSteps.map(s => parseInt(s.day) || 0)) + 1)
                : '1';
            setCalendarModalData({ day: nextDay, title: '', subtitle: '', isTask: false });
        }
        setShowCalendarModal({ editing: step, index });
    };

    const saveCalendarStep = () => {
        if (!calendarModalData.day || !calendarModalData.title) return;
        const newStep: CalendarStep = {
            id: showCalendarModal?.editing?.id ?? generateId(),
            day: calendarModalData.day,
            title: calendarModalData.title,
            subtitle: calendarModalData.subtitle,
            isTask: calendarModalData.isTask,
        };
        setLocalSettings((prev) => {
            let newSteps: CalendarStep[];
            if (showCalendarModal?.index !== undefined) {
                newSteps = [...prev.calendarSteps];
                newSteps[showCalendarModal.index] = newStep;
            } else {
                newSteps = [...prev.calendarSteps, newStep];
            }
            return { ...prev, calendarSteps: newSteps };
        });
        form.setData('calendarSteps', localSettings.calendarSteps.map((s, i) =>
            showCalendarModal?.index !== undefined && i === showCalendarModal.index
                ? newStep
                : showCalendarModal?.editing
                    ? s.id === showCalendarModal.editing.id
                        ? newStep
                        : s
                    : s
        ));
        // Actually update form with new steps
        setTimeout(() => {
            const updatedSteps = showCalendarModal?.index !== undefined
                ? localSettings.calendarSteps.map((s, i) => i === showCalendarModal.index ? newStep : s)
                : [...localSettings.calendarSteps, newStep];
            form.setData('calendarSteps', updatedSteps);
        }, 0);
        setShowCalendarModal(null);
        setCalendarModalData({ day: '', title: '', subtitle: '', isTask: false });
    };

    const removeCalendarStep = (index: number) => {
        setLocalSettings((prev) => ({
            ...prev,
            calendarSteps: prev.calendarSteps.filter((_, i) => i !== index),
        }));
        form.setData('calendarSteps', localSettings.calendarSteps.filter((_, i) => i !== index));
    };

    // Expense category handlers
    const openExpenseCategoryModal = (editingId?: string) => {
        if (editingId) {
            const cat = localSettings.expenseCategories.find(c => c.id === editingId);
            setExpenseCategoryName(cat?.name ?? '');
        } else {
            setExpenseCategoryName('');
        }
        setShowExpenseCategoryModal(editingId ?? null);
    };

    const saveExpenseCategory = () => {
        if (!expenseCategoryName.trim()) return;
        setLocalSettings((prev) => {
            const newCat: CategoryItem = {
                id: showExpenseCategoryModal ?? generateId(),
                name: expenseCategoryName.trim(),
                count: 0,
            };
            let newCategories: CategoryItem[];
            if (showExpenseCategoryModal) {
                newCategories = prev.expenseCategories.map(c =>
                    c.id === showExpenseCategoryModal ? newCat : c
                );
            } else {
                newCategories = [...prev.expenseCategories, newCat];
            }
            return { ...prev, expenseCategories: newCategories };
        });
        setTimeout(() => {
            const updatedCats = showExpenseCategoryModal
                ? localSettings.expenseCategories.map(c => c.id === showExpenseCategoryModal ? { id: showExpenseCategoryModal, name: expenseCategoryName.trim(), count: 0 } : c)
                : [...localSettings.expenseCategories, { id: generateId(), name: expenseCategoryName.trim(), count: 0 }];
            form.setData('expenseCategories', updatedCats);
        }, 0);
        setShowExpenseCategoryModal(null);
        setExpenseCategoryName('');
    };

    const removeExpenseCategory = (id: string) => {
        setLocalSettings((prev) => ({
            ...prev,
            expenseCategories: prev.expenseCategories.filter(c => c.id !== id),
        }));
        form.setData('expenseCategories', localSettings.expenseCategories.filter(c => c.id !== id));
    };

    // Sales category handlers
    const openSalesCategoryModal = (editingId?: string) => {
        if (editingId) {
            const cat = localSettings.salesCategories.find(c => c.id === editingId);
            setSalesCategoryName(cat?.name ?? '');
        } else {
            setSalesCategoryName('');
        }
        setShowSalesCategoryModal(editingId ?? null);
    };

    const saveSalesCategory = () => {
        if (!salesCategoryName.trim()) return;
        setLocalSettings((prev) => {
            const newCat: CategoryItem = {
                id: showSalesCategoryModal ?? generateId(),
                name: salesCategoryName.trim(),
                count: 0,
            };
            let newCategories: CategoryItem[];
            if (showSalesCategoryModal) {
                newCategories = prev.salesCategories.map(c =>
                    c.id === showSalesCategoryModal ? newCat : c
                );
            } else {
                newCategories = [...prev.salesCategories, newCat];
            }
            return { ...prev, salesCategories: newCategories };
        });
        setTimeout(() => {
            const updatedCats = showSalesCategoryModal
                ? localSettings.salesCategories.map(c => c.id === showSalesCategoryModal ? { id: showSalesCategoryModal, name: salesCategoryName.trim(), count: 0 } : c)
                : [...localSettings.salesCategories, { id: generateId(), name: salesCategoryName.trim(), count: 0 }];
            form.setData('salesCategories', updatedCats);
        }, 0);
        setShowSalesCategoryModal(null);
        setSalesCategoryName('');
    };

    const removeSalesCategory = (id: string) => {
        setLocalSettings((prev) => ({
            ...prev,
            salesCategories: prev.salesCategories.filter(c => c.id !== id),
        }));
        form.setData('salesCategories', localSettings.salesCategories.filter(c => c.id !== id));
    };

    // Module toggle handler - uses correct module key mapping
    const toggleModule = (key: string, checked: boolean) => {
        const moduleKeyMap: Record<string, keyof SettingsState['modules']> = {
            'lots': 'lots',
            'stock': 'stock',
            'weight': 'weight',
            'animals': 'animals',
            'sales': 'sales',
        };
        const moduleKey = moduleKeyMap[key];
        if (!moduleKey) return;
        setLocalSettings((prev) => ({
            ...prev,
            modules: { ...prev.modules, [moduleKey]: checked },
        }));
        form.setData('modules', { ...localSettings.modules, [moduleKey]: checked });
    };

    const handleDangerAction = (action: 'export' | 'archive' | 'delete') => {
        switch (action) {
            case 'export':
                // TODO: Implement export - for now just alert
                alert('Export à implémenter');
                break;
            case 'archive':
                if (confirm('Archiver ce projet ? Il disparaîtra des écrans mais l\'historique restera consultable.')) {
                    form.put(`${projectUrl}/archive`, {
                        onSuccess: () => {
                            // Page will redirect to dashboard via flash message
                        },
                        onError: (errors) => {
                            console.error('Archive error:', errors);
                        },
                    });
                }
                break;
            case 'delete':
                if (confirm('Supprimer définitivement ce projet ? Cette action est irréversible.')) {
                    form.delete(projectUrl, {
                        onSuccess: () => {
                            // Page will redirect to dashboard via flash message
                        },
                        onError: (errors) => {
                            console.error('Delete error:', errors);
                        },
                    });
                }
                break;
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5" style={{ minWidth: 0 }}>
            {/* Identité du projet */}
            <section aria-labelledby="r-id" className="rounded-2xl border border-border bg-surface shadow-[var(--shadow)] p-5 gap-4 flex flex-col">
                <h2 id="r-id" className="m-0 text-[17px] font-semibold tracking-[-0.02em]">
                    Identité du projet
                </h2>
                <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="r-name" className="text-[13px] font-semibold">
                            Nom
                        </Label>
                        <Input
                            id="r-name"
                            value={localSettings.name}
                            onChange={(e) => updateSetting('name', e.target.value)}
                            className="h-11 text-[14.5px] font-semibold"
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="r-start" className="text-[13px] font-semibold">
                            Date de début
                        </Label>
                        <DateInput
                            id="r-start"
                            value={localSettings.startedOn}
                            onChange={(e) => updateSetting('startedOn', e.target.value)}
                            className="h-11"
                        />
                    </div>
                </div>
                <div className="flex flex-col gap-2">
                    <span id="r-col" className="text-[13px] font-semibold">
                        Couleur dans les graphiques
                    </span>
                    <div role="radiogroup" aria-labelledby="r-col" className="flex flex-wrap gap-2">
                        {PROJECT_COLORS.map((color) => (
                            <button
                                key={color.value}
                                type="button"
                                role="radio"
                                aria-checked={localSettings.graphColor === color.value}
                                aria-label={isColorTaken(color.value)
                                    ? `${color.label}, prise`
                                    : color.label}
                                disabled={isColorTaken(color.value)}
                                onClick={() => !isColorTaken(color.value) && updateSetting('graphColor', color.value)}
                                className={cn(
                                    'flex size-10 items-center justify-center rounded-[11px] transition-all',
                                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                                    localSettings.graphColor === color.value
                                        ? 'ring-2 ring-primary'
                                        : isColorTaken(color.value)
                                        ? 'border border-border opacity-40 cursor-not-allowed'
                                        : 'border border-border hover:border-primary/50',
                                )}
                                style={{
                                    boxShadow: localSettings.graphColor === color.value
                                        ? 'inset 0 0 0 2px var(--primary)'
                                        : undefined,
                                }}
                            >
                                <span
                                    className="size-6 rounded-[7px]"
                                    style={{ background: color.bg }}
                                />
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-bg p-3">
                    <span className="flex-1 min-w-[260px] flex flex-col gap-1">
                        <span className="text-[14px] font-semibold">
                            Modèle : {project.templateLabel}
                        </span>
                        <span className="text-[12.5px] text-muted">
                            Changer de modèle garde tout l\'historique ; seuls les écrans et modules proposés changent.
                        </span>
                    </span>
                    <Button variant="outline" size="sm" className="h-9" onClick={() => alert('Changement de modèle à implémenter')}>
                        Changer
                    </Button>
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="r-desc" className="text-[13px] font-semibold">
                        Description
                    </Label>
                    <textarea
                        id="r-desc"
                        rows={2}
                        value={localSettings.description}
                        onChange={(e) => updateSetting('description', e.target.value)}
                        className="border-border bg-bg text-text placeholder:text-muted rounded-xl border p-3 text-[14px] resize-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                    >
                        Poulets de chair vendus vivants, au marché et à un restaurant. Bandes de 45 jours, poulailler de 100 places.
                    </textarea>
                </div>
            </section>

            {/* Quand dire que ça marche ? */}
            <section aria-labelledby="r-verdict" className="rounded-2xl border border-border bg-surface shadow-[var(--shadow)] p-5 gap-3.5 flex flex-col">
                <div className="flex flex-col gap-1">
                    <h2 id="r-verdict" className="m-0 text-[17px] font-semibold tracking-[-0.02em]">
                        Quand dire que ça marche ?
                    </h2>
                    <span className="text-[13.5px] leading-relaxed text-muted">
                        Les badges « Rentable », « À surveiller »… sont calculés avec ces seuils. Ajustez-les à votre réalité, l\'effet est immédiat.
                    </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-t border-border">
                    <span className="flex flex-col gap-1">
                        <span className="text-[14px] font-semibold">Rentable si la marge par bande atteint</span>
                        <span className="text-[12.5px] text-muted">En dessous, la bande est « à surveiller ».</span>
                    </span>
                    <NumberStepper
                        value={localSettings.profitableThreshold}
                        onChange={(v) => updateSetting('profitableThreshold', v)}
                        min={0}
                        step={10000}
                        label="Seuil rentable"
                        className="flex items-center gap-2"
                    />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-t border-border">
                    <span className="flex flex-col gap-1">
                        <span className="text-[14px] font-semibold">À surveiller si les pertes dépassent</span>
                        <span className="text-[12.5px] text-muted">Même rentable, une bande qui perd trop d\'animaux est signalée.</span>
                    </span>
                    <NumberStepper
                        value={localSettings.watchThreshold}
                        onChange={(v) => updateSetting('watchThreshold', v)}
                        min={0}
                        max={100}
                        step={1}
                        label="Seuil pertes"
                        className="flex items-center gap-2"
                    />
                    <span className="text-[15px] font-medium font-mono text-text2">%</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-t border-border">
                    <span className="flex flex-col gap-1">
                        <span className="text-[14px] font-semibold">Juger le projet à partir de</span>
                        <span className="text-[12.5px] text-muted">Avant, il reste « En démarrage » : pas de verdict trop tôt.</span>
                    </span>
                    <div role="radiogroup" aria-label="Juger le projet à partir de" className="flex gap-1 rounded-xl bg-surface2 p-1">
                        {VERDICT_THRESHOLDS.map((threshold) => (
                            <button
                                key={threshold.value}
                                type="button"
                                role="radio"
                                aria-checked={localSettings.verdictFromBatches === threshold.value}
                                onClick={() => updateSetting('verdictFromBatches', threshold.value)}
                                className={cn(
                                    'flex h-8 items-center justify-center rounded-lg px-3 text-[13px] font-semibold transition-all',
                                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                                    localSettings.verdictFromBatches === threshold.value
                                        ? 'bg-surface text-text shadow-[var(--shadow)]'
                                        : 'text-muted hover:text-text',
                                )}
                            >
                                {threshold.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Preview avec ces seuils */}
                <div className="rounded-xl border border-border bg-bg p-3.5 flex flex-col gap-2">
                    <span className="font-mono text-[11.5px] text-primary-text">// avec ces seuils</span>

                    <div className="flex items-center gap-3 text-[13.5px]">
                        <span className="w-[70px] font-semibold">Bande 1</span>
                        <span className="flex-1 font-mono text-[12px] text-muted">marge 173 000 · pertes 18 %</span>
                        <span className="flex-none rounded-full bg-warn-soft text-warn px-2.5 py-1 text-[12px] font-semibold">
                            À surveiller
                        </span>
                    </div>

                    <div className="flex items-center gap-3 text-[13.5px]">
                        <span className="w-[70px] font-semibold">Bande 2</span>
                        <span className="flex-1 font-mono text-[12px] text-muted">marge 299 000 · pertes 10 %</span>
                        <span className="flex-none rounded-full bg-warn-soft text-warn px-2.5 py-1 text-[12px] font-semibold">
                            À surveiller
                        </span>
                    </div>

                    <div className="flex items-center gap-3 text-[13.5px]">
                        <span className="w-[70px] font-semibold">Bande 3</span>
                        <span className="flex-1 font-mono text-[12px] text-muted">marge 374 000 · pertes 7 %</span>
                        <span className="flex-none rounded-full bg-pos-soft text-pos px-2.5 py-1 text-[12px] font-semibold">
                            Rentable
                        </span>
                    </div>

                    <div className="flex items-center gap-3 pt-2 border-t border-border text-[13.5px]">
                        <span className="flex-1 font-semibold">Le projet</span>
                        <span className="text-[12.5px] text-muted">d\'après les 2 dernières bandes</span>
                        <span className="flex-none rounded-full bg-pos-soft text-pos px-2.5 py-1 text-[12px] font-semibold">
                            Rentable
                        </span>
                    </div>
                </div>
            </section>

            {/* Calendrier type */}
            <section aria-labelledby="r-cal" className="rounded-2xl border border-border bg-surface shadow-[var(--shadow)] p-5 flex flex-col gap-1">
                <div className="flex flex-wrap justify-between items-baseline gap-2.5 pb-2">
                    <div className="flex flex-col gap-1">
                        <h2 id="r-cal" className="m-0 text-[17px] font-semibold tracking-[-0.02em]">
                            Calendrier type d\'une bande
                        </h2>
                        <span className="text-[13px] text-muted">
                            Recopié à chaque nouvelle bande. Les étapes cochées deviennent des tâches « auto ».
                        </span>
                    </div>
                    <span className="font-mono text-[12px] text-muted">
                        {localSettings.calendarSteps.filter((s) => s.isTask).length} tâches auto sur {localSettings.calendarSteps.length}
                    </span>
                </div>

                {localSettings.calendarSteps.map((step, index) => (
                    <div
                        key={step.id}
                        className="flex items-center gap-3.5 py-2.5 border-t border-border"
                    >
                        <span className="flex-none w-11 h-7 rounded-lg bg-surface2 grid place-items-center font-mono text-[12.5px]">
                            {step.day}
                        </span>
                        <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                            <span className="text-[14px] font-semibold">{step.title}</span>
                            <span className="text-[12.5px] text-muted">{step.subtitle}</span>
                        </span>
                        <span className="text-[12.5px] text-muted">tâche</span>
                        <Switch
                            checked={step.isTask}
                            onCheckedChange={(checked) => {
                                setLocalSettings((prev) => ({
                                    ...prev,
                                    calendarSteps: prev.calendarSteps.map((s, i) =>
                                        i === index ? { ...s, isTask: checked } : s
                                    ),
                                }));
                                // Update form for submission
                                const newSteps = [...localSettings.calendarSteps];
                                newSteps[index] = { ...newSteps[index], isTask: checked };
                                form.setData('calendarSteps', newSteps);
                            }}
                            aria-label={`Créer une tâche : ${step.title}`}
                        />
                        <button
                            type="button"
                            onClick={() => openCalendarModal(step, index)}
                            className="flex size-7 items-center justify-center rounded-lg text-muted hover:text-text hover:bg-surface2"
                            aria-label={`Modifier ${step.title}`}
                        >
                            <Calendar className="size-4" />
                        </button>
                    </div>
                ))}

                <Button
                    variant="ghost"
                    className="mt-1.5 h-10 rounded-xl border-2 border-dashed border-c3 text-primary-text font-semibold"
                    type="button"
                    onClick={() => openCalendarModal()}
                >
                    + Ajouter une étape
                </Button>
            </section>

            {/* Modules */}
            <section aria-labelledby="r-mod" className="rounded-2xl border border-border bg-surface shadow-[var(--shadow)] p-5 flex flex-col gap-1">
                <div className="flex justify-between items-baseline gap-2.5 pb-1.5">
                    <h2 id="r-mod" className="m-0 text-[16px] font-semibold tracking-[-0.02em]">
                        Modules
                    </h2>
                    <span className="font-mono text-[12px] text-muted">
                        {Object.values(localSettings.modules).filter(Boolean).length} actif{Object.values(localSettings.modules).filter(Boolean).length > 1 ? 's' : ''}
                    </span>
                </div>

                {[
                    { key: 'lots', label: 'Lots / bandes', description: 'Début, fin, effectif et marge de chaque bande' },
                    { key: 'stock', label: 'Ressources et stock', description: 'Achats mis en stock, coût ajouté à l\'usage' },
                    { key: 'weight', label: 'Recette type et simulateur', description: 'Planifier la bande suivante' },
                    { key: 'animals', label: 'Rappels de soins', description: 'Tâches auto depuis le calendrier type' },
                    { key: 'sales', label: 'Temps passé', description: 'Chrono et Ar par heure' },
                    { key: 'animals_continuous', label: 'Effectif continu', description: 'Pour un troupeau sans début ni fin' },
                    { key: 'sales_margin', label: 'Produits et marge', description: 'Pour la revente' },
                ].map((module) => {
                    let isEnabled = false;
                    switch (module.key) {
                        case 'lots':
                            isEnabled = localSettings.modules.lots;
                            break;
                        case 'stock':
                            isEnabled = localSettings.modules.stock;
                            break;
                        case 'weight':
                            isEnabled = localSettings.modules.weight;
                            break;
                        case 'animals':
                            isEnabled = localSettings.modules.animals;
                            break;
                        case 'sales':
                            isEnabled = localSettings.modules.sales;
                            break;
                        case 'animals_continuous':
                            isEnabled = false; // Not in current modules
                            break;
                        case 'sales_margin':
                            isEnabled = false; // Not in current modules
                            break;
                    }

                    return (
                        <div
                            key={module.key}
                            className="flex items-center gap-3 py-2.5 border-t border-border"
                        >
                            <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                                <span className="text-[14px] font-semibold">{module.label}</span>
                                <span className="text-[12px] text-muted">{module.description}</span>
                            </span>
                            <Switch
                                checked={isEnabled}
                                onCheckedChange={(checked) => {
                                    setLocalSettings((prev) => {
                                        const newModules = { ...prev.modules };
                                        switch (module.key) {
                                            case 'lots':
                                                newModules.lots = checked;
                                                break;
                                            case 'stock':
                                                newModules.stock = checked;
                                                break;
                                            case 'weight':
                                                newModules.weight = checked;
                                                break;
                                            case 'animals':
                                                newModules.animals = checked;
                                                break;
                                            case 'sales':
                                                newModules.sales = checked;
                                                break;
                                        }
                                        return { ...prev, modules: newModules };
                                    });
                                    // Update form for submission
                                    form.setData('modules', { ...localSettings.modules, [module.key]: checked });
                                }}
                                aria-label={module.label}
                            />
                        </div>
                    );
                })}
            </section>

            {/* Catégories */}
            <section aria-labelledby="r-cat" className="rounded-2xl border border-border bg-surface shadow-[var(--shadow)] p-5 flex flex-col gap-3.5">
                <h2 id="r-cat" className="m-0 text-[16px] font-semibold tracking-[-0.02em]">
                    Catégories
                </h2>

                <div className="flex flex-col gap-2">
                    <span className="font-mono text-[11.5px] text-muted">// dépenses</span>
                    <div className="flex flex-wrap gap-2">
                        {localSettings.expenseCategories.map((cat: CategoryItem) => (
                            <span
                                key={cat.id}
                                className="flex items-center gap-1.5 h-7 rounded-lg border border-border px-2 text-[13px]"
                            >
                                <span>{cat.name}</span>
                                <span className="font-mono text-[11px] text-muted">{cat.count}</span>
                                <button
                                    type="button"
                                    onClick={() => removeExpenseCategory(cat.id)}
                                    aria-label={`Retirer ${cat.name}`}
                                    className="flex size-4 items-center justify-center rounded-[5px] text-muted hover:text-text hover:bg-surface2"
                                >
                                    <X className="size-3.5" />
                                </button>
                            </span>
                        ))}
                        <Button variant="ghost" size="sm" className="h-7 border-dashed border-c3 text-primary-text font-semibold" onClick={() => openExpenseCategoryModal()}>
                            + Ajouter
                        </Button>
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <span className="font-mono text-[11.5px] text-muted">// ventes</span>
                    <div className="flex flex-wrap gap-2">
                        {localSettings.salesCategories.map((cat: CategoryItem) => (
                            <span
                                key={cat.id}
                                className="flex items-center gap-1.5 h-7 rounded-lg border border-border px-2 text-[13px]"
                            >
                                <span>{cat.name}</span>
                                <span className="font-mono text-[11px] text-muted">{cat.count}</span>
                                <button
                                    type="button"
                                    onClick={() => removeSalesCategory(cat.id)}
                                    aria-label={`Retirer ${cat.name}`}
                                    className="flex size-4 items-center justify-center rounded-[5px] text-muted hover:text-text hover:bg-surface2"
                                >
                                    <X className="size-3.5" />
                                </button>
                            </span>
                        ))}
                        <Button variant="ghost" size="sm" className="h-7 border-dashed border-c3 text-primary-text font-semibold" onClick={() => openSalesCategoryModal()}>
                            + Ajouter
                        </Button>
                    </div>
                </div>

                <span className="text-[12px] text-muted">
                    Le chiffre indique combien de flux utilisent la catégorie. Retirer une catégorie la cache des choix, sans toucher aux flux passés.
                </span>
            </section>

            {/* Unités et recette */}
            <section aria-labelledby="r-unit" className="rounded-2xl border border-border bg-surface shadow-[var(--shadow)] p-5 flex flex-col gap-1">
                <h2 id="r-unit" className="m-0 mb-1.5 text-[16px] font-semibold tracking-[-0.02em]">
                    Unités et recette
                </h2>
                <div className="flex justify-between gap-2.5 py-2.5 border-t border-border text-[13.5px]">
                    <span className="text-muted">On compte des</span>
                    <span className="font-semibold">{localSettings.unitLabel}</span>
                </div>
                <div className="flex justify-between gap-2.5 py-2.5 border-t border-border text-[13.5px]">
                    <span className="text-muted">Un cycle s\'appelle</span>
                    <span className="font-semibold">{localSettings.cycleLabel}</span>
                </div>
                <div className="flex justify-between gap-2.5 py-2.5 border-t border-border text-[13.5px]">
                    <span className="text-muted">Pesées en</span>
                    <span className="font-semibold">{localSettings.weightUnit}</span>
                </div>
                <div className="flex justify-between gap-2.5 py-2.5 border-t border-border text-[13.5px]">
                    <span className="text-muted">Recette type</span>
                    <span className="font-semibold">{localSettings.recipeSummary}</span>
                </div>
                <a
                    href="#"
                    className="pt-2 text-[13.5px] font-semibold text-primary-text hover:underline"
                >
                    Modifier la recette dans Planifier →
                </a>
            </section>

            {/* Zone sensible */}
            <section aria-labelledby="r-danger" className="rounded-2xl border border-neg bg-surface p-5 flex flex-col gap-2.5">
                <h2 id="r-danger" className="m-0 text-[16px] font-semibold tracking-[-0.02em] text-neg">
                    Zone sensible
                </h2>
                <Button variant="outline" className="h-10" onClick={() => handleDangerAction('export')}>
                    Exporter le projet (Excel)
                </Button>
                <Button variant="outline" className="h-10" onClick={() => handleDangerAction('archive')}>
                    Archiver le projet
                </Button>
                <Button variant="destructive" className="h-10 border-neg text-neg hover:bg-neg-soft" onClick={() => handleDangerAction('delete')}>
                    Supprimer le projet
                </Button>
                <span className="text-[12.5px] leading-relaxed text-muted">
                    Supprimer efface 4 bandes et 312 flux. Préférez archiver : le projet disparaît des écrans mais son historique reste consultable.
                </span>
            </section>

            {/* Enregistrer */}
            <div className="flex justify-end pt-4 border-t border-border">
                <Button type="submit" className="h-11 px-6" disabled={form.processing}>
                    {form.processing ? 'Enregistrement…' : 'Enregistrer les modifications'}
                </Button>
            </div>

            {/* Calendar step modal */}
            <Dialog open={showCalendarModal !== null} onOpenChange={() => setShowCalendarModal(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {showCalendarModal?.editing ? 'Modifier l\'étape' : 'Ajouter une étape'}
                        </DialogTitle>
                        <DialogDescription>
                            Jour, titre et sous-titre. Cocher « tâche » crée une tâche auto à chaque nouvelle bande.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-4 px-5 py-4">
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="cal-day">Jour</Label>
                            <Input
                                id="cal-day"
                                type="number"
                                min={1}
                                max={365}
                                value={calendarModalData.day}
                                onChange={(e) => setCalendarModalData((prev) => ({ ...prev, day: e.target.value }))}
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="cal-title">Titre</Label>
                            <Input
                                id="cal-title"
                                value={calendarModalData.title}
                                onChange={(e) => setCalendarModalData((prev) => ({ ...prev, title: e.target.value }))}
                                placeholder="ex. Arrivée des poussins"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="cal-subtitle">Sous-titre</Label>
                            <Input
                                id="cal-subtitle"
                                value={calendarModalData.subtitle}
                                onChange={(e) => setCalendarModalData((prev) => ({ ...prev, subtitle: e.target.value }))}
                                placeholder="ex. Livraison au poulailler"
                            />
                        </div>
                        <label className="flex items-center gap-2.5 text-sm">
                            <Switch
                                checked={calendarModalData.isTask}
                                onCheckedChange={(checked) => setCalendarModalData((prev) => ({ ...prev, isTask: checked }))}
                            />
                            Tâche auto
                        </label>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowCalendarModal(null)}>
                            Annuler
                        </Button>
                        <Button onClick={saveCalendarStep}>
                            {showCalendarModal?.editing ? 'Enregistrer' : 'Ajouter'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Expense category modal */}
            <Dialog open={showExpenseCategoryModal !== null} onOpenChange={() => setShowExpenseCategoryModal(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {showExpenseCategoryModal ? 'Modifier la catégorie' : 'Ajouter une catégorie de dépenses'}
                        </DialogTitle>
                        <DialogDescription>
                            Nom de la catégorie pour classer vos dépenses.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-4 px-5 py-4">
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="expense-cat-name">Nom</Label>
                            <Input
                                id="expense-cat-name"
                                value={expenseCategoryName}
                                onChange={(e) => setExpenseCategoryName(e.target.value)}
                                placeholder="ex. Alimentation"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setShowExpenseCategoryModal(null); setExpenseCategoryName(''); }}>
                            Annuler
                        </Button>
                        <Button onClick={saveExpenseCategory}>
                            {showExpenseCategoryModal ? 'Enregistrer' : 'Ajouter'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Sales category modal */}
            <Dialog open={showSalesCategoryModal !== null} onOpenChange={() => setShowSalesCategoryModal(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {showSalesCategoryModal ? 'Modifier la catégorie' : 'Ajouter une catégorie de ventes'}
                        </DialogTitle>
                        <DialogDescription>
                            Nom de la catégorie pour classer vos ventes.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-4 px-5 py-4">
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="sales-cat-name">Nom</Label>
                            <Input
                                id="sales-cat-name"
                                value={salesCategoryName}
                                onChange={(e) => setSalesCategoryName(e.target.value)}
                                placeholder="ex. Vente directe"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setShowSalesCategoryModal(null); setSalesCategoryName(''); }}>
                            Annuler
                        </Button>
                        <Button onClick={saveSalesCategory}>
                            {showSalesCategoryModal ? 'Enregistrer' : 'Ajouter'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </form>
    );
}

export { ProjectSettingsContent };