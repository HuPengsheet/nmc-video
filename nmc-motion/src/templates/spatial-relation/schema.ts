import { z } from 'zod';

export const spatialRelationSchema = z.object({
  headline: z.string().min(1),
  coreLabel: z.string().min(1).max(5),
  zones: z
    .array(
      z.object({
        title: z.string().min(1).max(5),
        ring: z.number().int().min(1).max(3),
        angleDeg: z.number(),
        distanceLabel: z.string().min(1).max(5),
      }),
    )
    .min(3)
    .max(5),
});

export type SpatialRelationProps = z.infer<typeof spatialRelationSchema>;

export const spatialRelationDefaults: SpatialRelationProps = {
  headline: '空间布局\n近场优先',
  coreLabel: '核心场域',
  zones: [
    { title: '直连区', ring: 1, angleDeg: -35, distanceLabel: 'R1' },
    { title: '缓冲带', ring: 2, angleDeg: 38, distanceLabel: 'R2' },
    { title: '协同区', ring: 2, angleDeg: 155, distanceLabel: 'R2' },
    { title: '外延域', ring: 3, angleDeg: -145, distanceLabel: 'R3' },
  ],
};
