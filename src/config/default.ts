// Configurations global to invocations of repo-creatooor and repo-doctor,
// meant to keep repository configurations consistent across the organization.
// Do not modify them for a single workflow run
import { AccessPermission } from '../types/github';

export const defaultRepoCreateConfig = (owner: string, name: string, description: string) => ({
  org: owner,
  name: name,
  description: description,
  private: true,
  has_issues: false,
  has_projects: false,
  has_wiki: false,
  default_branch: 'dev',
  auto_init: true,
  has_downloads: false,
  is_template: false,
  allow_squash_merge: true,
  allow_merge_commit: true,
  allow_rebase_merge: false,
  allow_auto_merge: false,
  delete_branch_on_merge: true,
  allow_update_branch: true,
  use_squash_pr_title_as_default: true,
  license_template: 'mit',
  squash_merge_commit_title: 'PR_TITLE',
  squash_merge_commit_message: 'PR_BODY',
  merge_commit_title: 'PR_TITLE',
  merge_commit_message: 'PR_BODY',
});

export const defaultRepoUpdateConfig = (owner: string, name: string, description: string) => {
  const { default_branch: _, ...rest } = defaultRepoCreateConfig(owner, name, description);
  return rest;
};

export const defaultCreateRepoFromTemplateConfig = (owner: string, repo: string) => ({
  owner: owner,
  name: repo,
  description: '',
  include_all_branches: false,
  private: true,
});

export const defaultTeamRepoPermissionsConfig = (): Record<string, AccessPermission> => ({
  all: 'pull',
  security: 'admin',
});
