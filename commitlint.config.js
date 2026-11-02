/**
 * Commitlint configuration. Uses conventional commits with the subject-empty
 * rule relaxed (allows empty subjects for merge/revert commits).
 */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'subject-empty': [0],
  },
}
