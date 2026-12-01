import type {
    TrajectoryDomain,
    TrajectorySaleTag,
    TrajectoryXTick,
    TrajectoryYTick,
} from '@/components/charts/trajectory-chart';

type DemoGoal = {
    badgeLabel: string;
    badgeTone: 'pos' | 'primary';
    progress: number;
    progressColor: string;
    left: string;
    right?: string;
};

type ProjectOverviewDemoData = {
    cumulativeResult: number;
    soldBatches: number;
    recoveredCapitalPercent: number;
    hoursSpent: number;
    currentHeadcount: number;
    currentBatchLabel: string;
    goals: DemoGoal[];
    trajectory: {
        domain: TrajectoryDomain;
        realPoints: [number, number][];
        projectionPoints: [number, number][];
        yTicks: TrajectoryYTick[];
        xTicks: TrajectoryXTick[];
        saleTags: TrajectorySaleTag[];
    };
};

export const projectOverviewDemoData: ProjectOverviewDemoData = {
    cumulativeResult: 476_000,
    soldBatches: 3,
    recoveredCapitalPercent: 73,
    hoursSpent: 124,
    currentHeadcount: 77,
    currentBatchLabel: 'Bande 4 · J21',
    goals: [
        {
            badgeLabel: 'En avance',
            badgeTone: 'pos',
            progress: 73,
            progressColor: 'var(--pos)',
            left: '73 % · avant le 31 déc.',
            right: 'prévu le 3 nov.',
        },
        {
            badgeLabel: 'En bonne voie',
            badgeTone: 'primary',
            progress: 80,
            progressColor: 'var(--chart)',
            left: 'Bande 4 : 4 % à J21',
            right: 'vérifié à la vente',
        },
    ],
    trajectory: {
        domain: { x0: 0, x1: 250, y0: -1000, y1: 900 },
        realPoints: [
            [1, -650],
            [30, -900],
            [55, -477],
            [91, -777],
            [111, -178],
            [152, -468],
            [174, 196],
            [213, -54],
            [223, -174],
        ],
        projectionPoints: [
            [223, -174],
            [247, -304],
            [249, 774],
        ],
        yTicks: [
            { value: -800, label: '−800 k' },
            { value: -400, label: '−400 k' },
            { value: 0, label: '0' },
            { value: 400, label: '+400 k' },
            { value: 800, label: '+800 k' },
        ],
        xTicks: [
            { x: 0, label: 'mars' },
            { x: 31, label: 'avr.' },
            { x: 61, label: 'mai' },
            { x: 92, label: 'juin' },
            { x: 122, label: 'juil.' },
            { x: 153, label: 'août' },
            { x: 184, label: 'sept.' },
            { x: 214, label: 'oct.' },
            { x: 245, label: 'nov.' },
        ],
        saleTags: [
            { x: 55, y: -477, label: 'B1 vendue' },
            { x: 111, y: -178, label: 'B2 vendue' },
            { x: 174, y: 196, label: 'B3 vendue' },
        ],
    },
};
