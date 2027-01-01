# Case study: API Explorer application help

## Scope

The public website's application detail page at `/applications/api-explorer`. The intended reader is a developer using Voyzu who is not necessarily familiar with the runtime. The page is application help, not a description of the internal implementation of API Explorer.

## Changes made and why

### Page format

**Change made:** Standardised the application detail page using a lightweight shared React template. The page presents the informal application name, package name, introductory description, Install, Navigation, Permissions, Features, Usage, More information (where directly relevant), and GitHub.

**Why change was made:** Developers need to identify the application, install it, find it, know the permissions needed, and understand what it does and how to use it. Consistent headings allow them to find this information without reading the whole page. A shared template provides the same structure for other application help pages without requiring each page to be written independently.

### Application identity

**Change made:** Added the package name `@voyzu/api-explorer` immediately beneath the informal name, API Explorer.

**Why change was made:** Developers may encounter the package name in code and project configuration. Showing both names connects the application they see in the interface with the application they work with in their project.

### Introductory description

**Change made:** Replaced “Discover, inspect and test the APIs exposed by your applications.” and the longer introductory paragraph with “Explore the external HTTP APIs exposed by your Voyzu applications.”

**Why change was made:** The description should immediately identify what the application is for. API Explorer documents external HTTP APIs, not all application APIs. “Test” can also imply that API Explorer itself provides an interactive API testing facility. The shorter description avoids that implication. The details of the application's capabilities belong in Features and the instructions for using it belong in Usage rather than in the introduction.

### Installation

**Change made:** Shortened the install command from `voyzu add-app @chrisjameslennon/voyzu-applications:api-explorer` to `voyzu add-app api-explorer`.

**Why change was made:** The Voyzu CLI resolves the default Voyzu Applications repository when only the application name is supplied. A developer installing an application from that repository does not need to specify its source explicitly. Documentation should give the simplest valid command for the normal use case.

### Navigation

**Change made:** Added a Navigation heading and the sentence “Available from the Developer Tools menu.”

**Why change was made:** The developer needs to know where to find the application after installing it. Navigation is a reusable heading that applies to other applications regardless of where they appear in the interface.

### Permissions

**Change made:** Added a Permissions heading with the sentence “The application requires the implementer permission.” API Explorer's page and internal API access were restricted to users with the lowercase `implementer` permission. The wording superseded the earlier description of access as requiring an authenticated user.

**Why change was made:** API Explorer is a developer tool. Authentication alone is not the intended level of access. A developer needs the exact permission required to run the application. The documented permission must match the application contract, including case. A permissions section need not separately explain that the navigation item is hidden from users without permission; the permission requirement is sufficient here.

### Application launch link

**Change made:** Removed the “Open API Explorer” link from the website help page.

**Why change was made:** The website is public application documentation, not necessarily the developer's running project. The online website should tell developers where to find the installed application rather than attempting to open a local development tool.

### Features heading and structure

**Change made:** Added a Features section after Permissions, before Usage. Put automatically generated documentation for external HTTP APIs in a parent bullet, with HTTP methods and paths, request and response schemas, referenced TypeScript type definitions, and generated request and response examples as sub-bullets. Put the consolidated OpenAPI document in a separate top-level bullet.

**Why change was made:** Developers can quickly identify what the application provides without extracting a list of capabilities from prose. The parent bullet makes the scope (external HTTP APIs) explicit and groups the related details together rather than implying that each is a separate feature. The OpenAPI document is a distinct capability and should not be buried among operations and schema details. The list should be concise; the associated Usage section does not need to repeat all of these capabilities.

### Existing definitions versus generated artifacts

**Change made:** Used “Referenced TypeScript type definitions” and “Generated request and response examples” rather than simply listing TypeScript type definitions as generated content.

**Why change was made:** API documentation is generated, but not every piece of information shown is newly generated by API Explorer. The application presents referenced DTO TypeScript definitions where available and derives example payloads from the API schemas. Existing request and response schema definitions also supply the documented schema information. Documentation must distinguish displaying or referencing existing definitions from generating new definitions or examples. This was checked against the API documentation generator and the API Explorer operation and TypeScript panels.

### Usage heading

**Change made:** Added a Usage section, initially titled “How to use,” then renamed it to “Usage.”

**Why change was made:** A short, generic heading works across applications. It provides a place for operational guidance, while Features remains a concise list of the application's capabilities.

### Automatic generation in the normal development workflow

**Change made:** Replaced the initial Usage paragraph:

> Voyzu generates API documentation from the external API contracts of your enabled applications during composition. Recompose your project after changing an API contract.

with:

> API Explorer documents the external APIs of your enabled applications. The documentation is generated automatically when you start your project with npm run dev. If you change an API contract while the development server is running, you can refresh the documentation by running voyzu compose.

**Why change was made:** The earlier paragraph tells a developer to perform a task they generally do not need to perform. A typical Voyzu developer runs `npm run dev` regularly, and the host's `predev` script already runs `voyzu compose`. A developer does not need to understand composition internals or manually recompose on every normal start. The revised paragraph explains the normal automatic behaviour first and gives the manual command only for the case where it is useful: refreshing documentation after changing an API contract while the development server is running.

