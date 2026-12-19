import { z } from 'zod';
import content from './content.json';

/**
 * github-project-intro（竖屏版）的唯一内容槽位。
 * 结构即规范：3 条能力 / 3 步上手 / 4 项数据，只允许替换文案。
 * 能力的可视化形态由顺序决定：第 1 条=三层塔，第 2 条=芯片，第 3 条=Agent。
 */
export const githubProjectIntroSchema = z.object({
  repo: z.object({
    owner: z.string().min(1).max(39),
    name: z.string().min(1).max(40),
    url: z.string().min(8).max(60),
    description: z.string().min(4).max(40),
  }),
  hook: z.object({
    kicker: z.string().min(2).max(16),
    /** 两行以内的冲突句，支持 \n */
    headline: z.string().min(2).max(16),
    subline: z.string().min(4).max(22),
  }),
  positioning: z.object({
    headline: z.string().min(4).max(24),
    before: z.array(z.string().min(2).max(16)).length(2),
    after: z.array(z.string().min(2).max(16)).length(2),
  }),
  capabilities: z
    .array(
      z.object({
        title: z.string().min(2).max(6),
        desc: z.string().min(4).max(24),
        /** 该能力的三个可视化短标签，长度固定 3 */
        lines: z.array(z.string().min(2).max(18)).length(3),
      }),
    )
    .length(3),
  stats: z.object({
    stars: z.number().int().nonnegative(),
    forks: z.number().int().nonnegative(),
    license: z.string().min(1).max(16),
    /** 本地运行承诺，例如 100% */
    local: z.string().min(1).max(8),
    asOf: z.string().min(4).max(10),
  }),
  install: z.object({
    headline: z.string().min(2).max(12),
    command: z.string().min(2).max(60),
    steps: z.array(z.string().min(2).max(16)).length(3),
  }),
  cta: z.object({
    headline: z.string().min(2).max(12),
    subline: z.string().min(2).max(24),
  }),
  /** 可选：自定义各分镜帧数（30fps），不限制单镜和总时长；未填写的分镜沿用默认帧数 */
  sceneFrames: z
    .object({
      hook: z.number().int().positive().optional(),
      positioning: z.number().int().positive().optional(),
      tiers: z.number().int().positive().optional(),
      kernel: z.number().int().positive().optional(),
      agents: z.number().int().positive().optional(),
      stats: z.number().int().positive().optional(),
      install: z.number().int().positive().optional(),
      cta: z.number().int().positive().optional(),
    })
    .optional(),
});

export type GithubProjectIntroProps = z.infer<typeof githubProjectIntroSchema>;

/** 当前片子的内容来源：改 content.json 即可换项目，分镜与风格不用动。 */
export const githubProjectIntroDefaults: GithubProjectIntroProps =
  githubProjectIntroSchema.parse(content);
