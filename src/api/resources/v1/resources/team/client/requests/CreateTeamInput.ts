import { FlowTemplate, flowTemplate } from '../../../../types/FlowTemplate';

export interface CreateTeamInput {
  'X-Partner-Token': string;
  /** The name of the team. */
  name: string;
  /** The public name of the team, shown in end-user facing screens and communications. If set, overrides the name. */
  public_name?: string;
  /** Path to the team's logo image. */
  logo_url?: string;
  /** Email addresses of users to add as team administrators. */
  team_admin_emails: string[];
  flow_template?: FlowTemplate;
}
