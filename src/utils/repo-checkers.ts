import { GithubApi } from '../api/github-api';
import { defaultRepoCreateConfig } from '../config/default';
import { RepoPayload } from '../types/github';

export type Assertion = { condition: boolean; message: string };

export class RepoCheckers {
  constructor(
    private githubApi: GithubApi,
    private owner: string,
    private repo: string,
    private template: string = '',
    private admin: string,
    private logInfo: boolean = true,
  ) {}

  log(logData: string) {
    if (this.logInfo) {
      console.info(logData);
    }
  }

  assertAll(assertions: Assertion[], fail: boolean = true) {
    const errorMessages: string[] = [];
    assertions.forEach((assertion) => {
      if (!assertion.condition) {
        errorMessages.push(assertion.message);
      }
    });

    if (errorMessages.length > 0) {
      this.log(`Assertions for repo ${this.repo} failed ❌:\n`);
      if (fail) {
        throw new Error(errorMessages.join('\n'));
      } else {
        this.log(errorMessages.join('\n'));
      }
    } else {
      this.log('Assertions passed ✅');
    }
  }

  async getRepoAssertions(newRepo: boolean = true): Promise<Assertion[]> {
    const repoAssertions: Assertion[] = [];
    this.log('.........................................................');
    this.log(`Running checks for repo ${this.repo} in ${this.owner} 📝 ...`);
    const config: RepoPayload = defaultRepoCreateConfig(this.owner, this.repo, '');
    const repoData = await this.githubApi.getRepository(this.owner, this.repo);

    this.log(`Checking repo name: ${this.repo}`);
    repoAssertions.push({
      condition: repoData.full_name == `${this.owner}/${this.repo}`,
      message: `Repo ${this.repo} does not exist in ${this.owner}`,
    });

    if (this.template != '') {
      this.log(`Checking repo from template is ${this.template}`);
      repoAssertions.push({
        condition: repoData.template_repository?.full_name == `${this.template}`,
        message: `Repo ${this.repo} is not a template`,
      });
    }

    this.log(`Checking repo is private is ${config.private}...`);
    repoAssertions.push({ condition: repoData.private == config.private, message: `Repo ${this.repo} private is not ${config.private}` });

    this.log(`Checking allow squash merge is ${config.allow_squash_merge}...`);
    repoAssertions.push({
      condition: repoData.allow_squash_merge == config.allow_squash_merge,
      message: `Repo ${this.repo} allow_squash_merge is not ${config.allow_squash_merge}`,
    });

    this.log(`Checking allow merge commit is ${config.allow_merge_commit}...`);
    repoAssertions.push({
      condition: repoData.allow_merge_commit == config.allow_merge_commit,
      message: `Repo ${this.repo} allow_merge_commit is not ${config.allow_merge_commit}`,
    });

    this.log(`Checking allow rebase merge is ${config.allow_rebase_merge}...`);
    repoAssertions.push({
      condition: repoData.allow_rebase_merge == config.allow_rebase_merge,
      message: `Repo ${this.repo} allow_rebase_merge is not ${config.allow_rebase_merge}`,
    });

    this.log(`Checking allow auto merge is ${config.allow_auto_merge}...`);
    repoAssertions.push({
      condition: repoData.allow_auto_merge == config.allow_auto_merge,
      message: `Repo ${this.repo} allow_auto_merge is not ${config.allow_auto_merge}`,
    });

    this.log(`Checking delete branch on merge is ${config.delete_branch_on_merge}...`);
    repoAssertions.push({
      condition: repoData.delete_branch_on_merge == config.delete_branch_on_merge,
      message: `Repo ${this.repo} delete_branch_on_merge is not ${config.delete_branch_on_merge}`,
    });

    this.log(`Checking always suggest updating pull request branches is ${config.allow_update_branch}...`);
    repoAssertions.push({
      condition: repoData.allow_update_branch == config.allow_update_branch,
      message: `Repo ${this.repo} allow_update_branch is not ${config.allow_update_branch}`,
    });

    if (newRepo) {
      this.log(`Checking admin role for ${this.owner}/${this.repo}...`);
      // Since we are checking for the admin (aka creator), we only need to fetch direct collaborators of the repo
      const collaborators = await this.githubApi.getCollaborators(this.owner, this.repo, { affiliation: 'direct' });
      repoAssertions.push({
        condition: collaborators.find((c) => c.login == this.admin)?.permissions.admin == true,
        message: `Repo ${this.admin} does not have admin role for ${this.owner}/${this.repo}`,
      });
    }

    return repoAssertions;
  }

  async runPostCreationChecks(fail: boolean = true) {
    this.log('Running checks');
    const assertions: Assertion[] = await this.getRepoAssertions();
    this.assertAll(assertions, fail);
    this.log('All checks passed!');
  }

  async runAllReposHealthChecks(): Promise<Assertion[]> {
    return this.getRepoAssertions(false);
  }
}
