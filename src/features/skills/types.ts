/** A skill, shown as a plain tag. An object rather than a string, so fields such as related projects can be added. */
export type Skill = {
  readonly name: string;
};

export type SkillGroup = {
  readonly name: string;
  readonly skills: readonly Skill[];
};
