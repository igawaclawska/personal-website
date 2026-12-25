export type Skill = {
  readonly name: string;
};

export type SkillGroup = {
  readonly name: string;
  readonly skills: readonly Skill[];
};
