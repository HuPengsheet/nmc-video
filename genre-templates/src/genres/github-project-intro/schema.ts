import { z } from 'zod';
import content from './content.json';

/**
 * github-project-intro 的唯一内容槽位。
 * 结构即规范：数量固定（3 条能力 / 3 条命令 / 4 格数据），只允许替换文案。
 */
export const githubProjectIntroSchema = z.object({
  repo: z.object({
    owner: z.string().min(1).max(39),
    name: z.string().min(1).max(40),
    url: z.string().min(8).max(60),
    /** 一句话定位，出现在开场卡片 */
    description: z.string().min(4).max(48),
  }),
  hook: z.object({
    kicker: z.string().min(2).max(16),
    /** 开场主标题：一句话说清它是什么，最多 14 字 */
    headline: z.string().min(2).max(14),
    subline: z.string().min(4).max(22),
  }),
  positioning: z.object({
    headline: z.string().min(4).max(24),
    /** 不用它时的两个具体麻烦 */
    before: z.array(z.string().min(2).max(16)).length(2),
    /** 用它之后的两个具体变化 */
    after: z.array(z.string().min(2).max(16)).length(2),
  }),
  capabilities: z
    .array(
      z.object({
        title: z.string().min(2).max(6),
        desc: z.string().min(4).max(20),
      }),
    )
    .length(3),
  stats: z.object({
    stars: z.number().int().nonnegative(),
    forks: z.number().int().nonnegative(),
    language: z.string().min(1).max(16),
    license: z.string().min(1).max(16),
    /** 数据截止月份，画面左下角明示，避免旧数据冒充现状 */
    asOf: z.string().min(4).max(10),
  }),
  install: z.object({
    headline: z.string().min(2).max(12),
    steps: z
      .array(
        z.object({
          command: z.string().min(2).max(44),
          note: z.string().min(2).max(12),
        }),
      )
      .length(3),
  }),
  cta: z.object({
    headline: z.string().min(2).max(12),
    subline: z.string().min(2).max(20),
  }),
});

export type GithubProjectIntroProps = z.infer<typeof githubProjectIntroSchema>;

/** 当前片子的内容来源：改 content.json 即可换项目，目录与顺序不用动。 */
export const githubProjectIntroDefaults: GithubProjectIntroProps =
  githubProjectIntroSchema.parse(content);
