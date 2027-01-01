# Application Template

The minimal starter used by `voyzu create-app`. Based on Get Started's welcome layout, with a single module focused on developing the newly installed application. No database or install hook is required.

Run `voyzu create-app <package-name>`. Creation replaces `application-template`, `@voyzu/application-template` and `Application Template` with the derived folder, supplied package name and display title. The folder removes the leading `@` and replaces `/` with `-`: `@example/gadgets` creates `applications/example-gadgets`, while `gadgets` creates `applications/gadgets`. It then installs the application and composes its page and navigation contracts. Existing package names or folders are rejected.

The CLI uses this local template when it is present in the current project's `applications/` folder; otherwise it fetches the template from `chrisjameslennon/voyzu-applications` on GitHub. The template is not enabled in project profiles.
