import type {
  AiChoreType,
  ChoreTemplateDto,
} from "../api/chores-management/schemas";

export interface ChoreTemplate {
  id: string;
  name: string;
  points: number;
  iconUrl: string;
  aiChoreType?: AiChoreType;
}

export function toChoreTemplate(template: ChoreTemplateDto): ChoreTemplate {
  return {
    id: template.id,
    name: template.title,
    points: template.recommendedStars,
    iconUrl: template.icon,
    aiChoreType: template.aiChoreType ?? undefined,
  };
}

export function findChoreTemplateIcon(
  templates: ChoreTemplateDto[] | undefined,
  title: string,
): string | undefined {
  return templates?.find(
    (template) =>
      template.title.trim().toLowerCase() === title.trim().toLowerCase(),
  )?.icon;
}
