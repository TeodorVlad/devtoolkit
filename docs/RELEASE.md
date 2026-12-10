# Release process

1. Install dependencies using the frozen lockfile.
2. Run the production dependency audit.
3. Validate TypeScript and Oxlint.
4. Run unit tests and coverage.
5. Build the production application.
6. Run browser and accessibility tests.
7. Review staged files.
8. Commit and push the release candidate.
9. Verify GitHub Actions CI.
10. Deploy to GitHub Pages.
11. Verify the public application in a browser.
12. Publish the GitHub release.

Use semantic versioning for future releases.

Do not publish releases when required validation fails.
