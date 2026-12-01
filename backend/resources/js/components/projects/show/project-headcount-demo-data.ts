export type ProjectHeadcountEvent = {
    id: string;
    day: number;
    dateLabel: string;
    qty: number;
    kind: 'death' | 'sale';
    description: string;
};

export const projectHeadcountDemoData: {
    startingCount: number;
    currentDay: number;
    plannedSaleDay: number;
    events: ProjectHeadcountEvent[];
} = {
    startingCount: 80,
    currentDay: 21,
    plannedSaleDay: 45,
    events: [
        {
            id: 'loss-day-2',
            day: 2,
            dateLabel: 'J2',
            qty: 1,
            kind: 'death',
            description: 'Perte constatée',
        },
        {
            id: 'loss-day-11',
            day: 11,
            dateLabel: 'J11',
            qty: 1,
            kind: 'death',
            description: 'Perte constatée',
        },
        {
            id: 'loss-day-21',
            day: 21,
            dateLabel: 'J21',
            qty: 1,
            kind: 'death',
            description: 'Perte constatée',
        },
    ],
};
