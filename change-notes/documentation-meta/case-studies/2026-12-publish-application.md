# Case study: Publish an application guide

## Change made

Reframed the examples in the Publish an application guide from the perspective of the developer publishing an application. Established where the application resides, who can access it, and what command another developer can run to install it. Linked to the existing installation guide for detailed instructions.

## Why change was made

The reader wants to publish an application, not install one. The original example introduced installation commands without making clear who was expected to run them. A publisher could reasonably interpret the commands as additional steps required to publish their own application.

The revised example follows the reader's workflow: commit the application to a repository, make it accessible to another developer, then show what that developer can do. It demonstrates the outcome of publishing without repeating the installation guide.

When documenting an interaction between two developers, identify whose perspective the page takes and who performs each action. An example is more useful when it establishes the situation before presenting the command.

## Before

### Examples

For a Gadgets application published on GitHub, use one of the following commands:

```bash
voyzu add-app https://github.com/example/my-project:gadgets
```

```bash
voyzu fetch-app https://github.com/example/my-project:gadgets
```

## After

### Examples

Let's say you have a Gadgets application in your GitHub repository at `https://github.com/example/my-project`.

Another developer with read access to your repository (or any developer if your repository is public) can install your application in their own Voyzu project by running:

```bash
voyzu add-app https://github.com/example/my-project:gadgets
```