### Navigation grouping

**Change made:** Replaced the generic instruction:

> Open API Explorer and select an API group from the navigation menu. Each operation displays its HTTP method, path, request and response schemas, TypeScript types where available, and example requests and responses. Use the request examples to test your APIs.

with:

> The navigation structure is determined by the sections and groups defined in your applications' httpApiDocumentation contracts.

**Why change was made:** Selecting an entry from a navigation menu is generally self-explanatory. The useful information that a developer is unlikely to know is how the navigation structure is determined and how they can control it. The `externalApi.httpApiDocumentation` contract explicitly defines sections and groups; each group references the route IDs declared in `httpApiRouting`. Groups are not automatically inferred from URL paths or application names. The revised sentence points the developer to the contract responsible for this behaviour. It also avoids repeating feature details that already appear above.

### Link to the navigation grouping contract

**Change made:** Made `httpApiDocumentation` in the Usage sentence an inline link to `/guides/developing-an-application/contracts/http-api-documentation`.

**Why change was made:** The referenced contract is directly relevant to the developer's ability to control the navigation structure. Linking its name allows the developer to find the contract immediately without having to search the code guide. A site-relative path works on the local website profile as well as on the deployed website. The path was verified against `libraries/docs/index.json` and the website's `/guides` routing.

### OpenAPI document

**Change made:** Kept the consolidated OpenAPI document as its own feature and retained a separate sentence in Usage:

> The OpenAPI Document page provides a combined OpenAPI definition.

Earlier wording described a single machine-readable definition for external tools and clients, and another proposed version named API testing tools such as Postman and client SDK generation. These additional phrases were removed.

**Why change was made:** The combined OpenAPI definition is a powerful capability that developers may overlook without an explicit reference. The feature list highlights its availability and Usage says where to find it. Developers familiar with OpenAPI do not need an explanation of the general purposes of the format. References to testing and client generation can also give the impression that Voyzu performs these activities itself. The final sentence communicates the available functionality without unnecessary examples or implied additional capabilities.

### More information

**Change made:** Put the existing External API contracts link under an optional More information heading. Retained it because it leads to directly related documentation.

**Why change was made:** Further reading is useful when it helps developers understand or use the application. A generic collection of tangential links adds cognitive load. Do not include the heading when there is no directly relevant further information.

### GitHub

**Change made:** Added a separate GitHub heading with the link text “View application code on GitHub,” linking directly to the API Explorer application folder.

**Why change was made:** Developers and their AI agents have access to the code and can inspect implementation details when needed. The application source link offers a direct route to that information without duplicating implementation-level material on the help page. The descriptive link text makes its destination clear.

### Feature list presentation

**Change made:** Added visible top-level bullet markers and indented sub-bullets in the shared application detail template's styling.

**Why change was made:** The visual hierarchy must communicate the intended relationship between the features. Without markers and indentation, the nested list appears to be an unstructured series of lines rather than a parent feature with supporting details.

## Full document before changes

Source: the API Explorer application detail page before the shared help-page redesign (commit `a5a0d1ce`). The page body is reproduced as Markdown, excluding common website navigation and footer.

---

[Applications](/applications)

# API Explorer

Discover, inspect and test the APIs exposed by your applications.

Explore external API operations, request and response schemas, examples and authentication guidance. Application contracts provide the documentation, and composition generates a shared OpenAPI document for integration tools.

## Install

```bash
voyzu add-app @chrisjameslennon/voyzu-applications:api-explorer
```

[Read about external API contracts →](/guides/developing-an-application/contracts/external-api)

[Open API Explorer →](/implementer-tools/http-api-reference)

---

## Full document after changes

Source: the final API Explorer application detail page, including the inline contract link (commit `062859e6`). The page body is reproduced as Markdown, excluding common website navigation and footer.

---

[Applications](/applications)

# API Explorer

`@voyzu/api-explorer`

Explore the external HTTP APIs exposed by your Voyzu applications.

## Install

```bash
voyzu add-app api-explorer
```

## Navigation

Available from the Developer Tools menu.

## Permissions

The application requires the implementer permission.

## Features

- Automatically generated documentation for external HTTP APIs, including:
  - HTTP methods and paths.
  - Request and response schemas.
  - Referenced TypeScript type definitions.
  - Generated request and response examples.
- A consolidated OpenAPI document.

## Usage

API Explorer documents the external APIs of your enabled applications. The documentation is generated automatically when you start your project with npm run dev. If you change an API contract while the development server is running, you can refresh the documentation by running voyzu compose.

The navigation structure is determined by the sections and groups defined in your applications' [httpApiDocumentation](/guides/developing-an-application/contracts/http-api-documentation) contracts.

The OpenAPI Document page provides a combined OpenAPI definition.

## More information

[External API contracts](/guides/developing-an-application/contracts/external-api)

## GitHub

[View application code on GitHub](https://github.com/chrisjameslennon/voyzu-applications/tree/main/applications/api-explorer)
