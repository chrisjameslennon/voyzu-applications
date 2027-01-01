# Case study: Get Started application help

## Changes made and why

### Navigation

**Change made:** Replaced “Available from the top navigation menu” with “Available from the main menu.”

**Why change was made:** Documentation must be checked against the codebase and must accurately describe the application's user-facing behaviour. The Get Started UI Surface contract places the application in the `topNav` slot, which is presented to the user as the main menu. Use the terminology the developer encounters in the interface rather than internal contract terminology.

### Installation

**Change made:** Removed the reference to the “Get Started project profile” from Usage. Explained under Install that Get Started is automatically installed when a Voyzu project is created, and explicitly introduced the command as a way to add the application to an existing project.

**Why change was made:** Do not assume the reader is already familiar with Voyzu-specific concepts or jargon such as project profiles. The relevant information is that the application is already installed as part of the standard project creation workflow; developers do not normally need to install it separately. Verify this against the project profile definitions and installation workflow. Introducing the add-app command explicitly also prevents it from being mistaken for the command to create a Voyzu project.

## Before

### Install

```bash
voyzu add-app get-started
```

### Navigation

Available from the top navigation menu.

### Usage

Get Started is already included in the Get Started project profile.

When you no longer need the welcome application, you can remove it using `voyzu uninstall @voyzu/get-started`.

## After

### Install

The application is automatically installed when a Voyzu project is created. The application can also be added to a project at any time using:

```bash
voyzu add-app get-started
```

### Navigation

Available from the main menu.

### Usage

When you no longer need the welcome application, you can remove it using `voyzu uninstall @voyzu/get-started`.
