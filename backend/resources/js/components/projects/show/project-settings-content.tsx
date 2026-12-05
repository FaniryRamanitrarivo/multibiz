import * as React from 'react';
import { Minus, Plus, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DateInput } from '@/components/ui/date-input';
import { Switch } from '@/components/ui/switch';
import { NumberStepper } from '@/components/ui/number-stepper';
import { cn } from '@/lib/utils';
import type { ProjectShowData } from '@/components/projects/show/project-show.types';

type ProjectSettingsContentProps = {
    project: ProjectShowData;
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

function ProjectSettingsContent({ project, takenColors }: ProjectSettingsContentProps) {
    const [settings, setSettings] = React.useState<SettingsState>({
        name: project.name,
        startedOn: project.startedOn,
        graphColor: project.color.replace('var(--', '').replace(')', ''),
        projectTemplate: project.template,
        description: project.description ?? '',
        profitableThreshold: 250000,
        watchThreshold: 8,
        verdictFromBatches: '2',
        calendarSteps: [
            { id: '1', day: 'J1', title: 'Vitamines et sucre dans l\'eau', subtitle: 'Vitamines · 1 sachet', isTask: true },
            { id: '2', day: 'J7', title: 'Vaccin Newcastle', subtitle: 'Vaccin Newcastle · 1 flacon', isTask: true },
            { id: '3', day: 'J14', title: 'Passage en provende croissance', subtitle: 'Provende croissance · 4 sacs prévus', isTask: true },
            { id: '4', day: 'J21', title: 'Vaccin Gumboro', subtitle: 'Vaccin Gumboro · 1 flacon', isTask: true },
            { id: '5', day: 'J27', title: 'Pesée de contrôle', subtitle: 'objectif 1,3 kg', isTask: true },
            { id: '6', day: 'J35', title: 'Passage en provende finition', subtitle: 'Provende finition · 3 sacs prévus', isTask: true },
            { id: '7', day: 'J45', title: 'Vente', subtitle: 'rappel 3 jours avant pour prévenir les clients', isTask: true },
        ],
        modules: {
            lots: project.modules.includes('lots'),
            animals: project.modules.includes('animals'),
            weight: project.modules.includes('weight'),
            sales: project.modules.includes('sales'),
            stock: project.modules.includes('stock'),
        },
        expenseCategories: [
            { id: '1', name: 'Aliment', count: 64 },
            { id: '2', name: 'Soins', count: 22 },
            { id: '3', name: 'Poussins', count: 4 },
            { id: '4', name: 'Litière', count: 8 },
            { id: '5', name: 'Transport', count: 11 },
            { id: '6', name: 'Électricité', count: 7 },
        ],
        salesCategories: [
            { id: '7', name: 'Poulets vifs', count: 9 },
            { id: '8', name: 'Poulets abattus', count: 3 },
            { id: '9', name: 'Fientes', count: 2 },
        ],
        unitLabel: 'poulets',
        cycleLabel: 'bande · 45 jours',
        weightUnit: 'kg, moyenne de 10 sujets',
        recipeSummary: '80 poussins · 9 lignes · ≈ 500 000 Ar',
    });

    const updateSetting = <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
        setSettings((prev) => ({ ...prev, [key]: value }));
    };

    const isColorTaken = (colorValue: string) =>
        takenColors.includes(colorValue) && colorValue !== settings.graphColor;

    return (
        <div className="flex flex-col gap-5" style={{ minWidth: 0 }}>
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
                            value={settings.name}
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
                            value={settings.startedOn}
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
                                aria-checked={settings.graphColor === color.value}
                                aria-label={isColorTaken(color.value)
                                    ? `${color.label}, prise`
                                    : color.label}
                                disabled={isColorTaken(color.value)}
                                onClick={() => !isColorTaken(color.value) && updateSetting('graphColor', color.value)}
                                className={cn(
                                    'flex size-10 items-center justify-center rounded-[11px] transition-all',
                                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                                    settings.graphColor === color.value
                                        ? 'ring-2 ring-primary'
                                        : isColorTaken(color.value)
                                        ? 'border border-border opacity-40 cursor-not-allowed'
                                        : 'border border-border hover:border-primary/50',
                                )}
                                style={{
                                    boxShadow: settings.graphColor === color.value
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
                    <Button variant="outline" size="sm" className="h-9">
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
                        value={settings.description}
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
                        value={settings.profitableThreshold}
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
                        value={settings.watchThreshold}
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
                                aria-checked={settings.verdictFromBatches === threshold.value}
                                onClick={() => updateSetting('verdictFromBatches', threshold.value)}
                                className={cn(
                                    'flex h-8 items-center justify-center rounded-lg px-3 text-[13px] font-semibold transition-all',
                                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                                    settings.verdictFromBatches === threshold.value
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
                        {settings.calendarSteps.filter((s) => s.isTask).length} tâches auto sur {settings.calendarSteps.length}
                    </span>
                </div>

                {settings.calendarSteps.map((step, index) => (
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
                                setSettings((prev) => ({
                                    ...prev,
                                    calendarSteps: prev.calendarSteps.map((s, i) =>
                                        i === index ? { ...s, isTask: checked } : s
                                    ),
                                }));
                            }}
                            aria-label={`Créer une tâche : ${step.title}`}
                        />
                    </div>
                ))}

                <Button
                    variant="ghost"
                    className="mt-1.5 h-10 rounded-xl border-2 border-dashed border-c3 text-primary-text font-semibold"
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
                        {Object.values(settings.modules).filter(Boolean).length} actif{Object.values(settings.modules).filter(Boolean).length > 1 ? 's' : ''}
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
                            isEnabled = settings.modules.lots;
                            break;
                        case 'stock':
                            isEnabled = settings.modules.stock;
                            break;
                        case 'weight':
                            isEnabled = settings.modules.weight;
                            break;
                        case 'animals':
                            isEnabled = settings.modules.animals;
                            break;
                        case 'sales':
                            isEnabled = settings.modules.sales;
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
                                    setSettings((prev) => {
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
                        {settings.expenseCategories.map((cat) => (
                            <span
                                key={cat.id}
                                className="flex items-center gap-1.5 h-7 rounded-lg border border-border px-2 text-[13px]"
                            >
                                <span>{cat.name}</span>
                                <span className="font-mono text-[11px] text-muted">{cat.count}</span>
                                <button
                                    type="button"
                                    aria-label={`Retirer ${cat.name}`}
                                    className="flex size-4 items-center justify-center rounded-[5px] text-muted hover:text-text hover:bg-surface2"
                                >
                                    <X className="size-3.5" />
                                </button>
                            </span>
                        ))}
                        <Button variant="ghost" size="sm" className="h-7 border-dashed border-c3 text-primary-text font-semibold">
                            + Ajouter
                        </Button>
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <span className="font-mono text-[11.5px] text-muted">// ventes</span>
                    <div className="flex flex-wrap gap-2">
                        {settings.salesCategories.map((cat) => (
                            <span
                                key={cat.id}
                                className="flex items-center gap-1.5 h-7 rounded-lg border border-border px-2 text-[13px]"
                            >
                                <span>{cat.name}</span>
                                <span className="font-mono text-[11px] text-muted">{cat.count}</span>
                                <button
                                    type="button"
                                    aria-label={`Retirer ${cat.name}`}
                                    className="flex size-4 items-center justify-center rounded-[5px] text-muted hover:text-text hover:bg-surface2"
                                >
                                    <X className="size-3.5" />
                                </button>
                            </span>
                        ))}
                        <Button variant="ghost" size="sm" className="h-7 border-dashed border-c3 text-primary-text font-semibold">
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
                    <span className="font-semibold">{settings.unitLabel}</span>
                </div>
                <div className="flex justify-between gap-2.5 py-2.5 border-t border-border text-[13.5px]">
                    <span className="text-muted">Un cycle s\'appelle</span>
                    <span className="font-semibold">{settings.cycleLabel}</span>
                </div>
                <div className="flex justify-between gap-2.5 py-2.5 border-t border-border text-[13.5px]">
                    <span className="text-muted">Pesées en</span>
                    <span className="font-semibold">{settings.weightUnit}</span>
                </div>
                <div className="flex justify-between gap-2.5 py-2.5 border-t border-border text-[13.5px]">
                    <span className="text-muted">Recette type</span>
                    <span className="font-semibold">{settings.recipeSummary}</span>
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
                <Button variant="outline" className="h-10">
                    Exporter le projet (Excel)
                </Button>
                <Button variant="outline" className="h-10">
                    Archiver le projet
                </Button>
                <Button variant="destructive" className="h-10 border-neg text-neg hover:bg-neg-soft">
                    Supprimer le projet
                </Button>
                <span className="text-[12.5px] leading-relaxed text-muted">
                    Supprimer efface 4 bandes et 312 flux. Préférez archiver : le projet disparaît des écrans mais son historique reste consultable.
                </span>
            </section>
        </div>
    );
}

export { ProjectSettingsContent };