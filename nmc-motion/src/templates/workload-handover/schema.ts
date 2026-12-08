import {z} from 'zod';

const label = (max: number) => z.string().trim().min(1).max(max);
export const workloadHandoverSchema = z.object({
  holdFrames: z.number().int().min(0).max(120).optional(),
  inputTime: label(10),
  inputLabel: label(10),
  recordTime: label(8),
  editTime: label(8),
  warning: label(9),
  oldTime: label(8),
  headline: label(12),
  automationLabel: label(12),
  tasks: z
    .array(
      z.object({
        title: label(8),
        subtitle: label(12),
        icon: z.enum([
          'trim',
          'motion',
          'package',
          'script',
          'caption',
          'audio',
        ]),
      }),
    )
    .min(2)
    .max(4),
});
export type WorkloadHandoverProps = z.infer<typeof workloadHandoverSchema>;
export type Task = WorkloadHandoverProps['tasks'][number];
export const workloadHandoverDefaults: WorkloadHandoverProps = {
  inputTime: '30 min',
  inputLabel: '原始素材',
  recordTime: '录 0.5h',
  editTime: '剪 3h+',
  warning: '好几个小时',
  oldTime: '3h+',
  headline: '交给 AI 来做',
  automationLabel: '大部分自动完成',
  tasks: [
    {title: '删废话', subtitle: '剪气口与停顿', icon: 'trim'},
    {title: '加动效', subtitle: '关键帧与弹跳', icon: 'motion'},
    {title: '做包装', subtitle: '花字与贴纸', icon: 'package'},
  ],
};
